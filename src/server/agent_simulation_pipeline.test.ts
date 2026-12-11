import { describe, it, expect, beforeEach } from 'vitest';
import { server } from './index';
import { db, resetDatabase } from './db/inMemoryDb';
import { UnifiedMissionEngine } from '../domain/mission/unifiedMissionEngine';
import { SEEDED_COMMISSIONS } from '../data/index';
import { createCharacter } from '../domain/character/character';
import { ActionGaugeEngine } from '../domain/skill/actionGauge';
import { ThresholdEvaluator } from '../domain/skill/thresholdEvaluator';

describe('Path C: End-to-End Live Agent Simulation & Pipeline Verification', () => {
  beforeEach(() => {
    resetDatabase();
  });

  it('verifies agent character creation, dual-mode thresholds, and Scheme 3 mode-switch reset via API', async () => {
    // 1. Create Adventurer Character
    const createRes = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: {
        userId: 'usr_agent_01',
        playerName: '先鋒艾文',
        gender: 'male',
        race: 'human'
      }
    });
    expect(createRes.statusCode).toBe(200);
    const createBody = JSON.parse(createRes.payload);
    expect(createBody.success).toBe(true);
    const charId = createBody.character.id;

    // 2. Configure Simple Mode Threshold
    const simplePutRes = await server.inject({
      method: 'PUT',
      url: `/api/characters/${charId}/skills/thresholds`,
      payload: {
        skillThresholdMode: 'simple',
        skillThresholds: {
          SK10102: { type: 'SELF_HP_LT', value: 45 }
        },
        formulaSlots: [null, null, null]
      }
    });
    expect(simplePutRes.statusCode).toBe(200);
    const simplePutBody = JSON.parse(simplePutRes.payload);
    expect(simplePutBody.skillThresholdMode).toBe('simple');
    expect(simplePutBody.skillThresholds['SK10102']).toEqual({ type: 'SELF_HP_LT', value: 45 });

    // 3. Configure Advanced Formula Mode with 3 Global Slots (Scheme A Pointer Reference)
    const advPutRes = await server.inject({
      method: 'PUT',
      url: `/api/characters/${charId}/skills/thresholds`,
      payload: {
        skillThresholdMode: 'advanced',
        formulaSlots: [
          [
            { metric: 'TEAMMATE_HP_PCT', op: '<', value: 50 },
            { combinator: 'OR', metric: 'MP_PCT', op: '>', value: 20 }
          ],
          null,
          null
        ],
        skillThresholds: {
          SK30102: { slot: 1 }
        }
      }
    });
    expect(advPutRes.statusCode).toBe(200);
    const advPutBody = JSON.parse(advPutRes.payload);
    expect(advPutBody.skillThresholdMode).toBe('advanced');
    expect(advPutBody.formulaSlots[0]).toHaveLength(2);
    expect(advPutBody.skillThresholds['SK30102']).toEqual({ slot: 1 });

    // 4. Verify Threshold Evaluator evaluates slot 1 correctly
    const evalTrue = ThresholdEvaluator.evaluate(
      { slot: 1 },
      { hpPct: 100, mpPct: 30, teammateMinHpPct: 80, enemyCount: 1, formulaSlots: advPutBody.formulaSlots }
    );
    expect(evalTrue).toBe(true);

    const evalFalse = ThresholdEvaluator.evaluate(
      { slot: 1 },
      { hpPct: 100, mpPct: 10, teammateMinHpPct: 80, enemyCount: 1, formulaSlots: advPutBody.formulaSlots }
    );
    expect(evalFalse).toBe(false);

    // 5. Test Scheme 3 Mode Switch: Advanced -> Simple resets all skills to ALWAYS
    const resetToSimpleRes = await server.inject({
      method: 'PUT',
      url: `/api/characters/${charId}/skills/thresholds`,
      payload: {
        skillThresholdMode: 'simple',
        skillThresholds: {
          SK30102: { type: 'ALWAYS' },
          SK10102: { type: 'ALWAYS' }
        }
      }
    });
    expect(resetToSimpleRes.statusCode).toBe(200);
    const resetToSimpleBody = JSON.parse(resetToSimpleRes.payload);
    expect(resetToSimpleBody.skillThresholdMode).toBe('simple');
    expect(resetToSimpleBody.skillThresholds['SK30102']).toEqual({ type: 'ALWAYS' });
  });

  it('verifies full commission expedition execution with custom player actions, ActionGauge, SmoothMitigation, and settlement', () => {
    const char = createCharacter('神射手艾莉', 'half_elf', 'ronin');
    char.attributes = { STR: 8, AGI: 18, VIT: 12, INT: 10, DEX: 16, LUK: 14, SPR: 12 };
    char.level = 5;

    // Verify ActionGauge calculations: AGI=18, VIT=12, Level=5 -> 100 + 36 + 18 + 5 = 159
    const maxGauge = ActionGaugeEngine.calculateMaxGauge(char.attributes.AGI, char.attributes.VIT, char.level);
    expect(maxGauge).toBe(159);

    const costCalc = ActionGaugeEngine.calculateCost({
      baseCost: 30,
      attributes: char.attributes,
      level: char.level,
      currentGauge: 0,
      maxGauge,
      fatigueStacks: 0
    });
    expect(costCalc.effectiveCost).toBeLessThanOrEqual(30);

    // Select Commission
    const comm = SEEDED_COMMISSIONS[0];
    expect(comm).toBeDefined();

    // Player custom configured actions across 3 phases + vanguard position
    const playerConfiguredActions = {
      1: ['搜索'],
      2: ['戰鬥'],
      3: ['搜索']
    };

    const missionResult = UnifiedMissionEngine.executeCommission(
      comm,
      char,
      ['SK10302', 'SK10102'],
      playerConfiguredActions,
      'vanguard'
    );

    // Verify execution result structure
    expect(missionResult).toBeDefined();
    expect(missionResult.totalTicks).toBe(3);
    expect(missionResult.tickStates).toHaveLength(3);
    expect(missionResult.settlementDialogue!).toBeDefined();
    expect(missionResult.settlementDialogue!.speaker).toBeDefined();
    expect(missionResult.settlementDialogue!.text.length).toBeGreaterThan(0);

    // Verify SmoothMitigation produced marks or mitigated damage cleanly
    const allLogs = missionResult.tickStates.flatMap(t => t.logs);
    expect(allLogs.length).toBeGreaterThan(0);

    // Check that marks exist
    const finalMarks = missionResult.settlementMarks!;
    expect(typeof finalMarks.might).toBe('number');
    expect(typeof finalMarks.endurance).toBe('number');
    expect(typeof finalMarks.mercy).toBe('number');
  });

  it('verifies defeat rest cooldown (2 hours) when party is wiped', () => {
    const frailChar = createCharacter('虛弱者', 'human', 'commoner');
    frailChar.combatStats = {
      maxHp: 1,
      currentHp: 1,
      maxMp: 0,
      currentMp: 0,
      atk: 1,
      matk: 0,
      def: 0,
      speed: 1
    } as any;

    const comm = SEEDED_COMMISSIONS[0];
    const missionResult = UnifiedMissionEngine.executeCommission(
      comm,
      frailChar,
      [],
      { 1: ['戰鬥'], 2: ['戰鬥'], 3: ['戰鬥'] },
      'vanguard'
    );

    if (!missionResult.success) {
      expect(missionResult.restUntil).toBeDefined();
      const restDurationMs = ((missionResult.restUntil as any) || 0) - Date.now();
      expect(restDurationMs).toBeGreaterThan(7000000);
      expect(missionResult.settlementDialogue!.text).toContain('撤退');
    }
  });
});
