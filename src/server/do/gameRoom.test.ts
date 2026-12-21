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

  it('Completed CM40201 grants rewards to player characters and resets party', async () => {
    const store = createTestStore();
    const now = new Date().toISOString();
    const u1 = await store.createUser('p1@test.local', 'hash');
    const u2 = await store.createUser('p2@test.local', 'hash');
    const makeChar = (id: string, userId: string, name: string) =>
      ({
        id,
        userId,
        name,
        level: 1,
        exp: 0,
        silver: 100,
        reputation: 0,
        completedMissionsCount: 0,
        inventory: [],
        attributes: { str: 10, agi: 10, vit: 10, int: 10, dex: 10, luk: 10, cha: 10 },
        skills: {},
        createdAt: now
      }) as never;

    await store.saveCharacter(makeChar('char_p1', u1.id, 'Player1'));
    await store.saveCharacter(makeChar('char_p2', u2.id, 'Player2'));

    const party = {
      id: 'party_cm40201_done',
      leaderId: 'char_p1',
      destination: '安卡拉下水道',
      commissionId: 'CM40201',
      status: 'in_mission',
      rule: {
        type: 'open',
        departureRule: 'manual_by_leader',
        lootContract: 'equal_split',
        maxMembers: 8,
        requiredRoles: { vanguard: 1, scout: 1 }
      },
      members: [
        { characterId: 'char_p1', name: 'Player1', role: 'vanguard', isLeader: true, joinedAt: now },
        { characterId: 'char_p2', name: 'Player2', role: 'scout', isLeader: false, joinedAt: now }
      ],
      pendingApplicants: [],
      createdAt: now
    } as never;
    await store.createParty(party, { captainDominantBias: 'CAUTIOUS' });

    const cm40201 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40201')!;
    const phase4Tokens = spawnMatrixToPoolTokens(cm40201.phases![cm40201.phases!.length - 1].spawnMatrix, 4);

    await store.createMissionSession({
      id: 'm_cm40201_done',
      partyId: 'party_cm40201_done',
      destination: '安卡拉下水道',
      commissionId: 'CM40201',
      currentTick: 3,
      maxTicks: 4,
      status: 'in_progress',
      poolTokensJson: JSON.stringify(phase4Tokens),
      logsJson: '[]',
      createdAt: now,
      lastTickAt: now
    });

    const state = {
      id: { name: 'm_cm40201_done', toString: () => 'm_cm40201_done' },
      storage: { get: async () => undefined, put: async () => {} },
      getWebSockets: () => []
    } as unknown as DurableObjectState;

    const env = {
      DB: (store as unknown as { db: D1Database }).db,
      CHAT_HUB: {} as DurableObjectNamespace
    };

    const room = new GameRoom(state, env);
    const res = await room.fetch(
      new Request('http://do/api/missions/m_cm40201_done/tick', { method: 'POST' })
    );
    expect(res.status).toBe(200);

    const p1 = (await store.getCharacterById('char_p1')) as { level?: number; exp: number; silver: number; reputation: number; completedMissionsCount?: number };
    const p2 = (await store.getCharacterById('char_p2')) as { level?: number; exp: number; silver: number; reputation: number; completedMissionsCount?: number };
    expect(p1.level).toBe(1);
    expect(p1.exp).toBeGreaterThanOrEqual(160);
    expect(p1.silver).toBeGreaterThanOrEqual(320); // initial 100 + >=220 per-member base
    expect(p1.reputation).toBe(1);
    expect(p1.completedMissionsCount).toBe(1);
    expect(p2.level).toBe(1);
    expect(p2.exp).toBe(p1.exp);
    expect(p2.silver).toBe(p1.silver);
    expect(p2.reputation).toBe(1);
    expect(p2.completedMissionsCount).toBe(1);

    const report = await store.getCommissionReportByMission('m_cm40201_done');
    expect(report?.reportJson).toContain('upgrade_stat');
    expect(report?.reportJson).toContain('settlementMetrics');

    const resetParty = await store.getPartyById('party_cm40201_done');
    expect(resetParty?.status).toBe('recruiting');
    expect(resetParty?.commissionId).toBeUndefined();
  });
});
