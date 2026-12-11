import { describe, it, expect } from 'vitest';
import { serializeCharacterCard, assemblePartyApplication, freezeCombatSnapshot } from './characterCardSnapshot';

describe('Slice 23: Character Business Card & Combat Snapshot', () => {
  it('serializes read-only business card with custom title and bio', () => {
    const char = { id: 'c1', hashId: '8k2m9p', playerName: '艾爾文', level: 5 };
    const card = serializeCharacterCard(char, '破風者', '聖都先鋒守護者');

    expect(card.hashId).toBe('8k2m9p');
    expect(card.name).toBe('艾爾文');
    expect(card.level).toBe(5);
    expect(card.title).toBe('破風者');
    expect(card.bio).toBe('聖都先鋒守護者');
  });

  it('assembles party application with card and target position', () => {
    const char = { id: 'c1', hashId: '8k2m9p', playerName: '艾爾文', level: 5 };
    const card = serializeCharacterCard(char);
    const app = assemblePartyApplication(card, 'vanguard');

    expect(app.card.name).toBe('艾爾文');
    expect(app.targetPosition).toBe('vanguard');
    expect(typeof app.appliedAt).toBe('number');
  });

  it('freezes combat snapshot into immutable clone', () => {
    const char = {
      combatStats: { maxHp: 120, atk: 25 },
      equippedItems: ['sword_01'],
      equippedSkills: ['SK10102']
    };
    const snap = freezeCombatSnapshot(char);

    expect(snap.stats.maxHp).toBe(120);
    expect(snap.equippedSkills).toContain('SK10102');

    // Mutate source
    char.combatStats.maxHp = 999;
    char.equippedSkills.push('skill_hack');

    expect(snap.stats.maxHp).toBe(120);
    expect(snap.equippedSkills.length).toBe(1);
  });
});
