export interface MitigationResult { finalDamage: number; absorbedDamage: number; enduranceMarks: number; mercyMarks: number; }

export class SmoothMitigation {
  public static calculate(rawAttack: number, defense: number, k: number = 100): MitigationResult {
    const def = Math.max(0, defense);
    const finalDamage = Math.max(1, Math.round(rawAttack * (k / (k + def))));
    const absorbedDamage = Math.max(0, rawAttack - finalDamage);
    const enduranceMarks = Math.floor(absorbedDamage / 30);
    const mercyMarks = Math.floor(absorbedDamage / 50);
    return { finalDamage, absorbedDamage, enduranceMarks, mercyMarks };
  }
}
