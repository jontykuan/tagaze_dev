export interface ThreatUnit { readonly id: string; readonly isAlive: boolean; readonly isTargeted: boolean; }
export interface InterferenceResult { readonly isInterfered: boolean; }

export function evaluateWorkInterference(enemies: readonly ThreatUnit[]): InterferenceResult {
  const hasUntargeted = enemies.some(e => e.isAlive && !e.isTargeted);
  return { isInterfered: hasUntargeted };
}
