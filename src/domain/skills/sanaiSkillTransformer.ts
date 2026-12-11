export interface SuperRichRemovalResult<M, E> {
  remainingMonsters: M[];
  remainingEnvironments: E[];
  removedMonstersCount: number;
  removedEnvsCount: number;
}

export function applySuperRichTokenRemoval<M, E>(monsters: M[], envs: E[]): SuperRichRemovalResult<M, E> {
  const removedMonstersCount = Math.min(2, monsters.length);
  const removedEnvsCount = Math.min(2, envs.length);
  return {
    remainingMonsters: monsters.slice(removedMonstersCount),
    remainingEnvironments: envs.slice(removedEnvsCount),
    removedMonstersCount,
    removedEnvsCount
  };
}
