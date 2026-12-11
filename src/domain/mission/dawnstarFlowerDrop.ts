export function evaluateDawnstarFlowerDrop(
  harvestedTearsCount: number,
  rng: () => number = Math.random,
  dropRate = 0.3
): number {
  let flowerCount = 0;
  for (let i = 0; i < harvestedTearsCount; i++) {
    if (rng() < dropRate) {
      flowerCount++;
    }
  }
  return flowerCount;
}
