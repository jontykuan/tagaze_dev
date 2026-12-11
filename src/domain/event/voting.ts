export type { VotingEvent } from './types';
import type {
  VotingOption,
  VotingEvent,
  VotingResolutionResult,
  CaptainDominantBias,
  QTEPrompt,
  QTEResult
} from './types';

/**
 * 選項的進攻／謹慎傾向標籤，只供平票時對照 captainDominantBias。
 * 注意：VotingOption 型別（domain/event/types.ts）沒有 stance 欄位，
 * 本步依任務指示只動 voting.ts，故以結構型別附加，不改 types.ts。
 * isDefaultFallback 欄位保留（incidentEngine 仍寫入、舊測試仍檢查），
 * 但自本步起不再參與任何決勝邏輯。
 */
type OptionStance = 'AGGRESSIVE' | 'CAUTIOUS';

function optionStance(opt: VotingOption): OptionStance | undefined {
  return (opt as VotingOption & { stance?: OptionStance }).stance;
}

function tagStance(opt: VotingOption, stance: OptionStance): VotingOption {
  (opt as VotingOption & { stance?: OptionStance }).stance = stance;
  return opt;
}

export function createVotingEvent(id: string, title: string, description: string): VotingEvent {
  const options: VotingOption[] = [
    tagStance({ id: 'opt_a', text: '正面破解封印 (高收益高風險)', isDefaultFallback: false, voteCount: 0 }, 'AGGRESSIVE'),
    tagStance({ id: 'opt_b', text: '繞道避開危險 (安全穩定)', isDefaultFallback: true, voteCount: 0 }, 'CAUTIOUS'),
    tagStance({ id: 'opt_c', text: '原地架設防線等待視察 (防守反擊)', isDefaultFallback: false, voteCount: 0 }, 'CAUTIOUS')
  ];

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000).toISOString();

  return {
    id,
    title,
    description,
    options,
    status: 'voting',
    createdAt: now.toISOString(),
    expiresAt,
    votedCharacterIds: []
  };
}

export function castVote(
  event: VotingEvent,
  characterId: string,
  optionId: string,
  isLeader: boolean
): VotingEvent {
  if (event.status !== 'voting') {
    throw new Error('Voting event has already resolved.');
  }

  if (event.votedCharacterIds.includes(characterId)) {
    return event; // Prevent double voting
  }

  const weight = isLeader ? 2 : 1; // Leader = 2 votes, Member = 1 vote

  const updatedOptions = event.options.map((opt) => {
    if (opt.id === optionId) {
      return { ...opt, voteCount: opt.voteCount + weight };
    }
    return opt;
  });

  return {
    ...event,
    options: updatedOptions,
    votedCharacterIds: [...event.votedCharacterIds, characterId]
  };
}

/**
 * 決勝規則（K 2026-12-11 定案；AGENTS.md Rule 2.7）：
 * - 票數最高者勝出；隊長票權重 2 票、隊員 1 票（見 castVote）。
 * - 平票時一律由出發前設定的 captainDominantBias 決定：在平票的選項中，
 *   優先選傾向標籤與 bias 相符者；若沒有任何平票選項帶相符標籤，
 *   取宣告順序第一個平票選項。整個過程是確定性的，零隨機備援。
 * - isDefaultFallback 不再參與決勝（舊邏輯已刪除）。
 * 未傳 bias 時預設 'CAUTIOUS'（與 Party.captainDominantBias 的 D1 預設一致）。
 */
export function resolveVotingEvent(
  event: VotingEvent,
  captainDominantBias: CaptainDominantBias = 'CAUTIOUS'
): VotingResolutionResult {
  if (event.options.length === 0) {
    throw new Error('Voting event has no options.');
  }

  const maxVotes = Math.max(...event.options.map((o) => o.voteCount));
  const tied = event.options.filter((o) => o.voteCount === maxVotes);

  let winningOption = tied[0];
  if (tied.length > 1) {
    // 平票：由出發前 captainDominantBias 決勝，絕無隨機抽取。
    const matching = tied.filter((o) => optionStance(o) === captainDominantBias);
    winningOption = matching[0] ?? tied[0];
  }

  const totalVotes = event.options.reduce((sum, o) => sum + o.voteCount, 0);

  return {
    eventId: event.id,
    selectedOptionId: winningOption.id,
    winningOptionText: winningOption.text,
    totalVotesCount: totalVotes
  };
}

export function triggerQTEPrompt(skillId: string, skillName: string): QTEPrompt {
  return {
    id: `qte_${Date.now()}`,
    skillId,
    skillName,
    baseProficiency: 20,
    triggeredAt: new Date().toISOString()
  };
}

export function resolveQTEPrompt(qte: QTEPrompt, accuracy: number): QTEResult {
  const boundedAccuracy = Math.min(1, Math.max(0, accuracy));
  // Accuracy scales proficiency bonus between +15% and +30%
  const bonusPercent = Math.floor(15 + boundedAccuracy * 15);

  return {
    qteId: qte.id,
    skillId: qte.skillId,
    accuracy: boundedAccuracy,
    proficiencyBonusPercent: bonusPercent
  };
}

// VotingEvent exported from types
