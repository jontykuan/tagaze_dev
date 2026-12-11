export interface SkillProficiencyRecord {
  skillId: string;
  name: string;
  rank: number;
  currentProficiency: number;
  maxProficiencyForRank: number;
  totalUses: number;
  unlockedMastery: boolean;
}

export interface ProficiencyCalculationResult {
  skillId: string;
  previousRank: number;
  newRank: number;
  previousProficiency: number;
  newProficiency: number;
  gainedProficiency: number;
  didRankUp: boolean;
  unlockedPerk?: string;
}
