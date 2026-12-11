export function calculateOffhandBaseValue(
  baseValue: number,
  dex: number,
  str: number,
  isMaster: boolean = false
): number {
  const maxRate = isMaster ? 0.95 : 0.75;
  const statProgress = Math.min(1.0, (dex * 1.5 + str * 0.5) / 100);
  const effectiveRate = 0.30 + statProgress * (maxRate - 0.30);
  return Math.floor(baseValue * effectiveRate);
}
