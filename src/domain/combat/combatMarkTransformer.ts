export type CombatActionType = 'absorb' | 'heal' | 'fatal_damage';

export interface MarkOutput {
  readonly markKey: 'endurance' | 'mercy' | 'might';
  readonly count: number;
}

export function transformCombatToMarks(
  role: string,
  actionType: CombatActionType,
  value: number
): MarkOutput {
  if (actionType === 'absorb' && (role === 'vanguard' || role === 'tank')) {
    return { markKey: 'endurance', count: Math.max(1, Math.floor(value / 50)) };
  }
  if (actionType === 'heal' && (role === 'support' || role === 'healer')) {
    return { markKey: 'mercy', count: Math.max(1, Math.floor(value / 40)) };
  }
  return { markKey: 'might', count: Math.max(1, Math.floor(value / 100)) };
}
