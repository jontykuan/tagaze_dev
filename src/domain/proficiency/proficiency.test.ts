import { describe, it, expect } from 'vitest';
import { ProficiencyEngine } from './proficiencyEngine';
import { createCharacter } from '../character/character';

describe('ProficiencyEngine Pandora-style Skill Usage Tests', () => {
  it('should not gain proficiency if execution was not successful', () => {
    const char = createCharacter('戰士阿爾', 'human', 'commoner');
    const record = ProficiencyEngine.createRecord('sk_slash', '強力斬擊');

    const result = ProficiencyEngine.recordUsage(char, record, false);
    expect(result.gainedProficiency).toBe(0);
    expect(record.currentProficiency).toBe(0);
    expect(record.totalUses).toBe(0);
  });

  it('should gain proficiency on successful execution with racial bonus for pureblood human', () => {
    const humanChar = createCharacter('人類雷恩', 'human', 'noble');
    const record = ProficiencyEngine.createRecord('sk_slash', '強力斬擊');

    const result = ProficiencyEngine.recordUsage(humanChar, record, true);
    expect(result.gainedProficiency).toBe(1.01);
    expect(record.currentProficiency).toBe(1.01);
    expect(record.totalUses).toBe(1);
  });

  it('should rank up and unlock mastery perk when threshold is reached', () => {
    const char = createCharacter('法師賽菲', 'half_elf', 'noble');
    const record = ProficiencyEngine.createRecord('sk_fireball', '爆炎術');
    record.currentProficiency = 99.5;

    const result = ProficiencyEngine.recordUsage(char, record, true, 'attack');
    expect(result.didRankUp).toBe(true);
    expect(result.newRank).toBe(2);
    expect(record.rank).toBe(2);
  });

  it('should apply 1.2x presence observation multiplier when isObserved is true', () => {
    const humanChar = createCharacter('人類雷恩', 'human', 'noble');
    const record = ProficiencyEngine.createRecord('sk_slash', '強力斬擊');

    // Base gain (1.0 * 1.2 * 1.01 = 1.21)
    const result = ProficiencyEngine.recordUsage(humanChar, record, true, 'attack', true);
    expect(result.gainedProficiency).toBe(1.21);
    expect(record.currentProficiency).toBe(1.21);
  });
});
