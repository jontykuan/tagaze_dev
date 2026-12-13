import { describe, it, expect } from 'vitest';
import { SEEDED_INCIDENTS } from '../../src/data/incidents';

const LEGACY_REGION_STRINGS = [
  'TW01001',
  'TW01002',
  'TW01003',
  'TW01004',
  'TW01005',
  'region_plains',
  'region_forest',
  'region_desert',
  'region_sewers',
  'region_outskirts'
] as const;

const PURE_MAP_IDS = [
  'ankala_plains',
  'ankala_sewers',
  'mist_forest',
  'timeyara_desert',
  'sios_oasis'
] as const;

const UNTRIGGERABLE_MINE_IDS = new Set(['IN00026', 'IN00028']);
const OASIS_SPLIT_IDS = ['IN00006', 'IN00007', 'IN00016', 'IN00020'] as const;

describe('09a: Incident Data Integrity (Pure Map IDs Migration)', () => {
  it('contains zero legacy region strings in SEEDED_INCIDENTS applicableRegions', () => {
    const legacySet = new Set<string>(LEGACY_REGION_STRINGS);
    const matches: Array<{ id: string; region: string }> = [];

    for (const incident of SEEDED_INCIDENTS) {
      for (const region of incident.applicableRegions) {
        if (legacySet.has(region)) {
          matches.push({ id: incident.id, region });
        }
      }
    }

    expect(matches).toEqual([]);
  });

  it('retains region_mines only on untriggerable mine incidents IN00026 and IN00028', () => {
    const mineRegionHolders = SEEDED_INCIDENTS
      .filter((inc) => inc.applicableRegions.includes('region_mines'))
      .map((inc) => inc.id);

    expect(mineRegionHolders.sort()).toEqual(['IN00026', 'IN00028']);
  });

  it('uses only pure map IDs on all triggerable SEEDED_INCIDENTS', () => {
    const allowedMapSet = new Set<string>(PURE_MAP_IDS);

    for (const incident of SEEDED_INCIDENTS) {
      expect(incident.applicableRegions.length).toBeGreaterThan(0);
      if (UNTRIGGERABLE_MINE_IDS.has(incident.id)) {
        continue;
      }
      for (const region of incident.applicableRegions) {
        expect(allowedMapSet.has(region)).toBe(true);
      }
    }
  });

  it('applies oasis split: IN00005 stays desert-only while IN00006/07/16/20 include sios_oasis', () => {
    const in00005 = SEEDED_INCIDENTS.find((inc) => inc.id === 'IN00005');
    expect(in00005).toBeDefined();
    expect(in00005?.applicableRegions).toEqual(['timeyara_desert']);

    for (const id of OASIS_SPLIT_IDS) {
      const incident = SEEDED_INCIDENTS.find((inc) => inc.id === id);
      expect(incident).toBeDefined();
      expect(incident?.applicableRegions).toEqual(['timeyara_desert', 'sios_oasis']);
    }
  });
});
