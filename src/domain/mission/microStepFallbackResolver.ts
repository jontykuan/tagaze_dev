import type { MasterSkill } from '../../data/skills';
import type { TacticalAction } from './tacticsValidator';
import { ThresholdEvaluator, type ThresholdContext } from '../skill/thresholdEvaluator';

export interface ExecutableSkillResolution {
  readonly id: string; readonly name: string; readonly agCost: number;
  readonly mpCost: number; readonly isFallback: boolean; readonly skillDef?: MasterSkill;
}

export interface SkillResolutionOptions {
  allowFallback?: boolean;
  thresholdContext?: ThresholdContext;
}

export function resolveExecutableOrFallbackSkill(
  candidates: readonly MasterSkill[],
  remainingAg: number,
  currentMp: number,
  action: TacticalAction,
  options?: SkillResolutionOptions
): ExecutableSkillResolution | null {
  for (const s of candidates) {
    const ag = s.costs?.baseAgCost ?? s.baseAgCost ?? s.avCost ?? 15;
    const mp = s.costs?.mpCost ?? s.mpCost ?? 0;
    if (ag <= remainingAg && mp <= currentMp) {
      if (options?.thresholdContext && (s as any).threshold) {
        if (!ThresholdEvaluator.evaluate((s as any).threshold, options.thresholdContext)) {
          continue;
        }
      }
      return { id: s.id, name: s.name, agCost: ag, mpCost: mp, isFallback: false, skillDef: s };
    }
  }
  if (options?.allowFallback === false) {
    return null;
  }
  return { id: `sk_fallback_${action}`, name: `[行動]`, agCost: 10, mpCost: 0, isFallback: true };
}
