import type { Character } from '../character/types';
import type { SkillProficiencyRecord, ProficiencyCalculationResult } from './types';

export const RANK_THRESHOLDS: Record<number, number> = {
  1: 100,
  2: 250,
  3: 500,
  4: 1000,
  5: 2000
};

export class ProficiencyEngine {
  public static createRecord(skillId: string, name: string): SkillProficiencyRecord {
    return {
      skillId,
      name,
      rank: 1,
      currentProficiency: 0,
      maxProficiencyForRank: RANK_THRESHOLDS[1],
      totalUses: 0,
      unlockedMastery: false
    };
  }

  /**
   * Records a skill usage and increments proficiency if execution was successful.
   * Pureblood Human receives +1% bonus; other races receive specialization bonuses.
   */
  public static recordUsage(
    char: Character,
    record: SkillProficiencyRecord,
    success: boolean,
    category: 'attack' | 'defense' | 'support' | 'gather' | 'recon' = 'attack',
    isObserved: boolean = false
  ): ProficiencyCalculationResult {
    const previousRank = record.rank;
    const previousProficiency = record.currentProficiency;

    if (!success) {
      return {
        skillId: record.skillId,
        previousRank,
        newRank: previousRank,
        previousProficiency,
        newProficiency: previousProficiency,
        gainedProficiency: 0,
        didRankUp: false
      };
    }

    // Base gain per successful execution
    let baseGain = 1.0;

    // Presence observation bonus (1.2x growth rate)
    if (isObserved) {
      baseGain *= 1.2;
    }

    // Racial proficiency bonus calculation
    if (char.race === 'human') {
      baseGain *= 1.01;
    } else if (char.race === 'highlander' && (category === 'attack' || category === 'defense')) {
      baseGain *= 1.02;
    } else if (char.race === 'half_elf' && (category === 'support' || category === 'attack')) {
      baseGain *= 1.02;
    }

    const gainedProficiency = Math.round(baseGain * 100) / 100;
    record.currentProficiency += gainedProficiency;
    record.totalUses += 1;

    let didRankUp = false;
    let unlockedPerk: string | undefined;

    // Check rank up
    const maxForCurrentRank = RANK_THRESHOLDS[record.rank] || 2000;
    if (record.currentProficiency >= maxForCurrentRank && record.rank < 5) {
      record.rank += 1;
      didRankUp = true;
      record.maxProficiencyForRank = RANK_THRESHOLDS[record.rank] || 2000;
      
      if (record.rank === 3) {
        record.unlockedMastery = true;
        unlockedPerk = `解鎖《${record.name}》初階必殺衍生技`;
      } else if (record.rank === 5) {
        unlockedPerk = `《${record.name}》達到極意境界 (威力提升 20%)`;
      }
    }

    return {
      skillId: record.skillId,
      previousRank,
      newRank: record.rank,
      previousProficiency,
      newProficiency: Math.round(record.currentProficiency * 100) / 100,
      gainedProficiency,
      didRankUp,
      unlockedPerk
    };
  }
}
