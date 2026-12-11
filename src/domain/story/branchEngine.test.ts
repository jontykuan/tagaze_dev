import { describe, it, expect } from 'vitest';
import { StoryBranchEngine } from './branchEngine';
import { createCharacter } from '../character/character';

describe('StoryBranchEngine Narrative & Branch Closure Tests', () => {
  it('should unlock quests for Act 2 and irreversibly expire them if Act 3 is entered without completing', () => {
    const char = createCharacter('冒險者雷恩', 'human', 'noble');
    let state = StoryBranchEngine.initializeCharacterState(char);

    // Enter Act 2
    state = StoryBranchEngine.advanceAct(state, 2);
    expect(state.questStatuses['sq_smuggler_deal']).toBe('available');
    expect(state.questStatuses['sq_paladin_patrol']).toBe('available');

    // Skip directly to Act 3 without doing side quests
    state = StoryBranchEngine.advanceAct(state, 3);
    expect(state.questStatuses['sq_smuggler_deal']).toBe('expired');
    expect(state.questStatuses['sq_paladin_patrol']).toBe('expired');
  });

  it('should grant passive skill reward and expire mutually exclusive quest upon completion', () => {
    const char = createCharacter('游擊索爾', 'halfling', 'ronin');
    let state = StoryBranchEngine.initializeCharacterState(char);
    state = StoryBranchEngine.advanceAct(state, 2);

    // Complete Smuggler Deal
    state = StoryBranchEngine.completeSideQuest(state, 'sq_smuggler_deal');
    expect(state.questStatuses['sq_smuggler_deal']).toBe('completed');
    expect(state.questStatuses['sq_paladin_patrol']).toBe('expired');
    expect(state.unlockedPassiveSkills).toContain('ps_shadow_step');
  });

  it('should grant Stir Token when responding to Stir in Chapter 2 Awakening', () => {
    const char = createCharacter('間諜阿爾', 'swamp_kin', 'commoner');
    let state = StoryBranchEngine.initializeCharacterState(char);
    state = StoryBranchEngine.advanceAct(state, 2);

    state = StoryBranchEngine.resolveAwakeningChoice(state, 'respond_stir');
    expect(state.factionAlignment).toBe('stir_resistance');
    expect(state.stirToken).toBeDefined();
    expect(state.stirToken).toContain(char.id);
  });

  it('should filter regional locations according to character current Act', () => {
    const char = createCharacter('探索者', 'human', 'commoner');
    let state = StoryBranchEngine.initializeCharacterState(char);

    // Act 0: only tavern
    let locs = StoryBranchEngine.getAvailableLocations(state);
    expect(locs.map((l) => l.id)).toEqual(['angaro_tavern']);

    // Act 2: east market and dark alley unlocked
    state = StoryBranchEngine.advanceAct(state, 2);
    locs = StoryBranchEngine.getAvailableLocations(state);
    expect(locs.some((l) => l.id === 'angaro_dark_alley')).toBe(true);
    expect(locs.some((l) => l.id === 'frost_mountain_camp')).toBe(false);
  });
});
