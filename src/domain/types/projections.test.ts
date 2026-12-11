import { describe, it, expect } from 'vitest';
import { toCombatantSnapshot, CombatantSnapshot } from './projections';

describe('Slice 02: Domain Entity Projections (Specifier)', () => {
  it('extracts minimal combatant snapshot and strictly excludes wallet, signatures, and titles', () => {
    const wideCharacter = {
      id: 'CH00001',
      name: 'VanguardHero',
      silver: 50000,
      escrowSilver: 10000,
      bbsSignature: 'King of the Arena',
      customTitle: 'The Invincible',
      level: 15,
      hp: 220,
      maxHp: 220,
      sp: 80,
      maxSp: 80,
      attributes: { STR: 18, VIT: 16, AGI: 12 },
      equippedSkills: ['SK10102', 'SK10302'],
      trackedQuestCode: 'Q10001',
      unlockedUnderground: true
    };

    const snapshot: CombatantSnapshot = toCombatantSnapshot(wideCharacter);

    expect(snapshot).toEqual({
      id: 'CH00001',
      name: 'VanguardHero',
      level: 15,
      hp: 220,
      maxHp: 220,
      sp: 80,
      maxSp: 80,
      attributes: { STR: 18, VIT: 16, AGI: 12 },
      equippedSkills: ['SK10102', 'SK10302']
    });

    // Verify wide fields are strictly undefined
    expect((snapshot as any).silver).toBeUndefined();
    expect((snapshot as any).escrowSilver).toBeUndefined();
    expect((snapshot as any).bbsSignature).toBeUndefined();
    expect((snapshot as any).customTitle).toBeUndefined();
    expect((snapshot as any).trackedQuestCode).toBeUndefined();
    expect((snapshot as any).unlockedUnderground).toBeUndefined();
  });

  it('falls back to safe defaults when optional fields are missing', () => {
    const minimal = { id: 'CH00002' };
    const snapshot = toCombatantSnapshot(minimal);

    expect(snapshot.id).toBe('CH00002');
    expect(snapshot.level).toBe(1);
    expect(snapshot.hp).toBe(100);
    expect(snapshot.maxHp).toBe(100);
    expect(snapshot.sp).toBe(50);
    expect(snapshot.maxSp).toBe(50);
    expect(snapshot.equippedSkills).toEqual([]);
  });
});
