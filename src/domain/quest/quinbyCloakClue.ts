export type CloakColorChoice = 'green' | 'purple' | 'gray';

export interface CloakClueEvaluation {
  isCorrect: boolean;
  rewardMultiplier: number;
}

export function evaluateQuinbyCloakClue(choice: CloakColorChoice): CloakClueEvaluation {
  const isCorrect = choice === 'green';
  return {
    isCorrect,
    rewardMultiplier: isCorrect ? 1.0 : 0.7
  };
}
