import { describe, it, expect } from 'vitest';
import {
  resolveIncidentVote,
  resolveIncidentWithStance,
  PartyMemberVoteProfile
} from './incidentVoteResolver';
import { MasterIncident } from './types';

describe('Deterministic Incident Vote Resolver Suite', () => {
  it('resolves clear majority correctly', () => {
    const members: PartyMemberVoteProfile[] = [
      { characterId: 'c1', isCaptain: true, predeterminedStance: 'AGGRESSIVE' },
      { characterId: 'm1', isCaptain: false, predeterminedStance: 'AGGRESSIVE' },
      { characterId: 'm2', isCaptain: false, predeterminedStance: 'CAUTIOUS' }
    ];

    const result = resolveIncidentVote(members, 'CAUTIOUS');
    // Captain = 2 (AGGRESSIVE), m1 = 1 (AGGRESSIVE), m2 = 1 (CAUTIOUS)
    expect(result.aggressiveVotes).toBe(3);
    expect(result.cautiousVotes).toBe(1);
    expect(result.winningStance).toBe('AGGRESSIVE');
    expect(result.tieBrokenByBias).toBe(false);
  });

  it('maps FOLLOW stance to captain vote', () => {
    const members: PartyMemberVoteProfile[] = [
      { characterId: 'c1', isCaptain: true, predeterminedStance: 'CAUTIOUS' },
      { characterId: 'm1', isCaptain: false, predeterminedStance: 'FOLLOW' },
      { characterId: 'm2', isCaptain: false, predeterminedStance: 'AGGRESSIVE' }
    ];

    const result = resolveIncidentVote(members, 'AGGRESSIVE');
    // Captain = 2 (CAUTIOUS), m1 = 1 (follows captain -> CAUTIOUS), m2 = 1 (AGGRESSIVE)
    expect(result.cautiousVotes).toBe(3);
    expect(result.aggressiveVotes).toBe(1);
    expect(result.winningStance).toBe('CAUTIOUS');
    expect(result.tieBrokenByBias).toBe(false);
  });

  it('allows liveVotedStance to override predeterminedStance', () => {
    const members: PartyMemberVoteProfile[] = [
      { characterId: 'c1', isCaptain: true, predeterminedStance: 'CAUTIOUS', liveVotedStance: 'AGGRESSIVE' },
      { characterId: 'm1', isCaptain: false, predeterminedStance: 'AGGRESSIVE', liveVotedStance: 'CAUTIOUS' }
    ];

    const result = resolveIncidentVote(members, 'CAUTIOUS');
    // Captain = 2 (AGGRESSIVE live), m1 = 1 (CAUTIOUS live)
    expect(result.aggressiveVotes).toBe(2);
    expect(result.cautiousVotes).toBe(1);
    expect(result.winningStance).toBe('AGGRESSIVE');
  });

  it('breaks ties deterministically with captainDominantBias without random fallback', () => {
    // 2 members aggressive (1 + 1 = 2), captain cautious (2)
    // Total: 2 vs 2 tie!
    const members: PartyMemberVoteProfile[] = [
      { characterId: 'c1', isCaptain: true, predeterminedStance: 'CAUTIOUS' },
      { characterId: 'm1', isCaptain: false, predeterminedStance: 'AGGRESSIVE' },
      { characterId: 'm2', isCaptain: false, predeterminedStance: 'AGGRESSIVE' }
    ];

    // Case 1: Captain bias is AGGRESSIVE -> tie broken to AGGRESSIVE
    const resAgg = resolveIncidentVote(members, 'AGGRESSIVE');
    expect(resAgg.aggressiveVotes).toBe(2);
    expect(resAgg.cautiousVotes).toBe(2);
    expect(resAgg.winningStance).toBe('AGGRESSIVE');
    expect(resAgg.tieBrokenByBias).toBe(true);

    // Case 2: Captain bias is CAUTIOUS -> tie broken to CAUTIOUS
    const resCaut = resolveIncidentVote(members, 'CAUTIOUS');
    expect(resCaut.aggressiveVotes).toBe(2);
    expect(resCaut.cautiousVotes).toBe(2);
    expect(resCaut.winningStance).toBe('CAUTIOUS');
    expect(resCaut.tieBrokenByBias).toBe(true);
  });

  it('maps winning stance to MasterIncident choice with stance declaration', () => {
    const mockIncident: MasterIncident = {
      id: 'IN00001',
      canonicalId: 'IN00001',
      title: '[暗渠水蛭與溝鼠群]',
      archetype: 'AMBUSH',
      description: '惡臭污水中遭遇伏擊。',
      applicableRegions: ['TW1005'],
      applicableCommissionTypes: ['exploration'],
      choices: [
        {
          id: 'choice_fight',
          title: '[積極: 拔刀強斬]',
          description: '拔刀迎戰。',
          stance: 'AGGRESSIVE',
          replacementPhases: []
        },
        {
          id: 'choice_retreat',
          title: '[保守: 拋擲油脂點火]',
          description: '點火後撤。',
          stance: 'CAUTIOUS',
          replacementPhases: []
        }
      ]
    };

    const members: PartyMemberVoteProfile[] = [
      { characterId: 'c1', isCaptain: true, predeterminedStance: 'AGGRESSIVE' }
    ];

    const resolution = resolveIncidentWithStance(mockIncident, members, 'CAUTIOUS');
    expect(resolution.winningStance).toBe('AGGRESSIVE');
    expect(resolution.selectedChoice.id).toBe('choice_fight');
  });
});
