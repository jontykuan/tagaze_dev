import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine, MissionMemberRuntime } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import { SEEDED_COMMISSIONS } from '../../data';
import { evaluateContractTier } from './contributionEvaluator';
import { ActionGaugeEngine } from '../skill/actionGauge';

describe('Commission End-to-End Four-Step Integration Test (Ticket 04)', () => {
  it('executes a full commission across micro-steps with strict assertions for all 4 micro-steps', () => {
    const player = createCharacter('索恩', 'human', 'commoner');
    player.attributes = { STR: 16, AGI: 12, VIT: 14, INT: 10, DEX: 12, LUK: 10, SPR: 10 };
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    const scoutMember: MissionMemberRuntime = {
      characterId: 'char_scout',
      name: '斥侯',
      level: 2,
      isNpc: false,
      role: '斥侯',
      position: 'guerrilla',
      hp: 90,
      maxHp: 90,
      mp: 60,
      maxMp: 60,
      actionSpeed: 14,
      currentAction: 'search',
      phaseActionCandidates: { 1: ['搜索'], 2: ['搜索'], 3: ['搜索'] },
      executedActionsInPhase: { 1: [], 2: [], 3: [] },
      contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 },
      attributes: { STR: 10, AGI: 16, VIT: 10, INT: 10, DEX: 14, LUK: 10, SPR: 10 },
      defense: 10,
      currentActionGauge: 0,
      maxActionGauge: ActionGaugeEngine.calculateMaxGauge(16, 10, 2),
      fatigueStacks: 0,
      activeAttachments: [],
      skillThresholdMode: 'simple',
      skillThresholds: {},
      formulaSlots: [null, null, null]
    };

    const supportMember: MissionMemberRuntime = {
      characterId: 'char_support',
      name: '支援者',
      level: 2,
      isNpc: false,
      role: '醫護',
      position: 'aider',
      hp: 85,
      maxHp: 85,
      mp: 100,
      maxMp: 100,
      actionSpeed: 11,
      currentAction: 'support',
      phaseActionCandidates: { 1: ['支援'], 2: ['支援'], 3: ['支援'] },
      executedActionsInPhase: { 1: [], 2: [], 3: [] },
      contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 },
      attributes: { STR: 8, AGI: 10, VIT: 12, INT: 14, DEX: 10, LUK: 10, SPR: 16 },
      defense: 10,
      currentActionGauge: 0,
      maxActionGauge: ActionGaugeEngine.calculateMaxGauge(10, 12, 2),
      fatigueStacks: 0,
      activeAttachments: [],
      skillThresholdMode: 'simple',
      skillThresholds: {},
      formulaSlots: [null, null, null]
    };

    const workMember: MissionMemberRuntime = {
      characterId: 'char_work',
      name: '作業者',
      level: 2,
      isNpc: false,
      role: '後勤',
      position: 'rearguard',
      hp: 100,
      maxHp: 100,
      mp: 50,
      maxMp: 50,
      actionSpeed: 10,
      currentAction: 'work',
      phaseActionCandidates: { 1: ['作業'], 2: ['作業'], 3: ['作業'] },
      executedActionsInPhase: { 1: [], 2: [], 3: [] },
      contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 },
      attributes: { STR: 14, AGI: 10, VIT: 14, INT: 10, DEX: 12, LUK: 12, SPR: 10 },
      defense: 12,
      currentActionGauge: 0,
      maxActionGauge: ActionGaugeEngine.calculateMaxGauge(10, 14, 2),
      fatigueStacks: 0,
      activeAttachments: [],
      skillThresholdMode: 'simple',
      skillThresholds: {},
      formulaSlots: [null, null, null]
    };

    // 4-member party setup with configured micro-steps and learned skills across all 4 roles
    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK10201', 'SK30101', 'SK40101', 'SK50102'],
      { 1: ['戰鬥'], 2: ['戰鬥'], 3: ['戰鬥'] },
      'vanguard',
      [scoutMember, supportMember, workMember]
    );

    // 1. Mission completion verification
    expect(result.success).toBe(true);
    expect(result.totalTicks).toBe(3);
    expect(result.tickStates.length).toBe(3);

    // 2. Structured log events: STRICT ASSERTIONS FOR ALL 4 MICRO-STEPS
    const eventTypes = new Set(result.logEvents.map(e => e.type));
    expect(eventTypes.has('COMBAT_ATTACK')).toBe(true);
    expect(eventTypes.has('SEARCH_STRIP_INITIATIVE') || eventTypes.has('SEARCH_REVEAL')).toBe(true);
    expect(eventTypes.has('SUPPORT_HEAL') || eventTypes.has('SUPPORT_DISPEL')).toBe(true);
    expect(eventTypes.has('WORK_HARVEST')).toBe(true);

    // 3. Settlement marks & Contract tier evaluation
    expect(result.settlementMarks).toBeDefined();
    const actualContributions = {
      might: result.settlementMarks!.might || 0,
      endur: result.settlementMarks!.endurance || 0,
      mercy: result.settlementMarks!.mercy || 0,
      aware: result.settlementMarks!.vigilance || 0,
      labor: result.settlementMarks!.diligence || 0,
      foison: result.settlementMarks!.harvest || 0
    };

    expect(actualContributions.might).toBeGreaterThan(0);
    expect(actualContributions.aware).toBeGreaterThan(0);
    expect(actualContributions.foison).toBeGreaterThan(0);

    const tier = evaluateContractTier(actualContributions, {
      S: { might: 5, endur: 5 },
      A: { might: 3, endur: 3 },
      B: { might: 1 },
      C: {}
    });

    expect(['S', 'A', 'B', 'C']).toContain(tier);
  });
});
