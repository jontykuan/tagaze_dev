import { describe, it, expect } from 'vitest';
import { PhaseTransitionFilter, HostileToken, EnvironmentToken, ProtectedToken, ResourceToken } from './phaseTransitionFilter';

describe('PhaseTransitionFilter (Slice 9 - Phase Transition Retention & Purge)', () => {
  it('purges unharvested resources and non-pursuing hostiles while keeping pursuing hostiles and protected tokens', () => {
    const hostiles: HostileToken[] = [
      { id: 'mob_grunt', isPursuing: false },
      { id: 'boss_pursuer', isPursuing: true }
    ];
    const resources: ResourceToken[] = [
      { id: 'corpse_1' },
      { id: 'mineral_node' }
    ];
    const environments: EnvironmentToken[] = [
      { id: 'heatwave', persistAcrossPhases: true },
      { id: 'mud_puddle', persistAcrossPhases: false }
    ];
    const protectedTokens: ProtectedToken[] = [
      { id: 'caravan_cart' }
    ];

    const result = PhaseTransitionFilter.filterOnTransition({
      hostiles,
      resources,
      environments,
      protectedTokens
    });

    expect(result.hostiles).toEqual([{ id: 'boss_pursuer', isPursuing: true }]);
    expect(result.resources).toEqual([]); // all unharvested resources purged
    expect(result.environments).toEqual([{ id: 'heatwave', persistAcrossPhases: true }]);
    expect(result.protectedTokens).toEqual([{ id: 'caravan_cart' }]);
  });
});
