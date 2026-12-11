export type AffixType = 'FLAT_ATTACK' | 'INC_PHYSICAL_DMG' | 'FLAT_ARMOR' | 'REDUCE_DMG';

export interface CombatAffix {
  readonly type: AffixType;
  readonly value: number;
}

export function aggregateAttackAffixes(baseAttack: number, affixes: readonly CombatAffix[]): number {
  const flat = affixes.filter(a => a.type === 'FLAT_ATTACK').reduce((s, a) => s + a.value, 0);
  const inc = affixes.filter(a => a.type === 'INC_PHYSICAL_DMG').reduce((s, a) => s + a.value, 0);
  return Math.round((baseAttack + flat) * (1 + inc));
}

export function extractDamageReductionRates(affixes: readonly CombatAffix[]): number[] {
  return affixes.filter(a => a.type === 'REDUCE_DMG').map(a => a.value);
}
