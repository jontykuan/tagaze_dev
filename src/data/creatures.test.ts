import { describe, it, expect } from 'vitest';
import {
  SEEDED_ALLIES,
  SEEDED_NEUTRALS,
  SEEDED_HOSTILES,
  SEEDED_CREATURES,
  findMasterCreature
} from './creatures';
import { findMasterMonster, SEEDED_MONSTERS } from './monsters';

describe('Creature Master Database & Facades', () => {
  it('seeds allies with correct allegiance and independent AG', () => {
    expect(SEEDED_ALLIES.length).toBeGreaterThan(0);
    for (const ally of SEEDED_ALLIES) {
      expect(ally.allegiance).toBe('ally');
      expect(ally.baseAg).toBeGreaterThan(0);
      expect(ally.speed).toBeGreaterThan(0);
      expect(Array.isArray(ally.skillProfiles)).toBe(true);
    }
  });

  it('seeds neutrals with transition rules and planned skill profiles', () => {
    expect(SEEDED_NEUTRALS.length).toBeGreaterThan(0);
    const hare = SEEDED_NEUTRALS.find(n => n.name === '野兔');
    expect(hare).toBeDefined();
    expect(hare?.allegiance).toBe('neutral');
    expect(hare?.transitionRules?.onAttacked).toBe('flee');

    const ram = SEEDED_NEUTRALS.find(n => n.name === '岩羊');
    expect(ram).toBeDefined();
    expect(ram?.transitionRules?.onAttacked).toBe('become_hostile');
  });

  it('integrates hostiles seamlessly with monsters data', () => {
    expect(SEEDED_HOSTILES.length).toBeGreaterThan(0);
    expect(SEEDED_HOSTILES.length).toBe(SEEDED_MONSTERS.length);

    const monster = findMasterMonster('token_raging_hare_1');
    expect(monster).toBeDefined();
    expect(monster?.name).toBe('狂暴野兔');

    const creature = findMasterCreature('token_raging_hare_1');
    expect(creature).toBeDefined();
    expect(creature?.allegiance).toBe('enemy');
    expect(creature?.canonicalId).toBe(monster?.canonicalId);
  });

  it('aggregates all allegiances in SEEDED_CREATURES', () => {
    const total = SEEDED_ALLIES.length + SEEDED_NEUTRALS.length + SEEDED_HOSTILES.length;
    expect(SEEDED_CREATURES.length).toBe(total);
  });
});
