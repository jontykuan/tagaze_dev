import { describe, it, expect } from 'vitest';
import { createTestStore } from '../mcp/testUtils';
import { PhaseTokenPool } from '../../domain/pool/tokenPool';
import { SEEDED_COMMISSIONS, type MasterCommission } from '../../data/commissions';
import { SEEDED_INCIDENTS } from '../../data/incidents';
import {
  phaseTransitionTicks,
  isPhaseTransitionTick,
  evaluateIncidentAfterTick,
  type IncidentEvaluationInput
} from './incidentTrigger';

function syntheticCommission(overrides: Partial<MasterCommission> = {}): MasterCommission {
  return {
    id: 'TEST_INC_1',
    title: '測試委託',
    description: '測試用',
    regionId: 'ankala_sewers',
    type: 'exploration',
    phases: [
      { phaseIndex: 1, phaseName: '去程移動', ticksCount: 1, spawnMatrix: {} },
      { phaseIndex: 2, phaseName: '任務目標', ticksCount: 1, spawnMatrix: {} },
      { phaseIndex: 3, phaseName: '返程移動', ticksCount: 1, spawnMatrix: {} }
    ],
    ...overrides
  };
}

async function setupPartyAndMission(bias: 'AGGRESSIVE' | 'CAUTIOUS' = 'CAUTIOUS') {
  const store = createTestStore();
  const now = new Date().toISOString();
  const party = {
    id: 'party_inc_1',
    leaderId: 'char_p1',
    destination: '綠洲外圍',
    status: 'in_mission',
    rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 8, requiredRoles: { vanguard: 1, scout: 1 } },
    members: [{ characterId: 'char_p1', name: '隊長', role: 'vanguard', isLeader: true, joinedAt: now }],
    pendingApplicants: [],
    createdAt: now
  } as never;
  await store.createParty(party, { captainDominantBias: bias });
  await store.createMissionSession({
    id: 'mission_inc_1',
    partyId: 'party_inc_1',
    destination: '綠洲外圍',
    currentTick: 0,
    maxTicks: 8,
    status: 'in_progress',
    poolTokensJson: '[]',
    logsJson: '[]',
    createdAt: now,
    lastTickAt: now
  });
  return store;
}

function baseInput(overrides: Partial<IncidentEvaluationInput> = {}): IncidentEvaluationInput {
  return {
    missionId: 'mission_inc_1',
    commission: syntheticCommission(),
    tick: 1,
    totalTicks: 8,
    currentMarks: {},
    pool: new PhaseTokenPool(),
    partyLevelAvg: 5,
    captainDominantBias: 'CAUTIOUS',
    ...overrides
  };
}

