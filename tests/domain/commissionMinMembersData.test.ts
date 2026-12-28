import { describe, it, expect } from 'vitest';
import { SEEDED_COMMISSIONS, type MasterCommission } from '../../src/data/commissions';

describe('12a: MasterCommission minMembers data', () => {
  it('contains seeded commissions and every entry defines valid numeric minMembers <= recommendedMembers', () => {
    expect(SEEDED_COMMISSIONS.length).toBeGreaterThanOrEqual(46);

    for (const commission of SEEDED_COMMISSIONS) {
      const rec = commission.recommendedMembers ?? 2;
      expect(typeof commission.minMembers).toBe('number');
      expect(commission.minMembers).toBeGreaterThanOrEqual(1);
      expect(commission.minMembers).toBeLessThanOrEqual(rec);
    }
  });

  it('matches canonical minMembers values for representative commissions including CM40304, CM40201, CM40205, and CM40208', () => {
    const byId = new Map<string, MasterCommission>(
      SEEDED_COMMISSIONS.map(entry => [entry.id, entry])
    );

    expect(byId.get('CM40304')?.minMembers).toBe(1);
    expect(byId.get('CM40201')?.minMembers).toBe(2);
    expect(byId.get('CM40205')?.minMembers).toBe(3);
    expect(byId.get('CM40208')?.minMembers).toBe(4);
  });
});
