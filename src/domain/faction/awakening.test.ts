import { describe, it, expect } from 'vitest';
import {
  initPlayerFactionState,
  resolveAwakeningChoice,
  toggleVoluntaryFactionTag
} from './awakening';

describe('Chapter 2 Awakening & Stir Underground Forum Access (Issue 9)', () => {
  it('should initialize player faction state in default Angaro loyalist state without Stir Token', () => {
    const factionState = initPlayerFactionState('char_123');
    expect(factionState.faction).toBe('angaro_loyalist');
    expect(factionState.stirToken).toBeNull();
    expect(factionState.isStirForumUnlocked).toBe(false);
  });

  it('should grant Angaro bounty reward silver when player chooses Report (通報)', () => {
    const initialState = initPlayerFactionState('char_123');
    const result = resolveAwakeningChoice(initialState, 'report');

    expect(result.factionState.faction).toBe('angaro_loyalist');
    expect(result.bountySilverAwarded).toBe(2000);
    expect(result.factionState.isStirForumUnlocked).toBe(false);
  });

  it('should attach Stir Token and unlock 復國版 underground forum section when player chooses Awaken (甦醒)', () => {
    const initialState = initPlayerFactionState('char_123');
    const result = resolveAwakeningChoice(initialState, 'awaken');

    expect(result.factionState.faction).toBe('stir_awakened');
    expect(result.factionState.stirToken).toBeDefined();
    expect(result.factionState.isStirForumUnlocked).toBe(true);
  });

  it('should allow voluntary faction tag display toggling without enforcing PvP spy hunting', () => {
    let factionState = initPlayerFactionState('char_123');
    factionState = resolveAwakeningChoice(factionState, 'awaken').factionState;

    expect(factionState.voluntaryTagDisplay).toBe(true);

    factionState = toggleVoluntaryFactionTag(factionState);
    expect(factionState.voluntaryTagDisplay).toBe(false);
  });
});
