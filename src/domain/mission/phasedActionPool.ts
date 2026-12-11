export interface PhasedPoolState<T> { phaseId: string; all: T[]; remaining: T[]; }

export class PhasedActionPool {
  public static init<T>(phaseId: string, actions: T[]): PhasedPoolState<T> {
    return { phaseId, all: [...actions], remaining: [...actions] };
  }

  public static sampleNext<T>(s: PhasedPoolState<T>, rng: () => number = Math.random): { action: T; next: PhasedPoolState<T>; didReset: boolean } {
    const needReset = s.remaining.length === 0;
    const cur = needReset ? [...s.all] : s.remaining;
    const idx = Math.floor(rng() * cur.length);
    const action = cur[idx];
    return { action, next: { ...s, remaining: cur.filter((_, i) => i !== idx) }, didReset: needReset };
  }
}
