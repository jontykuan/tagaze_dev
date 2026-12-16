import { describe, it, expect } from 'vitest';
import {
  createCharacter,
  createUninitializedCharacter,
  calculateEffectiveAttributes,
  calculateAttributeUpgradeCost,
  upgradeAttribute,
  calculateDerivedStats,
  getMaxSkillSlots,
  RACE_PROFILES,
  BACKGROUND_PROFILES
} from './character';
import type { RaceType, BackgroundType, Attributes } from './types';

describe('Character Creation & Attribute Investment Leveling (v2)', () => {
  it('should initialize a Character with correct race baseline stats summing strictly to 50', () => {
    (Object.keys(RACE_PROFILES) as RaceType[]).forEach(race => {
      const char = createCharacter('Hero', race, 'noble');
      const sum = Object.values(char.attributes).reduce((a, b) => a + b, 0);
      expect(sum).toBe(50);
    });
  });

  it('should create an uninitialized character with name "未知" and all base attributes set to 5', () => {
    const uninit = createUninitializedCharacter();
    expect(uninit.name).toBe('未知');
    expect(uninit.race).toBeNull();
    expect(uninit.attributes).toEqual({ STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 });
  });

  it('should apply racial threshold bonuses when character reaches level thresholds', () => {
    const human = createCharacter('Alex', 'human', 'commoner');
    human.level = 10;
    const effectiveLv10 = calculateEffectiveAttributes(human);
    expect(effectiveLv10.STR).toBe(RACE_PROFILES.human.baseAttributes.STR + 1);

    human.level = 20;
    const effectiveLv20 = calculateEffectiveAttributes(human);
    expect(effectiveLv20.SPR).toBe(RACE_PROFILES.human.baseAttributes.SPR + 1 + 3);
  });

  it('should calculate exponential EXP cost with attribute tension penalties', () => {
    const attrs: Attributes = { STR: 20, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 7 };
    // Upgrading DEX when STR is much higher incurs tension penalty
    const normalCost = calculateAttributeUpgradeCost(7, 'DEX');
    const tensionCost = calculateAttributeUpgradeCost(7, 'DEX', attrs);

    expect(tensionCost).toBeGreaterThan(normalCost);
  });

  it('should increase character level by 1 for every attribute point upgraded', () => {
    let char = createCharacter('Adventurer', 'beast_kin', 'ronin');
    char.exp = 5000;

    const initialLevel = char.level;
    const initialStr = char.attributes.STR;

    const updatedChar = upgradeAttribute(char, 'STR');

    expect(updatedChar.attributes.STR).toBe(initialStr + 1);
    expect(updatedChar.level).toBe(initialLevel + 1);
    expect(updatedChar.exp).toBeLessThan(5000);
  });

  it('should prevent attribute upgrade if player has insufficient EXP', () => {
    const char = createCharacter('PoorHero', 'halfling', 'commoner');
    char.exp = 0;

    expect(() => upgradeAttribute(char, 'DEX')).toThrowError(/Insufficient EXP/);
  });

  it('should correctly derive 14 stats including actionGauge and damage ranges', () => {
    const halfElf = createCharacter('Elvia', 'half_elf', 'noble');
    const derived = calculateDerivedStats(halfElf);

    expect(derived.maxHp).toBeGreaterThan(0);
    expect(derived.maxMp).toBeGreaterThan(0);
    expect(derived.meleeAtk.max).toBeGreaterThan(0);
    expect(derived.rangedAtk.max).toBeGreaterThan(0);
    expect(derived.magicAtk.max).toBeGreaterThan(0);
    expect(derived.actionGauge).toBeGreaterThan(0);
    expect(derived.castSpeedBonus).toBeGreaterThan(0);
    expect(derived.perfectEvasion).toBeGreaterThan(0);
  });

  it('should maintain base 4 skill slots across all levels and allow bonus slots from liberated talents', () => {
    expect(getMaxSkillSlots(1)).toBe(4);
    expect(getMaxSkillSlots(10)).toBe(4);
    expect(getMaxSkillSlots(50)).toBe(4);
    expect(getMaxSkillSlots(1, 2)).toBe(6);
    expect(getMaxSkillSlots(50, 1)).toBe(5);
  });

  it('should ensure min <= max for meleeAtk, rangedAtk, and magicAtk across all 6 races', () => {
    const races = ['human', 'highlander', 'half_elf', 'halfling', 'swamp_kin', 'beast_kin'] as const;
    for (const race of races) {
      const char = createCharacter(`Test_${race}`, race, 'commoner');
      const derived = calculateDerivedStats(char);
      expect(derived.meleeAtk.min).toBeLessThanOrEqual(derived.meleeAtk.max);
      expect(derived.rangedAtk.min).toBeLessThanOrEqual(derived.rangedAtk.max);
      expect(derived.magicAtk.min).toBeLessThanOrEqual(derived.magicAtk.max);
    }
  });
});
