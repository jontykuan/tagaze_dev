export interface DropItemEntry {
  readonly itemId: string;
  readonly baseDropRatePermille: number; // 0 to 1000
}

export function evaluateCarcassDrops(
  entries: readonly DropItemEntry[],
  skillBonusPermille: number,
  rolls: readonly number[]
): string[] {
  const drops: string[] = [];
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const roll = rolls[i] ?? 1000;
    const effectiveThreshold = Math.min(1000, entry.baseDropRatePermille + skillBonusPermille);
    if (roll <= effectiveThreshold) {
      drops.push(entry.itemId);
    }
  }
  return drops;
}
