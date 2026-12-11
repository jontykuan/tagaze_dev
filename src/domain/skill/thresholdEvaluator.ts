export type SimpleConditionType = 'ALWAYS' | 'SELF_HP_LT' | 'SELF_HP_GT' | 'SELF_MP_GT' | 'TEAMMATE_HP_LT' | 'ALLY_HP_LT' | 'ENEMY_COUNT_GTE' | 'ENEMY_COUNT_GT' | 'HP_BELOW_50' | 'HP_BELOW_25' | 'MP_ABOVE_50' | 'SELF_HAS_ATTACHMENT' | 'SELF_ATTACHMENT_STACK_GTE' | 'SELF_NO_ATTACHMENT' | 'POSITION_HP_LT' | 'POSITION_HP_GT' | 'HOSTILE_COUNT_GTE' | 'CARCASS_COUNT_GTE' | 'MONSTER_COUNT_GTE';
export interface SimpleConditionConfig { type: SimpleConditionType; value?: number; attachmentKey?: string; targetPosition?: 'vanguard' | 'guerrilla' | 'aider' | 'rearguard'; }
export type FormulaLogicOp = 'AND' | 'OR';
export interface ComponentFormulaNode { logicOp?: FormulaLogicOp; combinator?: FormulaLogicOp; metric: 'HP_PCT' | 'MP_PCT' | 'TEAMMATE_HP_PCT' | 'ALLY_HP_MIN_PCT' | 'ENEMY_COUNT' | 'BLANK_TOKEN_COUNT' | 'ENV_TOKEN_COUNT' | 'RESOURCE_TOKEN_COUNT' | 'PROTECTED_HP_PCT' | 'HOSTILE_COUNT' | 'CARCASS_COUNT' | 'MONSTER_COUNT'; op: '<' | '<=' | '==' | '>=' | '>'; value: number; }
export type FormulaMetric = ComponentFormulaNode['metric'];
export type FormulaOperator = ComponentFormulaNode['op'];
export interface PointerFormulaRef { slot: 1 | 2 | 3; }
export type SkillThreshold = SimpleConditionType | SimpleConditionConfig | ComponentFormulaNode | PointerFormulaRef;
export interface ThresholdContext { hpPct?: number;
  selfHpPct?: number; selfMpPct?: number; mpPct?: number; teammateMinHpPct?: number; allyHpMinPct?: number; enemyCount?: number; blankTokenCount?: number; envTokenCount?: number; resourceTokenCount?: number; protectedHpPct?: number; formulaSlots?: Array<ComponentFormulaNode[] | null>; selfAttachments?: Array<{ id: string; name?: string; type?: string; stacks?: number }> | Record<string, number>; partyPositions?: Partial<Record<'vanguard' | 'guerrilla' | 'aider' | 'rearguard', { hpPct?: number } | number>>; hostileCount?: number; carcassCount?: number; monsterCount?: number; }

export interface SlotConditionMatrix { conditions: Array<{ metric: ComponentFormulaNode['metric']; op: ComponentFormulaNode['op']; value: number }>; }

export class ThresholdEvaluator {
  private static evalNode(n: ComponentFormulaNode, ctx: ThresholdContext): boolean {
    const hp = ctx.hpPct ?? ctx.selfHpPct ?? 100;
    const mp = ctx.mpPct ?? ctx.selfMpPct ?? 100;
    const rawVal = n.metric === 'HP_PCT' ? hp : n.metric === 'MP_PCT' ? mp : (n.metric === 'TEAMMATE_HP_PCT' || n.metric === 'ALLY_HP_MIN_PCT') ? (ctx.teammateMinHpPct ?? ctx.allyHpMinPct ?? 100) : n.metric === 'ENEMY_COUNT' ? (ctx.enemyCount ?? 0) : n.metric === 'BLANK_TOKEN_COUNT' ? (ctx.blankTokenCount ?? 0) : n.metric === 'ENV_TOKEN_COUNT' ? (ctx.envTokenCount ?? 0) : n.metric === 'RESOURCE_TOKEN_COUNT' ? (ctx.resourceTokenCount ?? 0) : n.metric === 'PROTECTED_HP_PCT' ? (ctx.protectedHpPct ?? 100) : n.metric === 'HOSTILE_COUNT' ? (ctx.hostileCount ?? ctx.enemyCount ?? 0) : n.metric === 'CARCASS_COUNT' ? (ctx.carcassCount ?? 0) : n.metric === 'MONSTER_COUNT' ? (ctx.monsterCount ?? ctx.enemyCount ?? 0) : 0;
    const v = rawVal ?? 0;
    const ops: Record<string, boolean> = { '<': v < n.value, '<=': v <= n.value, '==': v === n.value, '>=': v >= n.value, '>': v > n.value };
    return ops[n.op] ?? true;
  }

