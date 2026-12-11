export interface PoolState {
  activeHostileCount: number;
  activeResourceCount: number;
  remainingTicksInPhase: number;
  isGoalCompleted: boolean;
}

export class PoolClearIncidentEvaluator {
  public static shouldTriggerIncident(state: PoolState): boolean {
    return state.isGoalCompleted &&
           state.activeHostileCount === 0 &&
           state.activeResourceCount === 0 &&
           state.remainingTicksInPhase > 0;
  }
}
