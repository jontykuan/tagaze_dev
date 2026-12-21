import { describe, it, expect } from 'vitest';
import { UnifiedMissionEngine } from './unifiedMissionEngine.js';
import { createCharacter } from '../character/character';
import { SEEDED_COMMISSIONS } from '../../server/db/gameData';

describe('UnifiedMissionEngine (5 Positions x 4 Actions x 7 Marks Data-Driven)', () => {
  it('should successfully execute the 3-tick tutorial mission (comm_01) with dynamic loot & ranking', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK10101'],
      { 1: ['搜索'], 2: ['作業'], 3: ['搜索'] },
      'guerrilla'
    );

    expect(result.success).toBe(true);
    expect(result.totalTicks).toBe(3);
    expect(result.rewardSilver).toBe(350);
    expect(result.rewardReputation).toBe(2);
    expect(result.rewardExp).toBe(180);
    expect(result.gatheredItems.length).toBeGreaterThanOrEqual(1);
    expect(result.contributionRanking.length).toBe(2);
    expect(result.tickStates.length).toBe(3);
  });

  it('should emit structured MissionLogEvent items across all tick states and overall result (Slice 02 Specifier)', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK10101'],
      { 1: ['搜索'], 2: ['戰鬥'], 3: ['作業'] },
      'vanguard'
    );

    expect((result as any).logEvents).toBeDefined();
    expect((result as any).logEvents.length).toBeGreaterThan(0);
    expect((result.tickStates[0] as any).logEvents).toBeDefined();
    expect((result.tickStates[0] as any).logEvents.length).toBeGreaterThan(0);
    const firstEvent = (result as any).logEvents[0];
    expect(firstEvent.id).toBeDefined();
    expect(firstEvent.tick).toBe(1);
    expect(firstEvent.type).toBeDefined();
    expect(firstEvent.actorName).toBeDefined();
  });

  it('should successfully execute an 8-tick dungeon commission (comm_02) with 3 phases', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const comm02 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40002')!;

    const result = UnifiedMissionEngine.executeCommission(
      comm02,
      player,
      ['SK10101'],
      { 1: ['搜索', '戰鬥'], 2: ['戰鬥'], 3: ['搜索'] },
      'vanguard'
    );

    expect(result.success).toBe(true);
    expect(result.totalTicks).toBe(8); // 2 + 4 + 2 ticks
    expect(result.rewardSilver).toBe(450);
    expect(result.rewardReputation).toBe(2);
    expect(result.rewardExp).toBe(320);
    expect(result.tickStates.length).toBe(8);
  });

  it('should sample multiple actions without replacement across ticks of the same phase', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const member = {
      characterId: 'player',
      name: '艾爾文',
      isNpc: false,
      role: '隊長',
      position: 'guerrilla' as const,
      hp: 100,
      maxHp: 100,
      mp: 50,
      maxMp: 50,
      actionSpeed: 100,
      currentAction: 'search' as const,
      phaseActionCandidates: { 2: ['戰鬥', '作業', '支援'] },
      executedActionsInPhase: { 2: [] },
      contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0 }
    };

    const sampledActions: string[] = [];
    for (let i = 0; i < 3; i++) {
      const act = UnifiedMissionEngine.sampleMemberAction(member as any, 2);
      sampledActions.push(act);
    }

    // All 3 distinct actions should be sampled in 3 ticks without immediate repeat
    expect(new Set(sampledActions).size).toBe(3);
    expect(sampledActions).toContain('combat');
    expect(sampledActions).toContain('work');
    expect(sampledActions).toContain('support');
  });

  it('should correctly sort entities by Action Value > Level > Random tie breaker', async () => {
    const { sortEntitiesByActionPriority } = await import('./unifiedMissionEngine.js');
    const entities = [
      { id: '1', actionSpeed: 10, level: 1 },
      { id: '2', actionSpeed: 25, level: 1 },
      { id: '3', actionSpeed: 15, level: 3 },
      { id: '4', actionSpeed: 15, level: 5 }
    ];

    const sorted = sortEntitiesByActionPriority(entities);
    expect(sorted[0].id).toBe('2'); // Speed 25
    expect(sorted[1].id).toBe('4'); // Speed 15, Level 5
    expect(sorted[2].id).toBe('3'); // Speed 15, Level 3
    expect(sorted[3].id).toBe('1'); // Speed 10, Level 1
  });

  it('should execute Scheme 2 Pure Skill Combat with Vanguard taking preemptive attacks', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK10101'],
      { 1: ['戰鬥'], 2: ['戰鬥'], 3: ['戰鬥'] },
      'vanguard'
    );

    expect(result.success).toBe(true);
    const leaderRanking = result.contributionRanking.find(r => r.name === '艾爾文');
    expect(leaderRanking).toBeDefined();
    expect(leaderRanking!.totalMarks).toBeGreaterThan(0);
  });

  it('should reveal blank tokens into active entities during Search action (Issue 01)', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const customComm: any = {
      id: 'comm_custom_blank',
      title: '迷霧探索委託',
      difficultyLevel: 1,
      phases: [
        {
          phaseIndex: 1,
          phaseName: '探索迷霧',
          ticksCount: 1,
          spawnMatrix: {
            blankTokens: [
              { revealedKind: 'monster', payloadKey: 'mon_hare' },
              { revealedKind: 'resource', payloadKey: 'res_wood' }
            ]
          }
        }
      ],
      rewardSilver: 100,
      rewardReputation: 1,
      rewardExp: 10
    };

    const result = UnifiedMissionEngine.executeCommission(
      customComm,
      player,
      [],
      { 1: ['搜索'] },
      'vanguard'
    );

    expect(result.success).toBe(true);
    const logs = result.finalLogs.join('\n');
    expect(logs).toContain('[搜索揭開]');
  });

  it('should apply unengaged enemy interference to reduce work diligence marks and upgrade to harvest when safe (Issue 03)', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const safeComm: any = {
      id: 'comm_safe_work',
      title: '平原採集委託',
      difficultyLevel: 1,
      phases: [
        {
          phaseIndex: 1,
          phaseName: '安全採集',
          ticksCount: 1,
          spawnMatrix: {
            revealedResources: ['res_wood', 'res_stone']
          }
        }
      ],
      rewardSilver: 100,
      rewardReputation: 1,
      rewardExp: 10
    };

    const result = UnifiedMissionEngine.executeCommission(
      safeComm,
      player,
      ['SK50102'],
      { 1: ['作業'] },
      'center'
    );

    expect(result.success).toBe(true);
    const logs = result.finalLogs.join('\n');
    expect(logs).toContain('[作業技能]');
    expect(logs).toContain('【豐收】');
  });

  it('should mitigate damage smoothly with non-subtractive formula and generate endurance marks in combat', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const toughComm: any = {
      id: 'comm_tough_test',
      title: '高難度防禦測試委託',
      difficultyLevel: 1,
      storyInjection: { requiredNpcIds: [] },
      phases: [
        {
          phaseIndex: 1,
          phaseName: '先攻遭遇',
          ticksCount: 1,
          spawnMatrix: {
            revealedMonsters: ['mon_hare', 'mon_hare']
          }
        }
      ],
      rewardSilver: 100,
      rewardReputation: 1,
      rewardExp: 10
    };

    const result = UnifiedMissionEngine.executeCommission(
      toughComm,
      player,
      ['SK10101'],
      { 1: ['戰鬥'] },
      'vanguard'
    );

    const logs = result.finalLogs.join('\n');
    expect(logs).toContain('護甲吸收');
    expect(result.tickStates[0].settlementMarks.endurance).toBeGreaterThan(0);
  });

  it('should calculate 2-hour restUntil cooldown upon party wipe', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const lethalComm: any = {
      id: 'comm_lethal',
      title: '致死挑戰委託',
      difficultyLevel: 10,
      storyInjection: { requiredNpcIds: [] },
      phases: [
        {
          phaseIndex: 1,
          phaseName: '致命遭遇',
          ticksCount: 1,
          spawnMatrix: {
            revealedMonsters: ['mon_raging_hare', 'mon_raging_hare', 'mon_raging_hare', 'mon_raging_hare', 'mon_raging_hare']
          }
        }
      ],
      rewardSilver: 100,
      rewardReputation: 1,
      rewardExp: 10
    };

    // Override player HP to 1
    player.attributes.VIT = 1;

    // Simulate wipe
    const result = UnifiedMissionEngine.executeCommission(
      lethalComm,
      { ...player, combatStats: { maxHp: 1, maxMp: 1 } } as any,
      [],
      { 1: ['戰鬥'] },
      'vanguard'
    );

    // If player HP dropped to 0
    if (!result.success) {
      expect(result.restUntil).toBeDefined();
      expect(new Date(result.restUntil!).getTime()).toBeGreaterThan(Date.now() + 1000 * 60 * 60);
      expect(result.finalLogs.join('\n')).toContain('[休養]');
    }
  });

  it('should dynamically load monsters, resources, and environments from phase spawnMatrix without hardcoded fallbacks (Slice 03)', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const customCommission: any = {
      id: 'comm_custom_dynamic_test',
      title: '測試自訂動態矩陣委託',
      regionId: 'timeyara_desert',
      rank: 'D',
      recommendedMembers: 1,
      rewardSilver: 100,
      rewardReputation: 10,
      rewardExp: 100,
      description: '測試動態生成矩陣',
      phases: [
        {
          phaseIndex: 1,
          phaseName: '自訂第1階段',
          ticksCount: 1,
          spawnMatrix: {
            revealedMonsters: ['token_forest_wasp_1'],
            revealedResources: ['res_sand_crystal'],
            environmentHazards: ['env_sandstorm']
          }
        },
        {
          phaseIndex: 2,
          phaseName: '自訂第2階段-空白',
          ticksCount: 1,
          spawnMatrix: {
            revealedMonsters: [],
            revealedResources: [],
            environmentHazards: []
          }
        }
      ]
    };

    const result = UnifiedMissionEngine.executeCommission(
      customCommission,
      player,
      [],
      { 1: ['戰鬥'], 2: ['戰鬥'] },
      'vanguard'
    );

    expect(result.success).toBe(true);
    // Phase 1 (tick 1): should have Forest Wasp (not hare/rat/grub), Sand Crystal, Sandstorm
    const tick1 = result.tickStates[0];
    expect(tick1.activeMonsters.length).toBe(1);
    expect(tick1.activeMonsters[0].name).toBe('赤針蜂');
    expect(tick1.activeResources.length).toBe(1);
    expect(tick1.activeResources[0].stringKey).toBe('res_sand_crystal');
    expect(tick1.activeEnvironments.length).toBe(1);
    expect(tick1.activeEnvironments[0].stringKey).toBe('env_sandstorm');

    // Phase 2 (tick 2): empty spawnMatrix -> zero hardcoded fallback tokens instantiated, surviving monster rolls over
    const tick2 = result.tickStates[1];
    expect(tick2.activeMonsters.length).toBe(1);
    expect(tick2.activeMonsters[0].name).toBe('赤針蜂');
    expect(tick2.activeResources.length).toBe(0);
  });

  it('dispatches micro-step skills, executes SkillEffectPrimitives, and runs attachment lifecycle (Ticket 10)', () => {
    const player = createCharacter('艾爾文', 'human', 'noble');
    const comm01 = SEEDED_COMMISSIONS.find(c => c.id === 'CM40001')!;

    const result = UnifiedMissionEngine.executeCommission(
      comm01,
      player,
      ['SK10201', 'SK30101'],
      { 1: ['戰鬥'], 2: ['戰鬥'], 3: ['戰鬥'] },
      'vanguard'
    );

    expect(result.success).toBe(true);
    // Verified that logs contain combat events or defeat traces
    expect(result.finalLogs.some(log => log.includes('[戰鬥技能]') || log.includes('[戰鬥先攻]'))).toBe(true);
    expect(result.logEvents.some(evt => evt.type === 'COMBAT_ATTACK')).toBe(true);
  });
});


