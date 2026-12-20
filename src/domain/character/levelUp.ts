export interface AutoLevelResult {
  level: number;
  exp: number;
  levelsGained: number;
}

export function expRequiredForNextLevel(level: number): number {
  return Math.max(1, Math.floor(level)) * 200;
}

/**
 * Applies gained EXP and performs deterministic auto-leveling at `level * 200` EXP per level.
 */
export function applyExpAndAutoLevel(
  currentLevel: number,
  currentExp: number,
  gainedExp: number,
): AutoLevelResult {
  let level = currentLevel;
  let exp = currentExp + gainedExp;
  let levelsGained = 0;

  while (exp >= level * 200) {
    exp -= level * 200;
    level += 1;
    levelsGained += 1;
  }

  return { level, exp, levelsGained };
}
