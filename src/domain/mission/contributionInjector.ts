import type { CanonicalContributions } from './contributionEvaluator';

export interface EngineDisposalEventSummary {
  readonly hostilesRemoved?: number;
  readonly damageMitigations?: number;
  readonly healsOrCleanses?: number;
  readonly blanksRevealed?: number;
  readonly preemptivesStripped?: number;
  readonly mechanismsRemoved?: number;
  readonly environmentsRemoved?: number;
  readonly carcassesHarvested?: number;
  readonly resourcesHarvested?: number;
}

export function injectCommissionBaseContributions(s: EngineDisposalEventSummary): CanonicalContributions {
  return {
    might: s.hostilesRemoved ?? 0,
    endur: s.damageMitigations ?? 0,
    mercy: s.healsOrCleanses ?? 0,
    aware: (s.blanksRevealed ?? 0) + (s.preemptivesStripped ?? 0) + (s.mechanismsRemoved ?? 0),
    labor: (s.environmentsRemoved ?? 0) + (s.carcassesHarvested ?? 0),
    foison: s.resourcesHarvested ?? 0
  };
}
