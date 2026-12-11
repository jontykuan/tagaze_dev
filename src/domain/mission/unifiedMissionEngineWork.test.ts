import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine, MissionMemberRuntime } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';
import { SEEDED_COMMISSIONS } from '../../data';
import { ActionGaugeEngine } from '../skill/actionGauge';

describe('UnifiedMissionEngine Work Step (Ticket 02)', () => {
  it('executes work skill to harvest resources and records actionId', () => {
    const player = createCharacter('採集者', 'human', 'commoner');
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    const vanguardMember: MissionMemberRuntime = {
      characterId: 'char_vanguard',
      name: '前衛護衛',
      level: 2,
      isNpc: false,
      role: '前衛',
      position: 'vanguard',
      hp: 120,
      maxHp: 120,
      mp: 50,
      maxMp: 50,
      actionSpeed: 12,
      currentAction: 'combat',
      phaseActionCandidates: { 1: ['戰鬥'], 2: ['戰鬥'], 3: ['戰鬥'] },
      executedActionsInPhase: { 1: [], 2: [], 3: [] },
      contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 },
      attributes: { STR: 16, AGI: 12, VIT: 16, INT: 10, DEX: 10, LUK: 10, SPR: 10 },
      defense: 15,
      currentActionGauge: 0,
      maxActionGauge: ActionGaugeEngine.calculateMaxGauge(12, 16, 2),
      fatigueStacks: 0,
      activeAttachments: [],
      skillThresholdMode: 'simple',
      skillThresholds: {},
      formulaSlots: [null, null, null]
    };

    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK50102', 'SK10201'],
      { 1: ['作業'], 2: ['作業'], 3: ['作業'] },
      'rearguard',
      [vanguardMember]
    );

    expect(result.success).toBe(true);
    const workEvent = result.logEvents.find(e => e.type === 'WORK_HARVEST');
    expect(workEvent).toBeDefined();
    expect(workEvent?.actionId).toBe('SK50102');
  });
});