describe('incidentTrigger (第 3 項後續：incidentEngine 接進 tick 路徑)', () => {
  it('phaseTransitionTicks: cumulative ticksCount excluding the final phase', () => {
    const cm40001 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40001');
    expect(cm40001).toBeDefined();
    expect(phaseTransitionTicks(cm40001 as MasterCommission)).toEqual([1, 2]);

    const cm40002 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40002');
    expect(cm40002).toBeDefined();
    expect(phaseTransitionTicks(cm40002 as MasterCommission)).toEqual([2, 6]);

    expect(phaseTransitionTicks({ ...syntheticCommission(), phases: undefined })).toEqual([]);
    expect(
      phaseTransitionTicks({
        ...syntheticCommission(),
        phases: [{ phaseIndex: 1, phaseName: '任務目標', ticksCount: 3, spawnMatrix: {} }]
      })
    ).toEqual([]);
  });

  it('isPhaseTransitionTick: only boundary ticks evaluate', () => {
    const cm40001 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40001') as MasterCommission;
    expect(isPhaseTransitionTick(cm40001, 1)).toBe(true);
    expect(isPhaseTransitionTick(cm40001, 2)).toBe(true);
    expect(isPhaseTransitionTick(cm40001, 3)).toBe(false);
    expect(isPhaseTransitionTick(cm40001, 8)).toBe(false);
  });

  it('skips evaluation without a commission (no_commission)', async () => {
    const store = await setupPartyAndMission();
    const info = await evaluateIncidentAfterTick(store, baseInput({ commission: undefined }));
    expect(info.evaluated).toBe(false);
    expect(info.skippedReason).toBe('no_commission');
    expect(info.triggered).toBe(false);
  });

  it('skips evaluation on non-transition ticks (not_transition)', async () => {
    const store = await setupPartyAndMission();
    const info = await evaluateIncidentAfterTick(store, baseInput({ tick: 3 }));
    expect(info.evaluated).toBe(false);
    expect(info.skippedReason).toBe('not_transition');
    expect(await store.listVotingEventsForMission('mission_inc_1')).toHaveLength(0);
  });

  it('evaluates at a transition tick with real seed data but finds no candidates (vocabulary gap)', async () => {
    const store = await setupPartyAndMission();
    const cm40001 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40001') as MasterCommission;
    const info = await evaluateIncidentAfterTick(store, baseInput({ commission: cm40001, tick: 1 }));
    // 接線有跑（evaluated），但種子委託的 regionId／type 與事件詞彙零重
    // 疊，引擎 filter 候選為 0，故不觸發、不建 VotingEvent。
    expect(info.evaluated).toBe(true);
    expect(info.triggered).toBe(false);
    expect(info.candidates).toBe(0);
    expect(info.reason).toBe('none');
    expect(await store.listVotingEventsForMission('mission_inc_1')).toHaveLength(0);
  });

  it('creates a VotingEvent with stance-tagged options when the engine triggers', async () => {
    const store = await setupPartyAndMission('AGGRESSIVE');
    const info = await evaluateIncidentAfterTick(store, baseInput({ roll: 0.0, captainDominantBias: 'AGGRESSIVE' }));
    expect(info.evaluated).toBe(true);
    expect(info.triggered).toBe(true);
    expect(info.eventId).toBeDefined();
    expect(info.incidentId).toBeDefined();
    expect(info.triggerRate).toBeGreaterThanOrEqual(0.02);
    expect(info.triggerRate).toBeLessThanOrEqual(0.85);

    const events = await store.listVotingEventsForMission('mission_inc_1');
    expect(events).toHaveLength(1);
    const row = events[0];
    expect(row.id).toBe(info.eventId);
    expect(row.status).toBe('voting');
    expect(row.captainDominantBias).toBe('AGGRESSIVE');
    expect(row.votedCharacterIdsJson).toBe('[]');
    const createdMs = Date.parse(row.createdAt);
    const expiresMs = Date.parse(row.expiresAt);
    expect(expiresMs - createdMs).toBe(15 * 60 * 1000);

    const options = JSON.parse(row.optionsJson) as Array<{ id: string; stance?: string }>;
    expect(options.length).toBe(2);
    const incident = SEEDED_INCIDENTS.find((i) => i.id === info.incidentId);
    expect(incident).toBeDefined();
    for (let i = 0; i < options.length; i++) {
      expect(options[i].id).toBe(incident?.choices[i].id);
      // 選項帶 stance（供平票決勝用），與該事件 choice 的 stance 一致。
      expect(options[i].stance).toBe(incident?.choices[i].stance);
    }
  });

  it('enforces at most one incident per mission (already_triggered)', async () => {
    const store = await setupPartyAndMission();
    const first = await evaluateIncidentAfterTick(store, baseInput({ roll: 0.0 }));
    expect(first.triggered).toBe(true);
    // 第二個轉換點（tick 2）也不再評估。
    const second = await evaluateIncidentAfterTick(store, baseInput({ tick: 2, roll: 0.0 }));
    expect(second.evaluated).toBe(false);
    expect(second.skippedReason).toBe('already_triggered');
    expect(second.candidates).toBe(0);
    expect(second.triggerRate).toBe(0);
    expect(second.reason).toBe('already_triggered');
    expect(await store.listVotingEventsForMission('mission_inc_1')).toHaveLength(1);
  });

  it('does not trigger when the forced roll is above the rate', async () => {
    const store = await setupPartyAndMission();
    const info = await evaluateIncidentAfterTick(store, baseInput({ roll: 0.99 }));
    expect(info.evaluated).toBe(true);
    expect(info.triggered).toBe(false);
    expect(await store.listVotingEventsForMission('mission_inc_1')).toHaveLength(0);
  });
});
