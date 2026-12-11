export interface AttackerStats { STR?: number; DEX?: number; AGI?: number; INT?: number; SPR?: number; LUK?: number; }
export interface TargetDefense { def: number; mdef?: number; vit?: number; spr?: number; }

export function calculateSlashAndBluntDamage(
  baseValue: number,
  spectrum: { S?: number; B?: number },
  stats: AttackerStats,
  target: TargetDefense,
  skillMult: number = 1.0
): { slashDamage: number; bluntDamage: number } {
  const sAtk = (stats.STR || 0) + Math.floor((stats.DEX || 0) / 5) + Math.floor((stats.LUK || 0) / 5);
  const rawS = (baseValue * ((spectrum.S || 0) / 100) + sAtk) * skillMult;
  const sDmg = spectrum.S ? Math.max(0, Math.floor(rawS * (4000 / (4000 + target.def)) - (target.vit || 0) * 0.5)) : 0;

  const bAtk = (stats.STR || 0) * 1.25 + Math.floor((stats.LUK || 0) / 5);
  const rawB = (baseValue * ((spectrum.B || 0) / 100) + bAtk) * skillMult;
  const effDef = target.def * 0.75;
  const bDmg = spectrum.B ? Math.max(0, Math.floor(rawB * (4000 / (4000 + effDef)) - (target.vit || 0) * 0.2)) : 0;

  return { slashDamage: sDmg, bluntDamage: bDmg };
}

export function calculatePierceAndMagicDamage(
  baseValue: number,
  spectrum: { P?: number; M?: number },
  stats: AttackerStats,
  target: TargetDefense,
  skillMult: number = 1.0,
  extMult: number = 1.0,
  flatAdd: number = 0
): { pierceDamage: number; magicDamage: number; totalDamage: number } {
  const pAtk = (stats.DEX || 0) * 1.1 + Math.floor((stats.AGI || 0) / 4) + Math.floor((stats.LUK || 0) / 5);
  const rawP = (baseValue * ((spectrum.P || 0) / 100) + pAtk) * skillMult;
  const pDmg = spectrum.P ? Math.max(0, Math.floor((rawP - target.def * 0.5) * (4000 / (4000 + target.def * 0.5)))) : 0;

  const mAtk = (stats.INT || 0) * 1.2 + (stats.SPR || 0) * 0.4 + Math.floor((stats.LUK || 0) / 5);
  const rawM = (baseValue * ((spectrum.M || 0) / 100) + mAtk) * skillMult;
  const mDmg = spectrum.M ? Math.max(0, Math.floor(rawM * (1000 / (1000 + (target.mdef || 0))) - (target.spr || 0) * 0.5)) : 0;

  const total = Math.max(1, Math.floor((pDmg + mDmg) * extMult) + flatAdd);
  return { pierceDamage: pDmg, magicDamage: mDmg, totalDamage: total };
}
