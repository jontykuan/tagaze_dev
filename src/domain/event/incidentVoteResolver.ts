import {
  IncidentVoteStance,
  CaptainDominantBias,
  MasterIncident,
  IncidentChoice
} from './types';

export interface PartyMemberVoteProfile {
  characterId: string;
  isCaptain: boolean;
  predeterminedStance: IncidentVoteStance;
  liveVotedStance?: IncidentVoteStance;
}

export interface IncidentVoteResolution {
  winningStance: 'AGGRESSIVE' | 'CAUTIOUS';
  aggressiveVotes: number;
  cautiousVotes: number;
  tieBrokenByBias: boolean;
  selectedChoice: IncidentChoice;
}

/**
 * Pure function deterministic incident vote resolver.
 * Adheres to .mnb/STANDARDS.md Section 10.2 & AGENTS.md Rule 2.7:
 * - Captain vote has +100% weight (2 votes)
 * - Member with FOLLOW stance follows captain's vote
 * - Ties are broken strictly by captainDominantBias (zero random fallback)
 */
export function resolveIncidentVote(
  members: PartyMemberVoteProfile[],
  captainDominantBias: CaptainDominantBias = 'CAUTIOUS'
): {
  winningStance: 'AGGRESSIVE' | 'CAUTIOUS';
  aggressiveVotes: number;
  cautiousVotes: number;
  tieBrokenByBias: boolean;
} {
  if (members.length === 0) {
    return {
      winningStance: captainDominantBias,
      aggressiveVotes: 0,
      cautiousVotes: 0,
      tieBrokenByBias: true
    };
  }

  // 1. Identify captain's vote
  const captain = members.find(m => m.isCaptain);
  let captainVote: 'AGGRESSIVE' | 'CAUTIOUS' = captainDominantBias;

  if (captain) {
    const rawCaptain = captain.liveVotedStance || captain.predeterminedStance;
    if (rawCaptain === 'AGGRESSIVE' || rawCaptain === 'CAUTIOUS') {
      captainVote = rawCaptain;
    } else {
      // Captain itself had FOLLOW stance -> fallback to captainDominantBias
      captainVote = captainDominantBias;
    }
  }

  // 2. Tally votes with weights
  let aggressiveTotal = 0;
  let cautiousTotal = 0;

  for (const member of members) {
    const rawStance = member.liveVotedStance || member.predeterminedStance;
    let effectiveStance: 'AGGRESSIVE' | 'CAUTIOUS';

    if (rawStance === 'FOLLOW') {
      effectiveStance = captainVote;
    } else {
      effectiveStance = rawStance;
    }

    const weight = member.isCaptain ? 2 : 1;
    if (effectiveStance === 'AGGRESSIVE') {
      aggressiveTotal += weight;
    } else {
      cautiousTotal += weight;
    }
  }

  // 3. Resolve winner & break ties deterministically
  let winningStance: 'AGGRESSIVE' | 'CAUTIOUS';
  let tieBroken = false;

  if (aggressiveTotal > cautiousTotal) {
    winningStance = 'AGGRESSIVE';
  } else if (cautiousTotal > aggressiveTotal) {
    winningStance = 'CAUTIOUS';
  } else {
    // Exact tie: broken strictly by pre-departure bias
    winningStance = captainDominantBias;
    tieBroken = true;
  }

  return {
    winningStance,
    aggressiveVotes: aggressiveTotal,
    cautiousVotes: cautiousTotal,
    tieBrokenByBias: tieBroken
  };
}

/**
 * Maps the winning stance to the matching IncidentChoice on the MasterIncident.
 */
export function resolveIncidentWithStance(
  incident: MasterIncident,
  members: PartyMemberVoteProfile[],
  captainDominantBias: CaptainDominantBias = 'CAUTIOUS'
): IncidentVoteResolution {
  const result = resolveIncidentVote(members, captainDominantBias);

  // Find matching choice by stance, or fallback to first/second choice convention
  let matchedChoice = incident.choices.find(c => c.stance === result.winningStance);
  if (!matchedChoice) {
    matchedChoice = result.winningStance === 'AGGRESSIVE' ? incident.choices[0] : incident.choices[1];
  }

  return {
    winningStance: result.winningStance,
    aggressiveVotes: result.aggressiveVotes,
    cautiousVotes: result.cautiousVotes,
    tieBrokenByBias: result.tieBrokenByBias,
    selectedChoice: matchedChoice || incident.choices[0]
  };
}
