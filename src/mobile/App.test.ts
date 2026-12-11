import { describe, it, expect } from 'vitest';
import { terminalStore } from './store/terminalStore';
import { SEEDED_QUEST_ACTS } from '../server/db/gameData';
import { initializeCharacter, RACE_PROFILES } from '../domain/character/character';
import { evaluateEventLock } from '../domain/event/eventLock';

describe('Full In-Game Flow from Title to Act 03', () => {
  it('should transition from Title to Character Select to Game without error', () => {
    // 1. Initial State: Title Screen
    terminalStore.setAppScreen('title');
    expect(terminalStore.appScreen).toBe('title');

    // 2. Click Login -> Character Select Screen
    terminalStore.setAppScreen('character_select');
    expect(terminalStore.appScreen).toBe('character_select');

    // 3. Click Create Character in Slot 0
    terminalStore.createCharacterInSlot(0);
    expect(terminalStore.appScreen).toBe('game');
    expect(terminalStore.activeTopTab).toBe('story');
    expect(terminalStore.currentStoryActId).toBe('act_10000_00');
    expect(terminalStore.character.name).toBe('未知的冒險者');

    // 4. Step through Act 00 in StoryView
    // Node 0: Hiruru wakes you up
    expect(terminalStore.currentStoryNodeIndex).toBe(0);
    terminalStore.setStoryNodeIndex(1); // Node 1: Hiruru tea
    terminalStore.setStoryNodeIndex(2); // Node 2: Prompt Name
    
    // Set custom name
    terminalStore.character.name = '未知的冒險者';
    terminalStore.setStoryNodeIndex(3); // Node 3: Race & Background setup

    // Confirm setup (Human / Noble)
    const updatedChar = initializeCharacter(
      terminalStore.character,
      '未知的冒險者',
      'human',
      'noble'
    );
    terminalStore.setCharacter(updatedChar);
    expect(terminalStore.character.race).toBe('human');
    expect(terminalStore.character.background).toBe('noble');

    terminalStore.setStoryNodeIndex(4); // Node 4: Beja confirms cognitive test

    // Tap on last node -> completeAct('act_10000_00')
    terminalStore.completeAct('act_10000_00');
    expect(terminalStore.completedActs).toContain('act_10000_00');
    expect(terminalStore.currentStoryActId).toBe('act_10000_01');
    expect(terminalStore.currentStoryNodeIndex).toBe(0);

    // 5. In Act 01: Barney rushes in and tells you to visit Totoro
    terminalStore.setStoryNodeIndex(4); // Node 5 (last node of act 01)
    const currentAct = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_01')!;
    const currentNode = currentAct.nodes[4];
    const lockResult = evaluateEventLock(currentNode.eventLock, terminalStore.getBlackboardContext());
    expect(lockResult.isLocked).toBe(true);
    expect(lockResult.target?.npcId).toBe('NP05004');

    // 6. Player goes to ActionView -> Tavern -> talks to Totoro
    terminalStore.setActiveTopTab('action');
    // Talking to Totoro completes Act 01 and auto switches back to Story
    terminalStore.completeAct('act_10000_01');
    terminalStore.setActiveTopTab('story');

    expect(terminalStore.completedActs).toContain('act_10000_01');
    expect(terminalStore.currentStoryActId).toBe('act_10000_02');
    expect(terminalStore.activeTopTab).toBe('story');

    // 7. In Act 02: Totoro tells you to visit Foca in Forge
    terminalStore.setStoryNodeIndex(3); // Node 4 of act 02
    terminalStore.setActiveTopTab('action');
    // Talking to Foca completes Act 02 and auto switches back to Story
    terminalStore.completeAct('act_10000_02');
    terminalStore.setActiveTopTab('story');

    expect(terminalStore.completedActs).toContain('act_10000_02');
    expect(terminalStore.currentStoryActId).toBe('act_10000_03');
    expect(terminalStore.activeTopTab).toBe('story');

    // 8. In Act 03: Foca dialogue node 3 grants starter items!
    const act03 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_03')!;
    const node3 = act03.nodes[2];
    expect(node3.grantedItems).toEqual(['WP01001', 'AR04001']);
    terminalStore.grantNarrativeItems(node3.grantedItems!);

    expect(terminalStore.inventory.some(i => i.itemId === 'WP01001')).toBe(true);
    expect(terminalStore.inventory.some(i => i.itemId === 'AR04001')).toBe(true);

    // 9. Act 03 Node 3 EventLock evaluation (Must not throw error)
    const lockNode3 = evaluateEventLock(node3.eventLock, terminalStore.getBlackboardContext());
    expect(lockNode3.isLocked).toBe(true);

    // Equip both items
    terminalStore.equipGear('WP01001', 'mainHand');
    terminalStore.equipGear('AR04001', 'torso');

    const unlockedNode3 = evaluateEventLock(node3.eventLock, terminalStore.getBlackboardContext());
    expect(unlockedNode3.isLocked).toBe(false);
  });
});
