import {
  MasterIncident,
  IncidentChoice,
  IncidentEvaluationContext,
  IncidentEvaluationResult,
  VotingEvent,
  PartyGovernanceMode,
  MemberFallbackStance
} from './types';

export function filterApplicableIncidents(
  incidents: MasterIncident[],
  regionId: string,
  commissionTypes: string | string[],
  allowRandomIncidents = true
): MasterIncident[] {
  if (!allowRandomIncidents) return [];
  const types = Array.isArray(commissionTypes)
    ? commissionTypes
    : (commissionTypes ? [commissionTypes] : []);
  if (types.length === 0) return [];
  return incidents.filter(inc =>
    inc.applicableRegions.includes(regionId) &&
    types.some(t => inc.applicableCommissionTypes.includes(t))
  );
}

export function calculateIncidentWeight(
  incident: MasterIncident,
  context: IncidentEvaluationContext
): number {
  let weight = 1.0;

  if (incident.weightBias?.marks) {
    for (const [markKey, multiplier] of Object.entries(incident.weightBias.marks)) {
      let count = context.currentMarks[markKey] || 0;
      // Canonical alias fallback for legacy runtimes
      if (count === 0) {
        if (markKey === 'labor') count = context.currentMarks.diligence || 0;
        else if (markKey === 'aware') count = context.currentMarks.vigilance || 0;
        else if (markKey === 'endur') count = context.currentMarks.endurance || 0;
        else if (markKey === 'foison') count = context.currentMarks.harvest || 0;
      }
      if (count > 0 && multiplier) {
        weight += count * (multiplier - 1.0) * 0.2;
      }
    }
  }

  if (incident.weightBias?.attachments) {
    for (const [attKey, multiplier] of Object.entries(incident.weightBias.attachments)) {
      const stacks = context.activeAttachments[attKey] || 0;
      if (stacks > 0 && multiplier) {
        weight += stacks * (multiplier - 1.0) * 0.3;
      }
    }
  }

  if (incident.archetype === 'AMBUSH' || incident.archetype === 'monster') {
    const netGreed = Math.max(0, (context.currentMarks.greed || 0) - (context.currentMarks.temperance || 0));
    weight += netGreed * 0.25;
  }

  return Math.max(0.1, weight);
}

export function evaluateIncidentTrigger(
  context: IncidentEvaluationContext,
  availableIncidents: MasterIncident[],
  forcedRoll?: number
): IncidentEvaluationResult {
  if (context.isIncidentPhase) {
    return {
      shouldTrigger: false,
      selectedIncident: null,
      triggerRate: 0,
      reason: 'incident_phase_immune'
    };
  }

  if (context.triggeredIncidentCount === undefined && context.hasIncidentTriggered) {
    return {
      shouldTrigger: false,
      selectedIncident: null,
      triggerRate: 0,
      reason: 'none'
    };
  }

  const candidates = filterApplicableIncidents(
    availableIncidents,
    context.regionId,
    context.commissionTypes ?? context.commissionType,
    context.allowRandomIncidents ?? true
  );

  if (candidates.length === 0) {
    return {
      shouldTrigger: false,
      selectedIncident: null,
      triggerRate: 0,
      reason: 'none'
    };
  }

  let rate = 0.15;
  let reason: IncidentEvaluationResult['reason'] = 'none';

  // 1. Goal completion & empty pools bonus
  const isPoolCleared =
    context.isCompletedGoal === true &&
    context.activePoolCounts?.hostiles === 0 &&
    context.activePoolCounts?.resources === 0 &&
    (context.totalTicks - context.currentTick) > 0;

  if (isPoolCleared) {
    rate += 0.15;
    reason = 'pool_clear_bonus';
  }

  // 2. Candidate resonance delta with active attachments
  let resonanceDelta = 0;
  for (const cand of candidates) {
    if (cand.weightBias?.attachments) {
      for (const [attKey, mult] of Object.entries(cand.weightBias.attachments)) {
        const stacks = context.activeAttachments[attKey] || 0;
        if (stacks > 0 && mult) {
          resonanceDelta += stacks * (mult - 1.0) * 0.05;
        }
      }
    }
  }
  if (resonanceDelta > 0) {
    rate += Math.min(0.30, resonanceDelta);
    if (reason === 'none') {
      reason = 'resonance_triggered';
    }
  }

  // 3. Catch-up evaluator (progress behind schedule)
  const remainingTicks = Math.max(0, context.totalTicks - context.currentTick);
  const remainingDemand = Math.max(0, context.currentGoalProgress.targetCount - context.currentGoalProgress.currentCount);
  if (remainingTicks > 0 && remainingDemand > remainingTicks * 2) {
    rate += 0.20;
    if (reason === 'none') {
      reason = 'catch_up';
    }
  }

  // 4. Overconfidence evaluator
  if (context.partyLevelAvg >= context.commissionRecommendedLevel + 5) {
    rate += 0.15;
    if (reason === 'none') {
      reason = 'overconfidence';
    }
  }

  // 5. Net greed scaling
  const netGreed = Math.max(0, (context.currentMarks.greed || 0) - (context.currentMarks.temperance || 0));
  if (netGreed > 0) {
    rate += netGreed * 0.05;
  }

  // 6. Passive modifiers and clamp
  rate += (context.passiveModifiers?.incidentChanceDelta || 0);
  rate = Math.min(0.85, Math.max(0.02, rate));

  // 7. Geometric decay per previously triggered incident
  if (context.triggeredIncidentCount && context.triggeredIncidentCount > 0) {
    rate = rate * Math.pow(0.5, context.triggeredIncidentCount);
  }

  const roll = forcedRoll !== undefined ? forcedRoll : Math.random();
  const shouldTrigger = roll < rate;

  if (!shouldTrigger) {
    return {
      shouldTrigger: false,
      selectedIncident: null,
      triggerRate: rate,
      reason
    };
  }

  // Pick weighted candidate
  const totalWeight = candidates.reduce((acc, inc) => acc + calculateIncidentWeight(inc, context), 0);
  let randomWeight = Math.random() * totalWeight;
  let selected = candidates[0];

  for (const inc of candidates) {
    const w = calculateIncidentWeight(inc, context);
    if (randomWeight <= w) {
      selected = inc;
      break;
    }
    randomWeight -= w;
  }

  return {
    shouldTrigger: true,
    selectedIncident: selected,
    triggerRate: rate,
    reason
  };
}

