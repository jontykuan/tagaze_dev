import { describe, it, expect } from 'vitest';
import {
  injectCommissionBaseContributions,
  type EngineDisposalEventSummary
} from './contributionInjector';

describe('Ticket 02: Commission Base Contribution Injector', () => {
  it('injects exact canonical contribution marks from disposal events', () => {
    const summary: EngineDisposalEventSummary = {
      hostilesRemoved: 2,       // -> might: 2
      damageMitigations: 3,     // -> endur: 3
      healsOrCleanses: 4,       // -> mercy: 4
      blanksRevealed: 2,        // -> aware: 2 + 1 + 1 = 4
      preemptivesStripped: 1,
      mechanismsRemoved: 1,
      environmentsRemoved: 1,   // -> labor: 1 + 2 = 3
      carcassesHarvested: 2,
      resourcesHarvested: 5     // -> foison: 5
    };

    const contributions = injectCommissionBaseContributions(summary);
    expect(contributions).toEqual({
      might: 2,
      endur: 3,
      mercy: 4,
      aware: 4,
      labor: 3,
      foison: 5
    });
  });

  it('handles empty/zero events cleanly', () => {
    const contributions = injectCommissionBaseContributions({});
    expect(contributions).toEqual({
      might: 0,
      endur: 0,
      mercy: 0,
      aware: 0,
      labor: 0,
      foison: 0
    });
  });
});
