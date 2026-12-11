/**
 * TAGAZE Master Game Data Definitions (Backward-Compatible Facade)
 * Re-exports all domain seed datasets from the shared Data Tier (src/data/)
 */
export * from '../../data';

// Re-export domain event types for backward compatibility
export type {
  MasterIncident,
  IncidentChoice,
  IncidentArchetype,
  IncidentInjectedTokens,
  PartyGovernanceMode,
  MemberFallbackStance
} from '../../domain/event/types';

export type Commission = any;
export type RecruitingParty = any;
export type TokenPoolSummary = any;
