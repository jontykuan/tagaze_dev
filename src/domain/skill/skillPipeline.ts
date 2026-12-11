export type ActionCategory = 'support' | 'scout' | 'counter' | 'work' | 'search' | 'combat';
export interface SkillCandidate { id: string; category: ActionCategory; costMp: number; gaugeCost: number; }
export interface SkillPipelineCtx { hasStatusRestriction: boolean; actionCategory: ActionCategory; thresholdPassed: boolean; actionGauge: number; maxActionGauge?: number; effectiveGaugeCost?: number; currentMp: number; hasValidTarget: boolean; microStepEnabled?: boolean; }
export interface SkillActivationResult { canActivate: boolean; failedStep?: number; newActionGauge?: number; addedFatigueStacks?: number; }

export class SkillPipeline {
  public static evaluate(skill: SkillCandidate, ctx: SkillPipelineCtx): SkillActivationResult {
    if (ctx.hasStatusRestriction) return { canActivate: false, failedStep: 1 };
    if (ctx.microStepEnabled === false || skill.category !== ctx.actionCategory) return { canActivate: false, failedStep: 2 };
    if (!ctx.thresholdPassed) return { canActivate: false, failedStep: 3 };
    const maxGauge = ctx.maxActionGauge ?? 100;
    if (ctx.actionGauge >= maxGauge) return { canActivate: false, failedStep: 4 };
    if (ctx.currentMp < skill.costMp) return { canActivate: false, failedStep: 5 };
    if (!ctx.hasValidTarget) return { canActivate: false, failedStep: 6 };
    const cost = ctx.effectiveGaugeCost ?? skill.gaugeCost;
    const next = ctx.actionGauge + cost;
    return { canActivate: true, newActionGauge: next, addedFatigueStacks: next > maxGauge ? 1 : 0 };
  }
}
