import { describe, it, expect } from 'vitest';
import {
  evaluateSymmetricQuestEntry,
  tallyWorldStance,
  canSelectQuestRewardTrack,
  recordQuestRewardTrack,
  recordPlayerStanceVote,
  PlayerStanceVote,
  QuestRewardTrack
} from './worldStanceTallyEngine';

describe('World Stance Tally & Symmetric Quest Evaluator (Ticket 02)', () => {
  it('evaluates symmetric entry perspective based on secret key flag', () => {
    expect(evaluateSymmetricQuestEntry(true)).toBe('restoration_entry');
    expect(evaluateSymmetricQuestEntry(false)).toBe('kingdom_entry');
  });

  it('enforces single-run track exclusivity (skill vs blueprint)', () => {
    const flags: Record<string, any> = {};
    const questId = 'QL20112';

    // Initially either can be selected
    expect(canSelectQuestRewardTrack(flags, questId, 'skill')).toBe(true);
    expect(canSelectQuestRewardTrack(flags, questId, 'blueprint')).toBe(true);

    // Select skill track
    recordQuestRewardTrack(flags, questId, 'skill');
    expect(flags['quest_QL20112_track']).toBe('skill');

    // Skill track can still be confirmed, but blueprint track is blocked
    expect(canSelectQuestRewardTrack(flags, questId, 'skill')).toBe(true);
    expect(canSelectQuestRewardTrack(flags, questId, 'blueprint')).toBe(false);
  });

  it('records player stance votes independently of track selection', () => {
    const flags: Record<string, any> = {};
    const questId = 'QL20116';

    recordPlayerStanceVote(flags, questId, 'RESTORATION');
    expect(flags['stance_QL20116']).toBe('RESTORATION');
  });

  it('aggregates world stance votes and determines future main-quest direction', () => {
    const emptyTally = tallyWorldStance([]);
    expect(emptyTally).toEqual({ restoration: 0, kingdom: 0, total: 0, dominant: 'TIE' });

    const votes: PlayerStanceVote[] = [
      'RESTORATION',
      'RESTORATION',
      'KINGDOM',
      'RESTORATION'
    ];
    const tally = tallyWorldStance(votes);
    expect(tally).toEqual({
      restoration: 3,
      kingdom: 1,
      total: 4,
      dominant: 'RESTORATION'
    });

    const tieVotes: PlayerStanceVote[] = ['RESTORATION', 'KINGDOM'];
    expect(tallyWorldStance(tieVotes).dominant).toBe('TIE');

    const kingdomLead: PlayerStanceVote[] = ['KINGDOM', 'KINGDOM', 'RESTORATION'];
    expect(tallyWorldStance(kingdomLead).dominant).toBe('KINGDOM');
  });
});
