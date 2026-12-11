export interface DuelSettlement {
  silverReward: number;
  expReward: number;
  nextActId: string;
}

export function evaluateGermienDuelResult(
  playerWon: boolean,
  baseSilver: number,
  baseExp: number
): DuelSettlement {
  const multiplier = playerWon ? 1.0 : 0.5;
  return {
    silverReward: Math.floor(baseSilver * multiplier),
    expReward: Math.floor(baseExp * multiplier),
    nextActId: 'act_10101_13a'
  };
}
