import type { SkillDamageEffect } from '../../data/skills';
import type { AttributeKey } from '../character/types';

export interface DamageExecutionResult {
  readonly totalDamage: number;
  readonly spectrum: { S: number; B: number; P: number; M: number };
}

export interface DamageExecutionContext {
  targetRace?: string;
  targetElement?: string;
  targetDefHigher?: boolean;
  targetPreemptive?: boolean;
  targetHpLt50?: boolean;
}

export function executeSkillDamage(
  effect: SkillDamageEffect, stats: Record<AttributeKey, number>, baseAtk: number, context?: DamageExecutionContext
): DamageExecutionResult {
  const statVal = (stats[effect.scaling.primaryStat] || 0) + (effect.scaling.secondaryStat ? (stats[effect.scaling.secondaryStat] || 0) * 0.5 : 0);
  let mult = effect.scaling.multiplier;
  if (effect.conditionalMultiplier && context) {
    const cm = effect.conditionalMultiplier;
    let match = false;
    if (cm.condition === 'target_race' && cm.targetRaces && context.targetRace) {
      match = cm.targetRaces.includes(context.targetRace);
    } else if (cm.condition === 'target_element' && cm.targetElements && context.targetElement) {
      match = cm.targetElements.includes(context.targetElement);
    } else if (cm.condition === 'target_def_higher' && context.targetDefHigher) {
      match = true;
    } else if (cm.condition === 'target_preemptive' && context.targetPreemptive) {
      match = true;
    } else if (cm.condition === 'target_hp_lt_50' && context.targetHpLt50) {
      match = true;
    }
    if (match) mult *= cm.factor;
  }
  const totalDamage = Math.max(1, Math.round(((baseAtk + statVal) * mult) + (effect.scaling.baseValue || 0)));
  const spec = effect.sbpmMode.mode === 'fixed' ? effect.sbpmMode.spectrum : { S: 1, B: 0, P: 0, M: 0 };
  return { totalDamage, spectrum: { S: totalDamage * spec.S, B: totalDamage * spec.B, P: totalDamage * spec.P, M: totalDamage * spec.M } };
}
