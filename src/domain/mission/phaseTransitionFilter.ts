export interface HostileToken { id: string; isPursuing: boolean; }
export interface ResourceToken { id: string; }
export interface EnvironmentToken { id: string; persistAcrossPhases: boolean; }
export interface ProtectedToken { id: string; }

export interface PhasePoolInput {
  hostiles: HostileToken[];
  resources: ResourceToken[];
  environments: EnvironmentToken[];
  protectedTokens: ProtectedToken[];
}

export class PhaseTransitionFilter {
  public static filterOnTransition(input: PhasePoolInput): PhasePoolInput {
    return {
      hostiles: input.hostiles.filter(h => h.isPursuing),
      resources: [], // Purge all unharvested resources and corpses
      environments: input.environments.filter(e => e.persistAcrossPhases),
      protectedTokens: [...input.protectedTokens]
    };
  }
}
