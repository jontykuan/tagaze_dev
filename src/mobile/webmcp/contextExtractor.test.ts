import { describe, it, expect, beforeEach } from 'vitest';
import { extractGameContext, extractCompressedViewport } from './contextExtractor';
import { terminalStore } from '../store/terminalStore';
import { createCharacter } from '../../domain/character/character';

describe('Slice 01: WebMCP Game Context Extractor Specification', () => {
  beforeEach(() => {
    terminalStore.reset();
  });

  it('should extract context at title screen with title actions and no character', () => {
    terminalStore.setAppScreen('title');

    const context = extractGameContext(terminalStore);
    expect(context.currentScreen).toBe('title');
    expect(context.character).toBeNull();
    expect(context.availableActions).toContain('login');
    expect(context.availableActions).toContain('agent_login');
  });

  it('should extract context in game screen with character, location, and NPC details', () => {
    terminalStore.setAppScreen('game');
    terminalStore.setActiveTopTab('action');
    const char = createCharacter('艾爾文', 'human', 'commoner');
    char.combatStats = {
      hp: 45,
      maxHp: 100,
      mp: 20,
      maxMp: 50,
      physicalAtk: 15,
      physicalDef: 10,
      magicalAtk: 5,
      magicalDef: 5,
      actionGauge: 10
    } as any;
    terminalStore.character = char;
    terminalStore.currentStoryActId = 'act_03';
    terminalStore.currentRegion = 'TW01002';

    const context = extractGameContext(terminalStore);
    expect(context.currentScreen).toBe('game');
    expect(context.character?.name).toBe('艾爾文');
    // Verifies hp is 45 (not maxHp 100)
    expect(context.character?.hp).toBe(45);
    expect(context.character?.maxHp).toBe(100);
    expect(context.character?.mp).toBe(20);
    expect(context.character?.maxMp).toBe(50);
    // Verifies location reflects dynamic region
    expect(context.currentLocation.town).toBe('聖都安迦羅 - 下城區');
    expect(context.currentLocation.regionId).toBe('TW01002');
    expect(context.currentStoryAct).toBe('act_03');
    expect(Array.isArray(context.availableActions)).toBe(true);
  });

  it('should format 5-block compressed viewport from extracted context', () => {
    terminalStore.setAppScreen('game');
    const char = createCharacter('艾爾文', 'human', 'commoner');
    terminalStore.character = char;

    const viewport = extractCompressedViewport(terminalStore);
    expect(viewport).toContain('=== [STATUS] ===');
    expect(viewport).toContain('=== [LOCATION & VIEW] ===');
    expect(viewport).toContain('=== [DIALOGUE] ===');
    expect(viewport).toContain('=== [RECENT IRC] ===');
    expect(viewport).toContain('=== [ACTIONS] ===');
    expect(viewport).toContain('艾爾文');
  });

  it('should provide commission progress and voting options to AI context when active', () => {
    terminalStore.setAppScreen('game');
    const char = createCharacter('冒險者', 'human', 'commoner');
    terminalStore.character = char;

    terminalStore.commissionSession = {
      questId: 'comm_test',
      questTitle: '測試委託',
      currentTick: 2,
      totalTicks: 3,
      tokenPool: {
        environmentTokens: 1,
        entityTokens: 2,
        settlementMarks: { might: 2, mercy: 1 }
      },
      tickLogs: ['[時間帶：2/3]'],
      members: [{ name: '冒險者', hpPercent: 90, mpPercent: 80, role: 'captain' }]
    };

    terminalStore.activeVotingEvent = {
      id: 'inc_vote_1',
      title: '遭遇伏擊',
      description: '前方出現截道魔物',
      options: [
        { id: 'opt_1', text: '迎擊', voteCount: 2 },
        { id: 'opt_2', text: '繞行', voteCount: 1 }
      ]
    } as any;

    const context = extractGameContext(terminalStore);
    expect(context.commissionProgress).toBeDefined();
    expect(context.commissionProgress?.questTitle).toBe('測試委託');
    expect(context.commissionProgress?.currentTick).toBe(2);
    expect(context.commissionProgress?.tokenPool.settlementMarks.might).toBe(2);
    expect(context.commissionProgress?.activeVoting?.title).toBe('遭遇伏擊');
    expect(context.availableActions).toContain('cast_incident_vote');

    const viewport = extractCompressedViewport(terminalStore);
    expect(viewport).toContain('測試委託');
    expect(viewport).toContain('投票警報');
  });

  it('exposes activeObjective resolved via noun compiler when an event lock prompt exists', () => {
    terminalStore.setAppScreen('game');
    terminalStore.setCurrentStoryActId('act_10000_01');
    terminalStore.setStoryNodeIndex(4);
    const lock = terminalStore.getCurrentEventLock();
    if (lock && lock.eventLock) {
      lock.eventLock.promptText = '請前往尋找{{npc:NP05001}}回報傷勢';
    }

    const context = extractGameContext(terminalStore);
    expect(context.activeObjective).toBe('請前往尋找希魯魯回報傷勢');
  });

  it('exposes boardCommissions on party tab and facilityDetails on action tab', () => {
    terminalStore.setAppScreen('game');
    terminalStore.setActiveTopTab('party');
    const partyCtx = extractGameContext(terminalStore);
    expect(partyCtx.boardCommissions).toBeDefined();
    expect(Array.isArray(partyCtx.boardCommissions)).toBe(true);

    terminalStore.setActiveTopTab('action');
    const actionCtx = extractGameContext(terminalStore);
    expect(actionCtx.facilityDetails).toBeDefined();
    expect(Array.isArray(actionCtx.facilityDetails)).toBe(true);
    expect(actionCtx.facilityDetails?.[0]).toHaveProperty('name');
    expect(actionCtx.facilityDetails?.[0]).toHaveProperty('npcs');
  });
});