export function createIncidentVotingEvent(incident: MasterIncident): VotingEvent {
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000).toISOString();

  return {
    id: `vote_${incident.id}_${Date.now()}`,
    title: incident.title,
    description: incident.description,
    options: incident.choices.map(c => ({
      id: c.id,
      text: c.title,
      isDefaultFallback: false,
      voteCount: 0
    })),
    status: 'voting',
    createdAt: now.toISOString(),
    expiresAt,
    votedCharacterIds: []
  };
}

export interface IncidentResolutionResult {
  selectedChoiceId: string;
  isEarlyResolved: boolean;
  resolutionSource: 'captain' | 'majority' | 'random_fallback';
}

export function resolveIncidentChoice(
  votingEvent: VotingEvent,
  incident: MasterIncident,
  governanceMode: PartyGovernanceMode = 'party_vote',
  captainChoiceId: string | null = null,
  captainId: string | null = null,
  memberStances: Record<string, MemberFallbackStance> = {},
  totalPartyCount: number = 1
): IncidentResolutionResult {
  const choiceIds = incident.choices.map(c => c.id);

  // Captain dictate
  if (governanceMode === 'captain_dictate') {
    const selected = (captainChoiceId && choiceIds.includes(captainChoiceId))
      ? captainChoiceId
      : choiceIds[0];
    return {
      selectedChoiceId: selected,
      isEarlyResolved: true,
      resolutionSource: 'captain'
    };
  }

  // Party vote: early majority check
  const majorityThreshold = Math.floor(totalPartyCount / 2) + 1;
  const majorityWinner = votingEvent.options.find(opt => opt.voteCount >= majorityThreshold);
  if (majorityWinner) {
    return {
      selectedChoiceId: majorityWinner.id,
      isEarlyResolved: true,
      resolutionSource: 'majority'
    };
  }

  // Normal vote counting or expiration
  let highestVotes = -1;
  let winnerOption: string | null = null;
  let hasTie = false;

  for (const opt of votingEvent.options) {
    if (opt.voteCount > highestVotes) {
      highestVotes = opt.voteCount;
      winnerOption = opt.id;
      hasTie = false;
    } else if (opt.voteCount === highestVotes && highestVotes > 0) {
      hasTie = true;
    }
  }

  if (winnerOption && !hasTie && highestVotes > 0) {
    return {
      selectedChoiceId: winnerOption,
      isEarlyResolved: votingEvent.votedCharacterIds.length >= totalPartyCount,
      resolutionSource: 'majority'
    };
  }

  // Random fallback on tie, zero votes, or captain missing
  const randomIndex = Math.floor(Math.random() * choiceIds.length);
  return {
    selectedChoiceId: choiceIds[randomIndex],
    isEarlyResolved: false,
    resolutionSource: 'random_fallback'
  };
}

export function applyIncidentBranch(choice: IncidentChoice): {
  replacementPhases: IncidentChoice['replacementPhases'];
  newPrimaryGoal?: IncidentChoice['newPrimaryGoal'];
} {
  return {
    replacementPhases: choice.replacementPhases,
    newPrimaryGoal: choice.newPrimaryGoal
  };
}
