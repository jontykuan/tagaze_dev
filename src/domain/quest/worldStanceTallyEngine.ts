export type PlayerStanceVote = 'RESTORATION' | 'KINGDOM';
export type QuestRewardTrack = 'skill' | 'blueprint';
export type SymmetricEntryPerspective = 'restoration_entry' | 'kingdom_entry';

export interface WorldStanceTally {
  readonly restoration: number;
  readonly kingdom: number;
  readonly total: number;
  readonly dominant: 'RESTORATION' | 'KINGDOM' | 'TIE';
}

export function evaluateSymmetricQuestEntry(hasStirSecretKey: boolean): SymmetricEntryPerspective {
  return hasStirSecretKey ? 'restoration_entry' : 'kingdom_entry';
}

export function canSelectQuestRewardTrack(
  characterFlags: Record<string, any>, questId: string, track: QuestRewardTrack
): boolean {
  const existing = characterFlags[`quest_${questId}_track`];
  return !existing || existing === track;
}

export function recordQuestRewardTrack(
  characterFlags: Record<string, any>, questId: string, track: QuestRewardTrack
): Record<string, any> {
  characterFlags[`quest_${questId}_track`] = track;
  return characterFlags;
}

export function recordPlayerStanceVote(
  characterFlags: Record<string, any>, questId: string, stance: PlayerStanceVote
): Record<string, any> {
  characterFlags[`stance_${questId}`] = stance;
  return characterFlags;
}

export function tallyWorldStance(votes: readonly PlayerStanceVote[]): WorldStanceTally {
  let restoration = 0;
  let kingdom = 0;
  for (const v of votes) {
    if (v === 'RESTORATION') restoration++;
    else if (v === 'KINGDOM') kingdom++;
  }
  const total = restoration + kingdom;
  const dominant = restoration > kingdom ? 'RESTORATION' : kingdom > restoration ? 'KINGDOM' : 'TIE';
  return { restoration, kingdom, total, dominant };
}
