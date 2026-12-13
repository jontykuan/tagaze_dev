import { describe, it, expect } from 'vitest';
import { CANONICAL_INCIDENTS, SEEDED_INCIDENTS } from '../../src/data/incidents';
import { calculateIncidentWeight } from '../../src/domain/event/incidentEngine';
import type { IncidentArchetype, IncidentEvaluationContext, MasterIncident } from '../../src/domain/event/types';

const PURGED_INCIDENT_IDS = [
  'IN00003',
  'IN00008',
  'IN00010',
  'IN00012',
  'IN00015',
  'IN00018',
  'IN00019',
  'IN00022',
  'IN00024',
  'IN00027',
  'IN00030',
  'inc_wounded_scout',
  'inc_toxic_bog'
] as const;

describe('07: Purge RESCUE & HAZARD Incidents and Mark Mine Untriggerables', () => {
  it('allows only AMBUSH and DISCOVERY archetypes across all SEEDED_INCIDENTS', () => {
    const allowed: readonly IncidentArchetype[] = ['AMBUSH', 'DISCOVERY'];
    const invalid = SEEDED_INCIDENTS.filter(inc => !allowed.includes(inc.archetype));
    expect(invalid).toEqual([]);
  });

  it('hard-deletes all purged RESCUE and HAZARD incidents from SEEDED_INCIDENTS', () => {
    const seededIds = new Set(SEEDED_INCIDENTS.map(inc => inc.id));
    const remainingPurged = PURGED_INCIDENT_IDS.filter(id => seededIds.has(id));
    expect(remainingPurged).toEqual([]);
  });

  it('retains surviving legacy prototypes with aligned archetypes', () => {
    const extraVein = SEEDED_INCIDENTS.find(inc => inc.id === 'inc_extra_vein');
    const beastPack = SEEDED_INCIDENTS.find(inc => inc.id === 'inc_beast_pack');

    expect(extraVein).toBeDefined();
    expect(extraVein?.archetype).toBe('DISCOVERY');

    expect(beastPack).toBeDefined();
    expect(beastPack?.archetype).toBe('AMBUSH');
  });

  it('retains mine incidents IN00026 and IN00028 in CANONICAL_INCIDENTS with non-empty untriggerableReason', () => {
    for (const mineId of ['IN00026', 'IN00028'] as const) {
      const mineIncident = CANONICAL_INCIDENTS.find(inc => inc.id === mineId || inc.canonicalId === mineId);
      expect(mineIncident).toBeDefined();
      expect(typeof mineIncident?.untriggerableReason).toBe('string');
      expect(mineIncident!.untriggerableReason!.trim().length).toBeGreaterThan(0);
    }
  });

  it('applies greed weight bonus to AMBUSH archetype and not DISCOVERY', () => {
    const baseIncident = (archetype: IncidentArchetype): MasterIncident => ({
      id: `test_${archetype}`,
      title: `[${archetype}]`,
      archetype,
      description: 'test',
      applicableRegions: ['region_outskirts'],
      applicableCommissionTypes: ['gathering'],
      choices: [
        { id: 'c1', title: '[A]', description: 'a', stance: 'AGGRESSIVE', replacementPhases: [] },
        { id: 'c2', title: '[B]', description: 'b', stance: 'CAUTIOUS', replacementPhases: [] }
      ]
    });

    const context: IncidentEvaluationContext = {
      regionId: 'region_outskirts',
      commissionType: 'gathering',
      currentTick: 1,
      totalTicks: 3,
      currentMarks: { greed: 4 },
      activeAttachments: {},
      currentGoalProgress: { demandKey: 'MT21001', currentCount: 0, targetCount: 5 },
      hasIncidentTriggered: false,
      passiveModifiers: { incidentChanceDelta: 0 },
      partyLevelAvg: 1,
      commissionRecommendedLevel: 1
    };

    expect(calculateIncidentWeight(baseIncident('AMBUSH'), context)).toBe(2.0);
    expect(calculateIncidentWeight(baseIncident('DISCOVERY'), context)).toBe(1.0);
  });
});