  public static getAttachmentStacks(attachments: any, key?: string): number {
    if (!attachments || !key) return 0;
    if (Array.isArray(attachments)) {
      const match = attachments.find(a => a.id === key || a.name === key || a.type === key);
      return match ? (match.stacks ?? 1) : 0;
    }
    return typeof attachments[key] === 'number' ? attachments[key] : 0;
  }

  public static evaluateMatrix(matrix: SlotConditionMatrix | undefined, ctx: ThresholdContext): boolean {
    if (!matrix || !matrix.conditions || matrix.conditions.length === 0) return true;
    return matrix.conditions.every(c => this.evalNode(c as ComponentFormulaNode, ctx));
  }

  public static evaluate(t: SkillThreshold | undefined, ctx: ThresholdContext): boolean {
    if (!t || t === 'ALWAYS' || (typeof t === 'object' && 'type' in t && t.type === 'ALWAYS')) return true;
    const hp = ctx.hpPct ?? ctx.selfHpPct ?? 100;
    const mp = ctx.mpPct ?? ctx.selfMpPct ?? 100;
    if (typeof t === 'string') {
      return t === 'HP_BELOW_50' ? hp < 50 : t === 'HP_BELOW_25' ? hp < 25 : mp > 50;
    }
    if ('type' in t) {
      const v = t.value ?? 50;
      if (t.type === 'SELF_HP_LT') return hp < v;
      if (t.type === 'SELF_HP_GT') return hp > v;
      if (t.type === 'SELF_MP_GT') return mp > v;
      if (t.type === 'HP_BELOW_25') return hp < 25;
      if (t.type === 'HP_BELOW_50') return hp < 50;
      if (t.type === 'MP_ABOVE_50') return mp > 50;
      if (t.type === 'TEAMMATE_HP_LT') return (ctx.teammateMinHpPct ?? 100) < v;
      if (t.type === 'ENEMY_COUNT_GTE') return (ctx.enemyCount ?? 0) >= v;
      if (t.type === 'SELF_HAS_ATTACHMENT') return ThresholdEvaluator.getAttachmentStacks(ctx.selfAttachments, t.attachmentKey) > 0;
      if (t.type === 'SELF_ATTACHMENT_STACK_GTE') return ThresholdEvaluator.getAttachmentStacks(ctx.selfAttachments, t.attachmentKey) >= v;
      if (t.type === 'SELF_NO_ATTACHMENT') return ThresholdEvaluator.getAttachmentStacks(ctx.selfAttachments, t.attachmentKey) === 0;
      if (t.type === 'POSITION_HP_LT' || t.type === 'POSITION_HP_GT') {
        const p = t.targetPosition || 'vanguard';
        const d = ctx.partyPositions?.[p];
        const hp = typeof d === 'number' ? d : (d?.hpPct ?? 100);
        return t.type === 'POSITION_HP_LT' ? hp < v : hp > v;
      }
      if (t.type === 'HOSTILE_COUNT_GTE') return (ctx.hostileCount ?? ctx.enemyCount ?? 0) >= v;
      if (t.type === 'CARCASS_COUNT_GTE') return (ctx.carcassCount ?? 0) >= v;
      if (t.type === 'MONSTER_COUNT_GTE') return (ctx.monsterCount ?? ctx.enemyCount ?? 0) >= v;
      return true;
    }
    if ('slot' in t) {
      const nodes = ctx.formulaSlots?.[t.slot - 1];
      if (!nodes || nodes.length === 0) return false;
      let acc = this.evalNode(nodes[0], ctx);
      for (let i = 1; i < nodes.length; i++) {
        const cur = this.evalNode(nodes[i], ctx);
        acc = nodes[i].combinator === 'OR' ? (acc || cur) : (acc && cur);
      }
      return acc;
    }
    return this.evalNode(t as ComponentFormulaNode, ctx);
  }
}


export type FormulaEvaluationContext = ThresholdContext;
