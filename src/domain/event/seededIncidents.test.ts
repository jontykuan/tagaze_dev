import { describe, it, expect } from 'vitest';
import { GameDataRepository } from '../../server/db/repository';
import {
  evaluateIncidentTrigger,
  createIncidentVotingEvent,
  resolveIncidentChoice,
  applyIncidentBranch
} from './incidentEngine';
import { IncidentEvaluationContext } from './types';

describe('Seeded Incidents & Repository Integration Test', () => {
  const repo = new GameDataRepository();

  it('should seed only AMBUSH and DISCOVERY incident archetypes in the repository', async () => {
    const incidents = await repo.getAllIncidents();
    expect(incidents.length).toBeGreaterThanOrEqual(2);

    const archetypes = new Set(incidents.map(i => i.archetype));
    expect(archetypes.has('AMBUSH')).toBe(true);
    expect(archetypes.has('DISCOVERY')).toBe(true);
    expect(Array.from(archetypes).every(a => a === 'AMBUSH' || a === 'DISCOVERY')).toBe(true);
  });

  it('should retrieve individual incident by id', async () => {
    const vein = await repo.getIncidentById('inc_extra_vein');
    expect(vein).not.toBeNull();
    expect(vein?.title).toBe('[裂隙礦脈]');
    expect(vein?.choices.length).toBe(2);

    const acceptChoice = vein?.choices[0];
    expect(acceptChoice?.title).toBe('[開採]');
    expect(acceptChoice?.replacementPhases.length).toBe(2);
    expect(acceptChoice?.newPrimaryGoal?.demandKey).toBe('MT11001');
  });

  it('should evaluate trigger against seeded incidents and produce a valid candidate', async () => {
    const incidents = await repo.getAllIncidents();
    const context: IncidentEvaluationContext = {
      regionId: 'region_outskirts',
      commissionType: 'gathering',
      currentTick: 2,
      totalTicks: 3,
      currentMarks: { diligence: 5 },
      activeAttachments: {},
      currentGoalProgress: {
        demandKey: 'MT21001',
        currentCount: 2,
        targetCount: 10
      },
      hasIncidentTriggered: false,
      passiveModifiers: { incidentChanceDelta: 0.1 },
      partyLevelAvg: 6,
      commissionRecommendedLevel: 5
    };

    const evaluation = evaluateIncidentTrigger(context, incidents, 0.05);
    expect(evaluation.shouldTrigger).toBe(true);
    expect(evaluation.selectedIncident).not.toBeNull();
    expect(incidents.some(i => i.id === evaluation.selectedIncident?.id)).toBe(true);

    // Test voting generation and resolution
    if (evaluation.selectedIncident) {
      const voting = createIncidentVotingEvent(evaluation.selectedIncident);
      expect(voting.options.length).toBe(2);

      const resolution = resolveIncidentChoice(
        voting,
        evaluation.selectedIncident,
        'captain_dictate',
        evaluation.selectedIncident.choices[0].id,
        'mock_captain'
      );
      expect(resolution.selectedChoiceId).toBe(evaluation.selectedIncident.choices[0].id);

      const branch = applyIncidentBranch(evaluation.selectedIncident.choices[0]);
      expect(branch.replacementPhases.length).toBeGreaterThan(0);
    }
  });
});
