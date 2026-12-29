import { describe, it, expect } from 'vitest';
import { SEEDED_COMMISSIONS } from '../../src/data/commissions';
import { SEEDED_INCIDENTS } from '../../src/data/incidents';
import { filterApplicableIncidents } from '../../src/domain/event/incidentEngine';
import type { CommissionType, MasterIncident } from '../../src/domain/event/types';

const EXPECTED_COMMISSION_SPECS: Record<
  string,
  { types: CommissionType[]; allowRandomIncidents: boolean }
> = {
  // A/B/C story/prologue (13 entries, false)
  CM40001: { types: ['rescue'], allowRandomIncidents: false },
  CM40002: { types: ['subjugation'], allowRandomIncidents: false },
  CM40003: { types: ['gathering'], allowRandomIncidents: false },
  CM40004: { types: ['subjugation'], allowRandomIncidents: false },
  CM40006: { types: ['exploration'], allowRandomIncidents: false },
  CM40007: { types: ['exploration'], allowRandomIncidents: false },
  CM40101: { types: ['rescue'], allowRandomIncidents: false },
  CM40102: { types: ['subjugation'], allowRandomIncidents: false },
  CM40301: { types: ['transport'], allowRandomIncidents: false },
  CM40302: { types: ['transport'], allowRandomIncidents: false },
  CM40303: { types: ['subjugation'], allowRandomIncidents: false },
  CM40304: { types: ['subjugation'], allowRandomIncidents: false },
  CM40305: { types: ['transport'], allowRandomIncidents: false },

  // D-class zero-candidate (5 entries, false)
  CM40204: { types: ['subjugation'], allowRandomIncidents: false },
  CM40215: { types: ['transport'], allowRandomIncidents: false },
  CM40216: { types: ['transport'], allowRandomIncidents: false },
  CM40401: { types: ['subjugation'], allowRandomIncidents: false },
  CM40404: { types: ['subjugation'], allowRandomIncidents: false },

  // D-class active (28 entries, true)
  CM40201: { types: ['gathering'], allowRandomIncidents: true },
  CM40202: { types: ['gathering'], allowRandomIncidents: true },
  CM40203: { types: ['gathering'], allowRandomIncidents: true },
  CM40205: { types: ['subjugation'], allowRandomIncidents: true },
  CM40206: { types: ['subjugation'], allowRandomIncidents: true },
  CM40207: { types: ['transport'], allowRandomIncidents: true },
  CM40208: { types: ['transport'], allowRandomIncidents: true },
  CM40209: { types: ['gathering'], allowRandomIncidents: true },
  CM40210: { types: ['gathering'], allowRandomIncidents: true },
  CM40211: { types: ['gathering'], allowRandomIncidents: true },
  CM40212: { types: ['subjugation'], allowRandomIncidents: true },
  CM40213: { types: ['subjugation'], allowRandomIncidents: true },
  CM40214: { types: ['subjugation'], allowRandomIncidents: true },
  CM40217: { types: ['gathering'], allowRandomIncidents: true },
  CM40218: { types: ['gathering'], allowRandomIncidents: true },
  CM40219: { types: ['gathering'], allowRandomIncidents: true },
  CM40220: { types: ['subjugation'], allowRandomIncidents: true },
  CM40221: { types: ['subjugation'], allowRandomIncidents: true },
  CM40222: { types: ['subjugation'], allowRandomIncidents: true },
  CM40223: { types: ['transport'], allowRandomIncidents: true },
  CM40224: { types: ['transport'], allowRandomIncidents: true },
  CM40402: { types: ['gathering'], allowRandomIncidents: true },
  CM40403: { types: ['transport'], allowRandomIncidents: true },
  CM40405: { types: ['gathering'], allowRandomIncidents: true },
  CM40406: { types: ['transport'], allowRandomIncidents: true },
  CM40407: { types: ['subjugation'], allowRandomIncidents: true },
  CM40408: { types: ['gathering'], allowRandomIncidents: true },
  CM40409: { types: ['exploration'], allowRandomIncidents: true },
  CM40501: { types: ['subjugation', 'exploration'], allowRandomIncidents: true },
  CM40502: { types: ['exploration', 'subjugation'], allowRandomIncidents: true },
  CM40503: { types: ['subjugation', 'rescue'], allowRandomIncidents: true },
  CM40504: { types: ['subjugation', 'transport'], allowRandomIncidents: true },
  CM40601: { types: ['subjugation'], allowRandomIncidents: true },
  CM40602: { types: ['subjugation', 'exploration'], allowRandomIncidents: true },
  CM40505: { types: ['subjugation'], allowRandomIncidents: true },
  CM40603: { types: ['transport', 'subjugation'], allowRandomIncidents: true },
  CM40701: { types: ['subjugation'], allowRandomIncidents: true },
  CM40702: { types: ['subjugation', 'rescue'], allowRandomIncidents: true },
  CM40703: { types: ['subjugation', 'exploration'], allowRandomIncidents: true }
};

