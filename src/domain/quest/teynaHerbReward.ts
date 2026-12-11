export interface TeynaRewardYield {
  silver: number;
  exp: number;
  rep: number;
  itemId: string;
}

export function evaluateTeynaHerbReward(repeatCount: number): TeynaRewardYield {
  if (repeatCount === 0) {
    return { silver: 1200, exp: 300, rep: 3, itemId: 'CS21001' };
  }
  return { silver: 300, exp: 80, rep: 1, itemId: 'CS11001' };
}
