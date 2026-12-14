import { describe, it, expect } from 'vitest';
import { createTestStore } from '../mcp/testUtils';
import { GameRoom } from './gameRoom';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { spawnMatrixToPoolTokens } from '../engine/spawnMatrixPool';

describe('GameRoom.advanceOneTick', () => {
  it('CM40201 tick 1 injects phase 2 spawnMatrix and returns full incident summary', async () => {
    const store = createTestStore();
    const now = new Date().toISOString();
    const party = {
      id: 'party_cm40201',
      leaderId: 'char_p1',
      destination: '安卡拉下水道',
      status: 'in_mission',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 8, requiredRoles: { vanguard: 1, scout: 1 } },
      members: [{ characterId: 'char_p1', name: 'Tester', role: 'vanguard', isLeader: true, joinedAt: now }],
      pendingApplicants: [],
      createdAt: now
    } as never;
    await store.createParty(party, { captainDominantBias: 'CAUTIOUS' });

    const cm40201 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40201')!;
    const phase1Tokens = spawnMatrixToPoolTokens(cm40201.phases![0].spawnMatrix, 1);

    await store.createMissionSession({
      id: 'm_cm40201',
      partyId: 'party_cm40201',
      destination: '安卡拉下水道',
      commissionId: 'CM40201',
      currentTick: 0,
      maxTicks: 4,
      status: 'in_progress',
      poolTokensJson: JSON.stringify(phase1Tokens),
      logsJson: '[]',
      createdAt: now,
      lastTickAt: now
    });

    const state = {
      id: { name: 'm_cm40201', toString: () => 'm_cm40201' },
      storage: { get: async () => undefined, put: async () => {} },
      getWebSockets: () => []
    } as unknown as DurableObjectState;

    const env = {
      DB: (store as unknown as { db: D1Database }).db,
      CHAT_HUB: {} as DurableObjectNamespace
    };

    const room = new GameRoom(state, env);
    const res = await room.fetch(
      new Request('http://do/api/missions/m_cm40201/tick', { method: 'POST' })
    );
    expect(res.status).toBe(200);

    const body = (await res.json()) as {
      result: {
        tick: number;
        incident?: {
          evaluated: boolean;
          candidates?: number;
          triggerRate?: number;
          reason?: string;
        };
      };
    };

    expect(body.result.tick).toBe(1);
    expect(body.result.incident).toBeDefined();
    expect(body.result.incident!.evaluated).toBe(true);
    expect(body.result.incident!.candidates).toBeDefined();
    expect(body.result.incident!.triggerRate).toBeDefined();
    expect(body.result.incident!.reason).toBeDefined();

    const saved = await store.getMissionSessionById('m_cm40201');
    expect(saved).toBeDefined();
    expect(saved!.poolTokensJson).toContain('_p2_');
  });
});
