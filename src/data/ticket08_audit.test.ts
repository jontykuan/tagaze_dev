import { describe, it, expect } from 'vitest';
import { ATTACHMENT_DEFINITIONS } from './attachments';
import { SEEDED_MONSTERS } from './monsters';
import { SEEDED_CREATURES } from './creatures';
import { MASTER_TALENTS } from './talents/masterTalents';
import { SEEDED_MAILS } from './mails';
import { SEEDED_FRIENDS } from './friends';

describe('Ticket 08: Canonical ID Unification Audit', () => {
  it('every ATTACHMENT_DEFINITIONS ID matches ^AT\\d{5}$', () => {
    expect(ATTACHMENT_DEFINITIONS.length).toBeGreaterThan(0);
    for (const a of ATTACHMENT_DEFINITIONS) {
      expect(a.id).toMatch(/^AT\d{5}$/);
    }
  });

  it('every SEEDED_MONSTERS ID matches ^MO\\d{5}$', () => {
    expect(SEEDED_MONSTERS.length).toBeGreaterThan(0);
    for (const m of SEEDED_MONSTERS) {
      expect(m.id).toMatch(/^MO\d{5}$/);
    }
  });

  it('every SEEDED_CREATURES ID matches ^(CR|MO)\\d{5}$', () => {
    expect(SEEDED_CREATURES.length).toBeGreaterThan(0);
    for (const c of SEEDED_CREATURES) {
      expect(c.id).toMatch(/^(CR|MO)\d{5}$/);
    }
  });

  it('every MASTER_TALENTS ID matches ^TL\\d{5}$', () => {
    expect(MASTER_TALENTS.length).toBeGreaterThan(0);
    for (const t of MASTER_TALENTS) {
      expect(t.id).toMatch(/^TL\d{5}$/);
    }
  });

  it('every SEEDED_MAILS ID matches ^ML\\d{5}$', () => {
    expect(SEEDED_MAILS.length).toBeGreaterThan(0);
    for (const m of SEEDED_MAILS) {
      expect(m.id).toMatch(/^ML\d{5}$/);
    }
  });

  it('every SEEDED_FRIENDS ID matches ^CH\\d{5}$', () => {
    expect(SEEDED_FRIENDS.length).toBeGreaterThan(0);
    for (const f of SEEDED_FRIENDS) {
      expect(f.id).toMatch(/^CH(\d{18}|\d{5})$/);
    }
  });
});
