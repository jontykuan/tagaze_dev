import { describe, it, expect } from 'vitest';
import {
  filterApplicableIncidents,
  evaluateIncidentTrigger
} from '../../src/domain/event/incidentEngine';
import type {
  MasterIncident,
  IncidentEvaluationContext
} from '../../src/domain/event/types';

function makeIncident(
  id: string,
  applicableRegions: string[],
  applicableCommissionTypes: string[]
): MasterIncident {
  return {
    id,
    title: `[${id}]`,
    archetype: 'monster',
    description: 'Test incident description.',
    applicableRegions,
    applicableCommissionTypes,
    choices: [
      {
        id: `${id}_c1`,
        title: '[Choice 1]',
        description: 'Choice 1',
        stance: 'AGGRESSIVE',
        replacementPhases: []
      },
      {
        id: `${id}_c2`,
        title: '[Choice 2]',
        description: 'Choice 2',
        stance: 'CAUTIOUS',
        replacementPhases: []
      }
    ]
  };
}

function makeContext(
  overrides: Partial<IncidentEvaluationContext> = {}
): IncidentEvaluationContext {
  return {
    regionId: 'ankala_sewers',
    commissionType: '',
    currentTick: 1,
    totalTicks: 3,
    currentMarks: {},
    activeAttachments: {},
    currentGoalProgress: {
      demandKey: 'MT21001',
      currentCount: 0,
      targetCount: 4
    },
    hasIncidentTriggered: false,
    passiveModifiers: { incidentChanceDelta: 0 },
    partyLevelAvg: 5,
    commissionRecommendedLevel: 5,
    ...overrides
  };
}

describe('Incident Filter Intersection & allowRandomIncidents', () => {
  const sewerSubjugation = makeIncident(
    'inc_sewer_subjugation',
    ['ankala_sewers'],
    ['subjugation']
  );
  const sewerExploration = makeIncident(
    'inc_sewer_exploration',
    ['ankala_sewers'],
    ['exploration']
  );
  const sewerTransport = makeIncident(
    'inc_sewer_transport',
    ['ankala_sewers'],
    ['transport']
  );

  it('returns [] when allowRandomIncidents is false in filterApplicableIncidents', () => {
    const result = filterApplicableIncidents(
      [sewerExploration, sewerSubjugation],
      'ankala_sewers',
      ['exploration'],
      false
    );
    expect(result).toEqual([]);
  });

  it('returns no trigger when allowRandomIncidents is false in evaluateIncidentTrigger', () => {
    const context = makeContext({
      regionId: 'ankala_sewers',
      commissionType: 'exploration',
      commissionTypes: ['exploration'],
      allowRandomIncidents: false
    });
    const result = evaluateIncidentTrigger(context, [sewerExploration], 0);
    expect(result.shouldTrigger).toBe(false);
    expect(result.selectedIncident).toBeNull();
    expect(result.triggerRate).toBe(0);
  });

  it('includes incident when commissionTypes array intersects applicableCommissionTypes beyond first element', () => {
    const result = filterApplicableIncidents(
      [sewerSubjugation, sewerTransport],
      'ankala_sewers',
      ['gathering', 'subjugation'],
      true
    );
    expect(result).toEqual([sewerSubjugation]);
  });

  it('evaluates trigger using commissionTypes array intersection in evaluateIncidentTrigger', () => {
    const context = makeContext({
      regionId: 'ankala_sewers',
      commissionType: '',
      commissionTypes: ['gathering', 'subjugation'],
      allowRandomIncidents: true
    });
    const result = evaluateIncidentTrigger(context, [sewerSubjugation], 0);
    expect(result.shouldTrigger).toBe(true);
    expect(result.selectedIncident?.id).toBe('inc_sewer_subjugation');
  });

  it('excludes incident when commissionTypes and applicableCommissionTypes do not intersect', () => {
    const result = filterApplicableIncidents(
      [sewerTransport],
      'ankala_sewers',
      ['gathering'],
      true
    );
    expect(result).toEqual([]);
  });

  it('preserves backward compatibility with single string commissionType', () => {
    const result = filterApplicableIncidents(
      [sewerSubjugation, sewerTransport],
      'ankala_sewers',
      'subjugation'
    );
    expect(result).toEqual([sewerSubjugation]);
  });
});
