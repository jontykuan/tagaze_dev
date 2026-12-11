import { describe, it, expect } from 'vitest';
import {
  buildBriefSnapshot,
  splitLogsByTick,
  buildCommissionReport
} from './spectatorLog';
import type { MissionSession } from '../db/inMemoryDb';
import type { VotingEventRow } from '../db/d1Store';

describe('spectatorLog (Step 6 spectator rules, K 2026-12-11 10:38)', () => {
  it('buildBriefSnapshot: current commission state, not per-tick history', () => {
    const snapshot = buildBriefSnapshot({
      missionId: 'mission_snap_1',
      currentTick: 2,
      maxTicks: 8,
      status: 'in_progress',
      destination: '綠洲外圍',
      marks: {
        settlement: { might: 4, vigilance: 2 },
        enemiesRemaining: 3,
        negativeEnvRemaining: 1,
        environment: 5,
        entity: 3
      },
      members: [
        { characterId: 'char_a', name: '隊長', role: 'vanguard', isLeader: true },
        { characterId: 'char_b', name: '隊員', role: 'scout', isLeader: false }
      ]
    });
    expect(snapshot.view).toBe('brief');
    expect(snapshot.missionId).toBe('mission_snap_1');
    expect(snapshot.currentTick).toBe(2);
    expect(snapshot.maxTicks).toBe(8);
    expect(snapshot.status).toBe('in_progress');
    // 當前標記數量：結算標記＋殘量。
    expect(snapshot.marks).toEqual({
      settlement: { might: 4, vigilance: 2 },
      enemiesRemaining: 3,
      negativeEnvRemaining: 1,
      environment: 5,
      entity: 3
    });
    // 自己與隊伍成員狀態：身分、崗位、是否隊長、在委託中。
    expect(snapshot.members).toEqual([
      { characterId: 'char_a', name: '隊長', role: 'vanguard', isLeader: true, status: 'in_mission' },
      { characterId: 'char_b', name: '隊員', role: 'scout', isLeader: false, status: 'in_mission' }
    ]);
    // 快照沒有逐 tick 歷史、沒有每名成員的標記拆分、沒有日誌行。
    expect(snapshot).not.toHaveProperty('lines');
    expect(snapshot).not.toHaveProperty('logs');
    expect(snapshot).not.toHaveProperty('lastSeenTick');
  });

  it('splitLogsByTick: splits on tick headers, pre-header lines go to tick 0', () => {
    const ticks = splitLogsByTick([
      '[開始冒險] 隊伍出發前往「綠洲外圍」。',
      '=== 第 1 輪結算 (Tick 1/8) ===',
      '[戰鬥] 第一輪。',
      '=== 第 2 輪結算 (Tick 2/8) ===',
      '[戰鬥] 第二輪。'
    ]);
    expect(ticks.map((t) => t.tick)).toEqual([0, 1, 2]);
    expect(ticks[0].logs).toEqual(['[開始冒險] 隊伍出發前往「綠洲外圍」。']);
    expect(ticks[2].logs).toEqual(['=== 第 2 輪結算 (Tick 2/8) ===', '[戰鬥] 第二輪。']);
  });

  it('buildCommissionReport: full per-tick split, votes, settlement markers', () => {
    const session = {
      id: 'mission_rep_1',
      partyId: 'party_rep_1',
      destination: '綠洲外圍',
      currentTick: 2,
      maxTicks: 2,
      status: 'completed',
      logs: [
        '[開始冒險] 隊伍出發。',
        '=== 第 1 輪結算 (Tick 1/2) ===',
        '[戰鬥] 第一輪。',
        '=== 第 2 輪結算 (Tick 2/2) ===',
        '[戰鬥] 第二輪。',
        '[委託] 委託完成。結算標記：{"might":4}'
      ]
    } as unknown as MissionSession;
    const votes: VotingEventRow[] = [
      {
        id: 'evt_rep_1', missionSessionId: 'mission_rep_1', title: '沙暴',
        description: '沙暴將至',
        optionsJson: JSON.stringify([
          { id: 'opt_a', text: '正面突破', voteCount: 2 },
          { id: 'opt_b', text: '繞道', voteCount: 1 }
        ]),
        status: 'resolved', resolvedOptionId: 'opt_a',
        votedCharacterIdsJson: JSON.stringify(['char_a', 'char_b']),
        createdAt: new Date().toISOString(),
        expiresAt: new Date().toISOString()
      }
    ];
    const report = buildCommissionReport(session, votes, { might: 4 });
    expect(report.missionId).toBe('mission_rep_1');
    expect(report.status).toBe('completed');
    expect(report.ticks.map((t) => t.tick)).toEqual([0, 1, 2]);
    expect(report.settlementMarkers).toEqual({ might: 4 });
    expect(report.votes).toHaveLength(1);
    expect(report.votes[0].resolvedOptionId).toBe('opt_a');
    expect(report.votes[0].options).toEqual([
      { id: 'opt_a', text: '正面突破', voteCount: 2 },
      { id: 'opt_b', text: '繞道', voteCount: 1 }
    ]);
  });
});
