/// <reference path="../../../worker-configuration.d.ts" />
import { D1Store, type VotingEventRow } from '../db/d1Store';
import { castVote, resolveVotingEvent, type VotingEvent } from '../../domain/event/voting';
import type { CaptainDominantBias } from '../../domain/event/types';

/**
 * 事件投票共用處理（A 案第 6 步；GameRoom 與 ChatHub 共用）。
 *
 * 呼叫端有三：GameRoom DO（委託事件）、ChatHub DO（全域事件）、MCP
 * game_vote 工具（Muse 經 MCP 投票，走同一份真實操作；MCP 沒有 DO
 * 存取權，故不觸發 VOTE_RESOLVED 廣播，投票狀態以 D1 為準）。
 * 參數改為 D1Store（原為 D1Database，內部再建 D1Store），讓三方共用
 * 同一簽名；行為不變。
 *
 * 投票規則（K 2026-12-11 09:24／09:27 定案；AGENTS.md Rule 2.7）：
 * - 隊長出發前設定的處置方式：captain_dictate（獨斷，只有隊長能投票，
 *   隊員投票回 403）或 party_vote（全員投票，隊長票權重 2、隊員 1）。
 * - 只有隊長允許其他玩家參與時才套用隊員設定；獨斷制下隊員設定不適用。
 * - 平票一律由出發前 captainDominantBias 決定（見 resolveVotingEvent），
 *   隨機抽取已完全刪除，本流程沒有任何隨機備援。
 * - 決勝條件：全員已投，或已逾 15 分鐘投票窗口（expiresAt）。
 * 投票狀態放 D1 VotingEvent 表，不再用行程內 activeEvents。
 */

export interface VoteOutcome {
  status: number;
  body: Record<string, unknown>;
  resolved: boolean;
  missionSessionId?: string;
}

function toDomainEvent(row: VotingEventRow): VotingEvent {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    options: JSON.parse(row.optionsJson) as VotingEvent['options'],
    status: row.status as VotingEvent['status'],
    createdAt: row.createdAt,
    expiresAt: row.expiresAt,
    votedCharacterIds: JSON.parse(row.votedCharacterIdsJson) as string[]
  };
}

export async function handleVote(store: D1Store, eventId: string, body: unknown): Promise<VoteOutcome> {
  const row = await store.getVotingEventById(eventId);
  if (!row) {
    return { status: 404, body: { error: 'Event not found' }, resolved: false };
  }

  const parsed = (body ?? {}) as { characterId?: string; optionId?: string; isLeader?: boolean };
  const { characterId, optionId } = parsed;
  if (!characterId || !optionId) {
    return { status: 400, body: { error: 'Missing characterId or optionId' }, resolved: false };
  }
  if (row.status === 'resolved') {
    return { status: 400, body: { error: 'Voting event has already resolved.' }, resolved: false };
  }

  const event = toDomainEvent(row);
  if (!event.options.some((o) => o.id === optionId)) {
    return { status: 400, body: { error: 'Unknown option' }, resolved: false };
  }
  if (event.votedCharacterIds.includes(characterId)) {
    return {
      status: 409,
      body: { error: 'ALREADY_VOTED', message: '你已對此事件投過票，每人限投一次且不可改票。' },
      resolved: false,
      missionSessionId: row.missionSessionId
    };
  }

  // 隊長身分與治理設定：委託事件以 Party 為準；非委託事件沿用請求帶的 isLeader。
  let isLeader = parsed.isLeader === true;
  let bias: CaptainDominantBias = row.captainDominantBias === 'AGGRESSIVE' ? 'AGGRESSIVE' : 'CAUTIOUS';
  let governance: 'captain_dictate' | 'party_vote' = 'party_vote';
  let party: Awaited<ReturnType<D1Store['getPartyById']>> | undefined;
  if (row.missionSessionId) {
    const session = await store.getMissionSessionById(row.missionSessionId);
    if (session) {
      party = await store.getPartyById(session.partyId);
      if (party) {
        isLeader = party.leaderId === characterId;
        governance = await store.getPartyGovernanceMode(party.id);
        if (!row.captainDominantBias) {
          bias = await store.getPartyBias(party.id);
        }
      }
    }
  }

  if (governance === 'captain_dictate' && !isLeader) {
    return {
      status: 403,
      body: { error: 'VOTE_NOT_ALLOWED', message: '隊長獨斷制：只有隊長可以投票。' },
      resolved: false,
      missionSessionId: row.missionSessionId
    };
  }

  const updated = castVote(event, characterId, optionId, isLeader);
  const resolution = resolveVotingEvent(updated, bias);

  let resolved = false;
  if (party && party.members.length > 0) {
    resolved = party.members.every((m) => updated.votedCharacterIds.includes(m.characterId));
  }
  if (!resolved && Date.now() > Date.parse(row.expiresAt)) {
    resolved = true;
  }

  const nextRow: VotingEventRow = {
    ...row,
    optionsJson: JSON.stringify(updated.options),
    votedCharacterIdsJson: JSON.stringify(updated.votedCharacterIds),
    status: resolved ? 'resolved' : 'voting',
    resolvedOptionId: resolved ? resolution.selectedOptionId : row.resolvedOptionId
  };
  await store.saveVotingEvent(nextRow);

  const voteWeight = isLeader ? 2 : 1;
  return {
    status: 200,
    body: {
      success: true,
      voteWeight,
      note: isLeader ? '隊長票權重為 2 票（每人限投一次，不可改票）' : '隊員票權重為 1 票（每人限投一次，不可改票）',
      event: { ...updated, status: resolved ? 'resolved' : 'voting' },
      currentWinning: resolution,
      resolved
    },
    resolved,
    missionSessionId: row.missionSessionId
  };
}
