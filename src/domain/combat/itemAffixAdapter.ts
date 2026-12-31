import type { MasterItem } from '../../data/items';
import type { JobRole } from '../engine/types';
import { aggregateAttackAffixes, type CombatAffix } from './affixRegistry';
import { SmoothMitigation } from './smoothMitigation';
import {
  calculatePierceAndMagicDamage,
  calculateSlashAndBluntDamage,
  type AttackerStats
} from './spectrumDamageCalculator';
import { resolveDefenseFromSpectrum, type ResolvedDefense } from './spectrumDefenseResolver';

/** STANDARDS.md 5.2 smooth mitigation constants */
export const PHYSICAL_MITIGATION_K = 4000;
export const MAGICAL_MITIGATION_K = 1000;

export function extractCombatAffixesFromItems(items: readonly MasterItem[]): CombatAffix[] {
  const affixes: CombatAffix[] = [];
  for (const item of items) {
    if (typeof item.baseAtk === 'number' && item.baseAtk > 0) {
      affixes.push({ type: 'FLAT_ATTACK', value: item.baseAtk });
    }
    if (typeof item.baseDef === 'number' && item.baseDef > 0) {
      affixes.push({ type: 'FLAT_ARMOR', value: item.baseDef });
    }
    const critBonus = item.advancedModifiers?.critBonus;
    if (typeof critBonus === 'number' && critBonus > 0) {
      affixes.push({ type: 'INC_PHYSICAL_DMG', value: critBonus });
    }
  }
  return affixes;
}

export function resolveParticipantDefense(items: readonly MasterItem[]): ResolvedDefense {
  let def = 0;
  let mdef = 0;
  for (const item of items) {
    const resolved = resolveDefenseFromSpectrum(item);
    def += resolved.def;
    mdef += resolved.mdef;
  }
  return { def, mdef };
}

export function applySmoothMitigation(
  rawAttack: number,
  defense: number,
  kind: 'physical' | 'magical'
): number {
  const k = kind === 'magical' ? MAGICAL_MITIGATION_K : PHYSICAL_MITIGATION_K;
  return SmoothMitigation.calculate(rawAttack, defense, k).finalDamage;
}

export interface SpectrumCombatInput {
  baseAttack: number;
  usePrecomputedAttack?: boolean;
  role: JobRole;
  stats: AttackerStats;
  equippedItems: readonly MasterItem[];
  targetDef?: number;
  targetMdef?: number;
  skillBonus?: number;
}

function defaultSpectrumForRole(role: JobRole): { S: number; B: number; P: number; M: number } {
  if (role === 'guerrilla') return { S: 0, B: 0, P: 100, M: 0 };
  if (role === 'rearguard' || role === 'aider' || role === 'support') return { S: 0, B: 0, P: 0, M: 100 };
  return { S: 100, B: 0, P: 0, M: 0 };
}

export function resolveSpectrumCombatDamage(input: SpectrumCombatInput): number {
  const target = { def: Math.max(0, input.targetDef ?? 0), mdef: Math.max(0, input.targetMdef ?? 0) };
  const primaryWeapon = input.equippedItems.find((i) => i.itemType === 'WEAPON' && i.damageSpectrum);
  const spectrum = primaryWeapon?.damageSpectrum ?? defaultSpectrumForRole(input.role);
  const isPureMagic = spectrum.M > 0 && spectrum.S === 0 && spectrum.B === 0 && spectrum.P === 0;

  if (input.equippedItems.length === 0 && input.usePrecomputedAttack) {
    return applySmoothMitigation(
      input.baseAttack + (input.skillBonus ?? 0),
      isPureMagic ? target.mdef : target.def,
      isPureMagic ? 'magical' : 'physical'
    );
  }

  const affixes = extractCombatAffixesFromItems(input.equippedItems);
  const weaponBase = primaryWeapon && !primaryWeapon.baseAtk ? (primaryWeapon.baseValue ?? 0) : 0;
  const aggregatedBase = aggregateAttackAffixes(weaponBase + (input.skillBonus ?? 0), affixes);

  const sb = calculateSlashAndBluntDamage(aggregatedBase, spectrum, input.stats, target, 1.0);
  const pm = calculatePierceAndMagicDamage(aggregatedBase, spectrum, input.stats, target, 1.0);
  const combinedSpectrum = sb.slashDamage + sb.bluntDamage + pm.pierceDamage + pm.magicDamage;

  if (combinedSpectrum > 0) {
    return Math.max(1, combinedSpectrum);
  }
  return applySmoothMitigation(
    Math.max(1, aggregatedBase),
    isPureMagic ? target.mdef : target.def,
    isPureMagic ? 'magical' : 'physical'
  );
}
