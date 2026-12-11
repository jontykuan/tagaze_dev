export interface MitigationResult {
  readonly finalDamage: number;
  readonly absorbedDamage: number;
}

export function resolveMitigationPipeline(
  rawAttack: number,
  flatArmor: number,
  resistance: number,
  reductionRates: readonly number[]
): MitigationResult {
  const afterArmor = Math.max(1, rawAttack - flatArmor);
  const afterResist = afterArmor * (100 / (100 + Math.max(0, resistance)));
  const finalMult = reductionRates.reduce((acc, r) => acc * (1 - r), 1);
  const finalDamage = Math.max(1, Math.round(afterResist * finalMult));
  return { finalDamage, absorbedDamage: Math.max(0, rawAttack - finalDamage) };
}
