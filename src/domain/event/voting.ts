export type { VotingEvent } from './types';
import type {
  VotingOption,
  VotingEvent,
  VotingResolutionResult,
  QTEPrompt,
  QTEResult
} from './types';

export function createVotingEvent(id: string, title: string, description: string): VotingEvent {
  const options: VotingOption[] = [
    { id: 'opt_a', text: '正面破解封印 (高收益高風險)', isDefaultFallback: false, voteCount: 0 },
    { id: 'opt_b', text: '繞道避開危險 (安全穩定)', isDefaultFallback: true, voteCount: 0 },
    { id: 'opt_c', text: '原地架設防線等待視察 (防守反擊)', isDefaultFallback: false, voteCount: 0 }
  ];

  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000).toISOString();

  return {
    id,
    title,
    description,
    options,
    status: 'voting',
    createdAt: now.toISOString(),
    expiresAt,
    votedCharacterIds: []
  };
}

export function castVote(
  event: VotingEvent,
  characterId: string,
  optionId: string,
  isLeader: boolean
): VotingEvent {
  if (event.status !== 'voting') {
    throw new Error('Voting event has already resolved.');
  }

  if (event.votedCharacterIds.includes(characterId)) {
    return event; // Prevent double voting
  }

  const weight = isLeader ? 2 : 1; // Leader = 2 votes, Member = 1 vote

  const updatedOptions = event.options.map((opt) => {
    if (opt.id === optionId) {
      return { ...opt, voteCount: opt.voteCount + weight };
    }
    return opt;
  });

  return {
    ...event,
    options: updatedOptions,
    votedCharacterIds: [...event.votedCharacterIds, characterId]
  };
}

export function resolveVotingEvent(event: VotingEvent): VotingResolutionResult {
  let winningOption = event.options[0];

  for (const opt of event.options) {
    if (opt.voteCount > winningOption.voteCount) {
      winningOption = opt;
    } else if (opt.voteCount === winningOption.voteCount && opt.isDefaultFallback) {
      // On tie, favor default fallback option
      winningOption = opt;
    }
  }

  const totalVotes = event.options.reduce((sum, o) => sum + o.voteCount, 0);

  return {
    eventId: event.id,
    selectedOptionId: winningOption.id,
    winningOptionText: winningOption.text,
    totalVotesCount: totalVotes
  };
}

export function triggerQTEPrompt(skillId: string, skillName: string): QTEPrompt {
  return {
    id: `qte_${Date.now()}`,
    skillId,
    skillName,
    baseProficiency: 20,
    triggeredAt: new Date().toISOString()
  };
}

export function resolveQTEPrompt(qte: QTEPrompt, accuracy: number): QTEResult {
  const boundedAccuracy = Math.min(1, Math.max(0, accuracy));
  // Accuracy scales proficiency bonus between +15% and +30%
  const bonusPercent = Math.floor(15 + boundedAccuracy * 15);

  return {
    qteId: qte.id,
    skillId: qte.skillId,
    accuracy: boundedAccuracy,
    proficiencyBonusPercent: bonusPercent
  };
}

// VotingEvent exported from types
