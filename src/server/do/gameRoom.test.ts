import { describe, it, expect, vi } from 'vitest';
import { createTestStore, makeTestDeps, parseResult, TEST_AUTH_SALT } from '../mcp/testUtils';
import { GameRoom } from './gameRoom';
import { dispatchParty } from '../engine/missionDispatch';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { spawnMatrixToPoolTokens } from '../engine/spawnMatrixPool';
import { D1Store } from '../db/d1Store';
import { executeMcpTool } from '../mcp/executor';
import { hashPassword } from '../utils/cryptoAuth';
import { claimMuseToken } from '../mcp/identity';
import type { McpCaller } from '../mcp/types';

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

  it('PT-343: preserves equippedItems and merges concurrent D1 flags/gear alongside settlement rewards and skill proficiency', async () => {
    const store = createTestStore();
    const now = new Date().toISOString();
    const u1 = await store.createUser('p31@test.local', 'hash');
    const initialChar = {
      id: 'char_p31',
      userId: u1.id,
      name: 'MergeHero',
      level: 1,
      exp: 0,
      silver: 50,
      reputation: 0,
      completedMissionsCount: 0,
      inventory: [{ itemId: 'WP01001', quantity: 1 }, { itemId: 'AR04001', quantity: 1 }],
      equippedItems: ['WP01001', 'AR04001'],
      equippedSkills: [{ skillId: 'SK10101', slotIndex: 0, tactics: [] }],
      learnedSkills: ['SK10101'],
      attributes: { str: 10, agi: 10, vit: 10, int: 10, dex: 10, luk: 10, spr: 10 },
      skills: { SK10101: 1 },
      flags: { initialFlag: true },
      createdAt: now
    } as never;
    await store.saveCharacter(initialChar);

    const party = {
      id: 'party_p31',
      leaderId: 'char_p31',
      destination: '安卡拉下水道',
      commissionId: 'CM40201',
      status: 'in_mission',
      rule: {
        type: 'open',
        departureRule: 'manual_by_leader',
        lootContract: 'equal_split',
        maxMembers: 8,
        requiredRoles: { vanguard: 1 }
      },
      members: [
        { characterId: 'char_p31', name: 'MergeHero', role: 'vanguard', isLeader: true, joinedAt: now }
      ],
      pendingApplicants: [],
      createdAt: now
    } as never;
    await store.createParty(party, { captainDominantBias: 'CAUTIOUS' });

    const cm40201 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40201')!;
    const phase4Tokens = spawnMatrixToPoolTokens(cm40201.phases![cm40201.phases!.length - 1].spawnMatrix, 4);
    await store.createMissionSession({
      id: 'm_p31',
      partyId: 'party_p31',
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

    // Simulate a concurrent town D1 update after GameRoom loads the pre-tick character snapshot
    const origGet = D1Store.prototype.getCharacterById;
    let firstFetchDone = false;
    const spy = vi.spyOn(D1Store.prototype, 'getCharacterById').mockImplementation(async function (this: D1Store, id: string) {
      const res = await origGet.call(this, id);
      if (id === 'char_p31' && !firstFetchDone && res) {
        firstFetchDone = true;
        // Concurrent town update writes new flags and equippedItems directly into D1
        const concurrent = {
          ...res,
          equippedItems: ['WP01001', 'AR04001', 'AR13001'],
          flags: { ...((res as any).flags ?? {}), concurrentTownFlag: 'preserved' }
        };
        await this.saveCharacter(concurrent as any);
        // Simulate tick mutating skill proficiency on the stale pre-tick object
        (res as any).skills = { ...((res as any).skills ?? {}), SK10101: 2 };
      }
      return res;
    });

    try {
      const state = {
        id: { name: 'm_p31', toString: () => 'm_p31' },
        storage: { get: async () => undefined, put: async () => {} },
        getWebSockets: () => []
      } as unknown as DurableObjectState;
      const env = {
        DB: (store as unknown as { db: D1Database }).db,
        CHAT_HUB: {} as DurableObjectNamespace
      };
      const room = new GameRoom(state, env);
      const res = await room.fetch(new Request('http://do/api/missions/m_p31/tick', { method: 'POST' }));
      expect(res.status).toBe(200);
    } finally {
      spy.mockRestore();
    }

    const finalChar = (await store.getCharacterById('char_p31')) as any;
    expect(finalChar.equippedItems).toEqual(['WP01001', 'AR04001', 'AR13001']);
    expect(finalChar.flags?.concurrentTownFlag).toBe('preserved');
    expect(finalChar.silver).toBeGreaterThan(50);
    expect(finalChar.exp).toBeGreaterThan(0);
    expect(finalChar.completedMissionsCount).toBe(1);
    expect(finalChar.completedMissionIds).toContain('CM40201');
    expect(finalChar.inventory.length).toBeGreaterThan(2);
  });

  it('wiring-01a: dispatch freezes member snapshot and mid-mission gear swap succeeds without altering snapshot', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('snap@test.local', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, 'MUSE_SNAP_KEY', ['MUSE_SNAP_KEY']);
    const createdRes = await executeMcpTool(
      'game_create_character',
      { playerName: 'SnapshotHero', race: 'human', gender: 'male' },
      { role: 'muse', museId },
      deps
    );
    const charId = parseResult(createdRes).character.id as string;
    const museCaller: McpCaller = { role: 'muse', museId, characterId: charId };

    const ch = (await store.getCharacterById(charId))!;
    ch.inventory = [{ itemId: 'WP01001', quantity: 1 }, { itemId: 'AR04001', quantity: 1 }] as any;
    ch.equippedItems = ['WP01001'];
    ch.equippedSkills = ['SK50107'] as any;
    await store.saveCharacter(ch);

    const now = new Date().toISOString();
    const party = {
      id: 'party_snap_1',
      leaderId: charId,
      destination: 'CM40201',
      commissionId: 'CM40201',
      status: 'recruiting',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 4, requiredRoles: { vanguard: 1, scout: 1 } },
      members: [
        { characterId: charId, name: 'SnapshotHero', role: 'vanguard', isLeader: true, isReady: true, joinedAt: now },
        { characterId: 'CH_SNAP_2', name: 'SnapshotAlly', role: 'scout', isLeader: false, isReady: true, joinedAt: now }
      ],
      pendingApplicants: [],
      createdAt: now
    } as never;
    await store.createParty(party, { captainDominantBias: 'CAUTIOUS' });

    const dispatched = await dispatchParty(store, party, 'm_snap_1', 'CM40201');
    const sessionRow = await store.getMissionSessionById(dispatched.missionId);
    expect(sessionRow).toBeDefined();
    expect(sessionRow!.memberSnapshotsJson).toBeDefined();
    const snapshots = JSON.parse(sessionRow!.memberSnapshotsJson!);
    expect(snapshots[charId]).toBeDefined();
    expect(snapshots[charId].equippedItems).toEqual(['WP01001']);
    expect(snapshots[charId].equippedSkills).toEqual(['SK50107']);

    // Mid-mission equip_gear and unequip_gear must succeed (K Ruling 3)
    const equipRes = await executeMcpTool(
      'game_act',
      { action: 'equip_gear', itemIds: ['AR04001'] },
      museCaller,
      deps
    );
    expect(equipRes.isError).toBe(false);

    const afterEquip = (await store.getCharacterById(charId))!;
    expect(afterEquip.equippedItems).toContain('AR04001');

    // Snapshot in MissionSession remains frozen
    const sessionAfter = await store.getMissionSessionById(dispatched.missionId);
    const snapshotsAfter = JSON.parse(sessionAfter!.memberSnapshotsJson!);
    expect(snapshotsAfter[charId].equippedItems).toEqual(['WP01001']);

    const unequipRes = await executeMcpTool(
      'game_act',
      { action: 'unequip_gear', itemIds: ['WP01001'] },
      museCaller,
      deps
    );
    expect(unequipRes.isError).toBe(false);
    const afterUnequip = (await store.getCharacterById(charId))!;
    expect(afterUnequip.equippedItems).not.toContain('WP01001');
  });

  it('wiring-01a: legacy in_progress MissionSession with null memberSnapshotsJson falls back cleanly', async () => {
    const store = createTestStore();
    const now = new Date().toISOString();
    const u1 = await store.createUser('legacy@test.local', 'hash');
    await store.saveCharacter({
      id: 'char_legacy_1',
      userId: u1.id,
      name: 'LegacyHero',
      level: 1,
      exp: 0,
      silver: 100,
      reputation: 0,
      inventory: [],
      equippedItems: ['WP01001'],
      attributes: { STR: 10, AGI: 10, VIT: 10, INT: 10, DEX: 10, LUK: 10, SPR: 10 },
      skills: {},
      createdAt: now
    } as never);

    await store.createParty({
      id: 'party_legacy_1',
      leaderId: 'char_legacy_1',
      destination: 'CM40201',
      commissionId: 'CM40201',
      status: 'in_mission',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 4, requiredRoles: { vanguard: 1 } },
      members: [{ characterId: 'char_legacy_1', name: 'LegacyHero', role: 'vanguard', isLeader: true, joinedAt: now }],
      pendingApplicants: [],
      createdAt: now
    } as never, { captainDominantBias: 'CAUTIOUS' });

    const cm40201 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40201')!;
    const phase1Tokens = spawnMatrixToPoolTokens(cm40201.phases![0].spawnMatrix, 1);
    await store.createMissionSession({
      id: 'm_legacy_1',
      partyId: 'party_legacy_1',
      destination: 'CM40201',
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
      id: { name: 'm_legacy_1', toString: () => 'm_legacy_1' },
      storage: { get: async () => undefined, put: async () => {} },
      getWebSockets: () => []
    } as unknown as DurableObjectState;
    const env = {
      DB: (store as unknown as { db: D1Database }).db,
      CHAT_HUB: {} as DurableObjectNamespace
    };
    const room = new GameRoom(state, env);
    const res = await room.fetch(new Request('http://do/api/missions/m_legacy_1/tick', { method: 'POST' }));
    expect(res.status).toBe(200);
    const body = (await res.json()) as { result: { tick: number } };
    expect(body.result.tick).toBe(1);
  });

  it('aligns cron-tick lastTickAt to slotTime so delayed Cron execution never skips the next 15-min boundary', async () => {
    const store = createTestStore();
    const dispatchedAt = '2026-12-29T09:46:04.000Z';
    await store.createParty({
      id: 'party_cron_align',
      leaderId: 'char_cron_1',
      destination: 'CM40201',
      commissionId: 'CM40201',
      status: 'in_mission',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 4, requiredRoles: { vanguard: 1 } },
      members: [{ characterId: 'char_cron_1', name: 'CronTester', role: 'vanguard', isLeader: true, joinedAt: dispatchedAt }],
      pendingApplicants: [],
      createdAt: dispatchedAt
    } as never, { captainDominantBias: 'CAUTIOUS' });

    const cm40201 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40201')!;
    const phase1Tokens = spawnMatrixToPoolTokens(cm40201.phases![0].spawnMatrix, 1);
    await store.createMissionSession({
      id: 'm_cron_align',
      partyId: 'party_cron_align',
      destination: 'CM40201',
      commissionId: 'CM40201',
      currentTick: 0,
      maxTicks: 4,
      status: 'in_progress',
      poolTokensJson: JSON.stringify(phase1Tokens),
      logsJson: '[]',
      createdAt: dispatchedAt,
      lastTickAt: dispatchedAt
    });

    const state = {
      id: { name: 'm_cron_align' },
      storage: { get: vi.fn().mockResolvedValue(undefined), put: vi.fn().mockResolvedValue(undefined) },
      getWebSockets: () => []
    } as unknown as DurableObjectState;
    const env = {
      DB: (store as unknown as { db: D1Database }).db,
      CHAT_HUB: { idFromName: () => ({}), get: () => ({ fetch: vi.fn().mockResolvedValue(new Response('{}')) }) }
    } as never;
    const room = new GameRoom(state, env);

    // Slot 1: 10:15:00Z (even if wall clock is much later, lastTickAt must align to slotTime)
    const slot1 = '2026-12-29T10:15:00.000Z';
    const res1 = await room.fetch(
      new Request('http://internal/__internal/cron-tick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotTime: slot1 })
      })
    );
    expect(res1.status).toBe(200);
    const body1 = (await res1.json()) as any;
    expect(body1.success).toBe(true);
    expect(body1.result.tick).toBe(1);

    const rowAfter1 = (await store.getMissionSessionById('m_cron_align'))!;
    expect(rowAfter1.lastTickAt).toBe(slot1);

    // Duplicate delivery of Slot 1 must still be idempotently skipped
    const dup1 = await room.fetch(
      new Request('http://internal/__internal/cron-tick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotTime: slot1 })
      })
    );
    const dupBody = (await dup1.json()) as any;
    expect(dupBody.skipped).toBe('NOT_DUE');

    // Next 15-min slot (10:30:00Z): listDueInProgressMissions must include it and cron-tick must advance to tick 2
    const slot2 = new Date('2026-12-29T10:30:00.000Z');
    const due = await store.listDueInProgressMissions(slot2);
    expect(due.some((m) => m.id === 'm_cron_align')).toBe(true);

    const res2 = await room.fetch(
      new Request('http://internal/__internal/cron-tick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotTime: slot2.toISOString() })
      })
    );
    expect(res2.status).toBe(200);
    const body2 = (await res2.json()) as any;
    expect(body2.success).toBe(true);
    expect(body2.result.tick).toBe(2);
  });

  it('wiring-01b: GameRoom settlement persists harvested and gathered drops into inventory and CommissionReport', async () => {
    const store = createTestStore();
    const now = new Date().toISOString();
    const u1 = await store.createUser('harvest1@test.local', 'hash');
    await store.saveCharacter({
      id: 'char_harv_1',
      userId: u1.id,
      name: 'Harvester',
      level: 5,
      exp: 0,
      silver: 100,
      reputation: 0,
      completedMissionsCount: 0,
      inventory: [],
      equippedItems: ['WP01001'],
      equippedSkills: ['SK50107', 'SK50102'],
      attributes: { STR: 20, AGI: 12, VIT: 12, INT: 10, DEX: 12, LUK: 10, SPR: 10 },
      skills: {},
      createdAt: now
    } as never);

    const party = {
      id: 'party_harv_1',
      leaderId: 'char_harv_1',
      destination: 'CM40201',
      commissionId: 'CM40201',
      status: 'in_mission',
      rule: {
        type: 'open',
        departureRule: 'manual_by_leader',
        lootContract: 'equal_split',
        maxMembers: 4,
        requiredRoles: { vanguard: 1 }
      },
      members: [
        { characterId: 'char_harv_1', name: 'Harvester', role: 'vanguard', isLeader: true, joinedAt: now }
      ],
      pendingApplicants: [],
      createdAt: now
    } as never;
    await store.createParty(party, { captainDominantBias: 'CAUTIOUS' });

    const cm40201 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40201')!;
    // Phase 2 has token_hare_1 (MO11003) and resources res_dawnstar_tears (MT21004), res_stone (MT11002)
    const phase2Tokens = spawnMatrixToPoolTokens(cm40201.phases![1].spawnMatrix, 2);
    const memberSnapshots = {
      char_harv_1: {
        characterId: 'char_harv_1',
        name: 'Harvester',
        level: 5,
        attributes: { STR: 20, AGI: 12, VIT: 12, INT: 10, DEX: 12, LUK: 10, SPR: 10 },
        equippedItems: ['WP01001'],
        equippedSkills: ['SK50107', 'SK50102'],
        pouchItems: [],
        activeTalentIds: []
      }
    };

    await store.createMissionSession({
      id: 'm_harv_1',
      partyId: 'party_harv_1',
      destination: 'CM40201',
      commissionId: 'CM40201',
      currentTick: 3,
      maxTicks: 4,
      status: 'in_progress',
      poolTokensJson: JSON.stringify(phase2Tokens),
      logsJson: '[]',
      memberSnapshotsJson: JSON.stringify(memberSnapshots),
      createdAt: now,
      lastTickAt: now
    });

    const state = {
      id: { name: 'm_harv_1', toString: () => 'm_harv_1' },
      storage: { get: async () => undefined, put: async () => {} },
      getWebSockets: () => []
    } as unknown as DurableObjectState;
    const env = {
      DB: (store as unknown as { db: D1Database }).db,
      CHAT_HUB: {} as DurableObjectNamespace
    };
    const room = new GameRoom(state, env);
    const res = await room.fetch(new Request('http://do/api/missions/m_harv_1/tick', { method: 'POST' }));
    expect(res.status).toBe(200);

    const reportRow = await store.getCommissionReportByMission('m_harv_1');
    expect(reportRow).toBeDefined();
    const report = JSON.parse(reportRow!.reportJson) as {
      rewardsSummary: Array<{ characterId: string; loot: Array<{ itemId: string; quantity: number }> }>;
    };
    const memberLoot = report.rewardsSummary[0].loot;
    // MT21004 (res_dawnstar_tears) is not in CM40201 base lootTable (which only has MT21014 and MT11002),
    // so its presence proves gathered drops were merged into rewardsSummary and Character.inventory.
    const gatheredItem = memberLoot.find((l) => l.itemId === 'MT21004');
    expect(gatheredItem).toBeDefined();
    expect(gatheredItem!.quantity).toBeGreaterThanOrEqual(1);

    const finalChar = (await store.getCharacterById('char_harv_1')) as {
      inventory: Array<{ itemId: string; quantity: number }>;
    };
    for (const lootEntry of memberLoot) {
      const invEntry = finalChar.inventory.find((i) => i.itemId === lootEntry.itemId);
      expect(invEntry).toBeDefined();
      expect(invEntry!.quantity).toBe(lootEntry.quantity);
    }
  });
});
