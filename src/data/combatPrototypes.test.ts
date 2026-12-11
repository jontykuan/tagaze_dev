import { describe, it, expect } from 'vitest';
import { SEEDED_COMBAT_PROTOTYPES, findCombatNpcPrototype } from './combatPrototypes';

describe('Combat NPC Prototypes Master Data (Ticket 01)', () => {
  it('every prototype conforms to the 2+4+1 ID standard (CH + 4-digit base + 1-digit variant)', () => {
    expect(SEEDED_COMBAT_PROTOTYPES.length).toBeGreaterThanOrEqual(7);

    for (const p of SEEDED_COMBAT_PROTOTYPES) {
      expect(p.id).toMatch(/^CH\d{5}$/);
      expect(typeof p.baseCharId === 'number' || typeof p.baseCharId === 'string').toBe(true);
      expect(p.variantIndex).toBeGreaterThanOrEqual(0);
      expect(p.variantIndex).toBeLessThanOrEqual(9);
      expect(p.hp).toBeGreaterThan(0);
      expect(p.maxHp).toBe(p.hp);
      expect(p.mp).toBeGreaterThanOrEqual(0);
      expect(p.attributes.STR).toBeGreaterThan(0);
      expect(p.equippedSkills.length).toBeGreaterThan(0);
    }
  });

  it('correctly resolves Hiruru and Foca by legacy and canonical keys', () => {
    const hiruruLegacy = findCombatNpcPrototype('NP05001');
    const hiruruCanonical = findCombatNpcPrototype('CH50011');
    const hiruruNumeric = findCombatNpcPrototype(5001);

    expect(hiruruLegacy).toBeDefined();
    expect(hiruruCanonical).toBeDefined();
    expect(hiruruNumeric).toBeDefined();
    expect(hiruruLegacy?.id).toBe('CH50011');
    expect(hiruruLegacy?.name).toBe('希魯魯');
    expect(hiruruLegacy?.position).toBe('support');

    const foca = findCombatNpcPrototype('foca');
    expect(foca).toBeDefined();
    expect(foca?.id).toBe('CH50051');
    expect(foca?.position).toBe('vanguard');
  });

  it('correctly resolves 5 companion veteran combat prototypes', () => {
    const bobo = findCombatNpcPrototype('CH10010');
    const andam = findCombatNpcPrototype('CH10020');
    const pafuladi = findCombatNpcPrototype('CH10030');
    const adela = findCombatNpcPrototype('CH10040');
    const gailer = findCombatNpcPrototype('CH10050');

    expect(bobo?.name).toBe('波波米勒');
    expect(andam?.name).toBe('安達姆');
    expect(pafuladi?.name).toBe('帕孚拉底');
    expect(adela?.name).toBe('亞德菈');
    expect(gailer?.name).toBe('蓋勒烏札');
  });
});