function getCommissionById(id: string) {
  const found = SEEDED_COMMISSIONS.find(c => c.id === id);
  if (!found) throw new Error(`Missing commission: ${id}`);
  return found;
}

describe('SEEDED_COMMISSIONS types and allowRandomIncidents integrity', () => {
  it('has 57 entries with non-empty types and boolean allowRandomIncidents (39 true, 18 false)', () => {
    expect(SEEDED_COMMISSIONS).toHaveLength(57);

    let trueCount = 0;
    let falseCount = 0;

    for (const commission of SEEDED_COMMISSIONS) {
      expect(Array.isArray(commission.types)).toBe(true);
      expect(commission.types!.length).toBeGreaterThan(0);
      expect(typeof commission.allowRandomIncidents).toBe('boolean');

      if (commission.allowRandomIncidents) {
        trueCount += 1;
      } else {
        falseCount += 1;
      }
    }

    expect(trueCount).toBe(39);
    expect(falseCount).toBe(18);
  });

  it('matches the exact 46-commission types and allowRandomIncidents specification', () => {
    const specIds = Object.keys(EXPECTED_COMMISSION_SPECS).sort();
    const actualIds = SEEDED_COMMISSIONS.map(c => c.id).sort();
    expect(actualIds).toEqual(specIds);

    for (const commission of SEEDED_COMMISSIONS) {
      const expected = EXPECTED_COMMISSION_SPECS[commission.id];
      expect(commission.types).toEqual(expected.types);
      expect(commission.allowRandomIncidents).toBe(expected.allowRandomIncidents);
    }
  });

  it('returns 0 incident candidates for disabled commissions CM40001, CM40301, CM40002, CM40204', () => {
    const matchingIncidents: MasterIncident[] = [
      {
        ...SEEDED_INCIDENTS[0],
        id: 'test_match_all',
        applicableRegions: ['ankala_plains', 'howling_canyon', 'ankala_sewers'],
        applicableCommissionTypes: ['rescue', 'transport', 'subjugation']
      }
    ];

    for (const id of ['CM40001', 'CM40301', 'CM40002', 'CM40204']) {
      const commission = getCommissionById(id);
      const seededCandidates = filterApplicableIncidents(
        SEEDED_INCIDENTS,
        commission.regionId ?? '',
        commission.types ?? [],
        commission.allowRandomIncidents
      );
      expect(seededCandidates).toHaveLength(0);

      const syntheticCandidates = filterApplicableIncidents(
        matchingIncidents,
        commission.regionId ?? '',
        commission.types ?? [],
        commission.allowRandomIncidents
      );
      expect(syntheticCandidates).toHaveLength(0);
    }
  });

  it('returns >= 1 incident candidate for active commissions CM40201 and CM40409', () => {
    const post09aIncidents: MasterIncident[] = [
      {
        ...SEEDED_INCIDENTS[0],
        id: 'test_plains_gathering',
        applicableRegions: ['ankala_plains'],
        applicableCommissionTypes: ['gathering']
      },
      {
        ...SEEDED_INCIDENTS[0],
        id: 'test_sewers_exploration',
        applicableRegions: ['ankala_sewers'],
        applicableCommissionTypes: ['exploration']
      }
    ];

    for (const id of ['CM40201', 'CM40409']) {
      const commission = getCommissionById(id);
      const candidates = filterApplicableIncidents(
        post09aIncidents,
        commission.regionId ?? '',
        commission.types ?? [],
        commission.allowRandomIncidents
      );
      expect(candidates.length).toBeGreaterThanOrEqual(1);
    }
  });
});
