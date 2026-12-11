import type { TacticalAction } from './tacticsValidator';

export interface TacticalSkill { readonly id: string; readonly cost: number; readonly actionTags: readonly TacticalAction[]; }
export interface ActionExecutionResult { readonly executedSkillIds: readonly string[]; readonly remainingGauge: number; readonly isIdle: boolean; }

export function consumeActionGauge(capacity: number, action: TacticalAction, skills: readonly TacticalSkill[], gaugeModifier: number = 0): ActionExecutionResult {
  const matching = skills.filter(s => s.actionTags.includes(action));
  if (matching.length === 0) return { executedSkillIds: [], remainingGauge: capacity, isIdle: true };
  const executed: string[] = [];
  let remaining = capacity;
  for (const s of matching) {
    const cost = Math.max(1, Math.floor(s.cost * (1 + gaugeModifier)));
    if (remaining >= cost) {
      remaining -= cost;
      executed.push(s.id);
    }
  }
  return { executedSkillIds: executed, remainingGauge: remaining, isIdle: executed.length === 0 };
}
