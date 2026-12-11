import type {
  GambitConditionNode,
  GambitScriptRuleAST,
  GambitHandbookEntry,
  GambitTarget,
  GambitMetric,
  GambitOperator,
  GambitCombinator,
  ActionType,
  GambitContext
} from './types';

export const GAMBIT_HANDBOOK: GambitHandbookEntry[] = [
  // Targets
  { tag: '[TARGET:SELF]', category: 'target', description: '鎖定自身狀態為判定目標', example: '[TARGET:SELF] [HP% < 30]' },
  { tag: '[TARGET:ENEMY]', category: 'target', description: '鎖定敵方整體或主目標', example: '[TARGET:ENEMY] [STATUS HAS burn]' },
  { tag: '[TARGET:ALLY_LOWEST]', category: 'target', description: '鎖定隊伍中當前生命百分比最低的隊友', example: '[TARGET:ALLY_LOWEST] [HP% < 40]' },
  { tag: '[TARGET:VANGUARD]', category: 'target', description: '鎖定隊伍前衛承傷者', example: '[TARGET:VANGUARD] [HP% < 50]' },
  { tag: '[TARGET:POOL]', category: 'target', description: '鎖定全域代幣池環境與敵人數量', example: '[TARGET:POOL] [INITIATIVE >= 1]' },

  // Metrics
  { tag: '[HP% < X]', category: 'metric', description: '目標生命值百分比比較 (支援 <, <=, ==, >=, >)', example: '[HP% < 25]' },
  { tag: '[MP% < X]', category: 'metric', description: '目標魔力值百分比比較', example: '[MP% > 20]' },
  { tag: '[STATUS HAS X]', category: 'metric', description: '目標處於特定異常狀態 (如 poison, burn, stun, lethal_toxic, petrify)', example: '[STATUS HAS lethal_toxic]' },
  { tag: '[STATUS NOT_HAS X]', category: 'metric', description: '目標未處於特定狀態', example: '[STATUS NOT_HAS buff_shield]' },
  { tag: '[ENEMY_COUNT > X]', category: 'metric', description: '戰場存活敵人數量', example: '[ENEMY_COUNT >= 2]' },
  { tag: '[INITIATIVE >= X]', category: 'metric', description: '戰場搶攻敵人數量', example: '[INITIATIVE >= 1]' },
  { tag: '[ALWAYS]', category: 'metric', description: '無條件常駐觸發', example: '[ALWAYS]' },

  // Combinators
  { tag: '[AND]', category: 'combinator', description: '邏輯且 (前後所有條件皆需成立)', example: '[TARGET:SELF] [HP% < 50] [AND] [STATUS HAS poison]' },
  { tag: '[OR]', category: 'combinator', description: '邏輯或 (任一條件成立即觸發)', example: '[TARGET:SELF] [HP% < 20] [OR] [TARGET:VANGUARD] [HP% < 30]' },

  // Actions
  { tag: '[ACTION:SKILL:skillId]', category: 'action', description: '釋放指定技能', example: '[ACTION:SKILL:SK30102]' },
  { tag: '[ACTION:DEFEND]', category: 'action', description: '採取防禦姿態', example: '[ACTION:DEFEND]' },
  { tag: '[ACTION:WAIT]', category: 'action', description: '保持觀望保留體力', example: '[ACTION:WAIT]' }
];

export interface CompileResult {
  valid: boolean;
  errors: string[];
  ast?: GambitScriptRuleAST;
}

export class GambitDSLCompiler {
  /**
   * Compiles a tag expression string into a structured GambitScriptRuleAST.
   * Format: `[CONDITIONS...] [->|->] [ACTION]`
   */
  public static compile(rawInput: string, ruleId: string = `rule_${Date.now()}`): CompileResult {
    const errors: string[] = [];
    const normalized = rawInput.trim();

    if (!normalized) {
      return { valid: false, errors: ['表達式不可為空'] };
    }

    // Split condition part and action part by arrow
    const arrowMatch = normalized.split(/->|->|=>/);
    if (arrowMatch.length !== 2) {
      return { valid: false, errors: ['語法格式錯誤：必須使用 [->] 或 [->] 分隔條件與動作 (例如: [TARGET:SELF] [HP% < 30] -> [ACTION:DEFEND])'] };
    }

    const conditionStr = arrowMatch[0].trim();
    const actionStr = arrowMatch[1].trim();

    // Parse Action
    const actionMatch = actionStr.match(/\[ACTION:(SKILL:[a-zA-Z0-9_]+|DEFEND|WAIT)\]/i);
    if (!actionMatch) {
      return { valid: false, errors: [`無法解析的動作標籤: "${actionStr}"。請使用 [ACTION:SKILL:技能ID]、[ACTION:DEFEND] 或 [ACTION:WAIT]`] };
    }

    let actionType: ActionType = 'wait';
    let skillId: string | undefined;

    const actionVal = actionMatch[1].toUpperCase();
    if (actionVal.startsWith('SKILL:')) {
      actionType = 'cast_skill';
      skillId = actionMatch[1].slice(6); // keep original case
    } else if (actionVal === 'DEFEND') {
      actionType = 'defend';
    } else if (actionVal === 'WAIT') {
      actionType = 'wait';
    }

    // Parse Conditions & Combinator
    let combinator: GambitCombinator = 'AND';
    if (conditionStr.includes('[OR]')) {
      combinator = 'OR';
    }

    const rawTagBlocks = conditionStr.match(/\[[^\]]+\]/g) || [];
    const conditionNodes: GambitConditionNode[] = [];
    let currentTarget: GambitTarget = 'SELF';

    for (const rawTag of rawTagBlocks) {
      const tagContent = rawTag.slice(1, -1).trim();

      if (tagContent === 'AND' || tagContent === 'OR') {
        continue;
      }

      // Check Target tag
      if (tagContent.startsWith('TARGET:')) {
        const targetVal = tagContent.slice(7).toUpperCase();
        if (targetVal === 'SELF' || targetVal === 'ENEMY' || targetVal === 'ALLY_LOWEST' || targetVal === 'VANGUARD' || targetVal === 'POOL') {
          currentTarget = (targetVal === 'ALLY_LOWEST' ? 'ALLY_LOWEST_HP' : targetVal) as GambitTarget;
        } else {
          errors.push(`無效的目標標籤: [${tagContent}]。可用: [TARGET:SELF], [TARGET:ENEMY], [TARGET:ALLY_LOWEST], [TARGET:VANGUARD], [TARGET:POOL]`);
        }
        continue;
      }

      // Check Metric tags
      if (tagContent === 'ALWAYS') {
        conditionNodes.push({
          target: 'SELF',
          metric: 'ALWAYS',
          operator: 'ALWAYS',
          value: 0
        });
        continue;
      }

      // HP% < 30
      const hpMatch = tagContent.match(/^HP%\s*(<|<=|==|!=|>=|>)\s*(\d+)$/i);
      if (hpMatch) {
        conditionNodes.push({
          target: currentTarget,
          metric: 'HP_PCT',
          operator: hpMatch[1] as GambitOperator,
          value: parseInt(hpMatch[2], 10)
        });
        continue;
      }

      // MP% < 30
      const mpMatch = tagContent.match(/^MP%\s*(<|<=|==|!=|>=|>)\s*(\d+)$/i);
      if (mpMatch) {
        conditionNodes.push({
          target: currentTarget,
          metric: 'MP_PCT',
          operator: mpMatch[1] as GambitOperator,
          value: parseInt(mpMatch[2], 10)
        });
        continue;
      }

      // STATUS HAS poison / STATUS NOT_HAS stun
      const statusMatch = tagContent.match(/^STATUS\s*(HAS|NOT_HAS)\s*([a-zA-Z0-9_]+)$/i);
      if (statusMatch) {
        conditionNodes.push({
          target: currentTarget,
          metric: 'STATUS',
          operator: statusMatch[1].toUpperCase() as GambitOperator,
          value: statusMatch[2].toLowerCase()
        });
        continue;
      }

      // ENEMY_COUNT >= 2
      const enemyCountMatch = tagContent.match(/^ENEMY_COUNT\s*(<|<=|==|!=|>=|>)\s*(\d+)$/i);
      if (enemyCountMatch) {
        conditionNodes.push({
          target: 'POOL',
          metric: 'ENEMY_COUNT',
          operator: enemyCountMatch[1] as GambitOperator,
          value: parseInt(enemyCountMatch[2], 10)
        });
        continue;
      }

      // INITIATIVE >= 1
      const initMatch = tagContent.match(/^INITIATIVE\s*(<|<=|==|!=|>=|>)\s*(\d+)$/i);
      if (initMatch) {
        conditionNodes.push({
          target: 'POOL',
          metric: 'INITIATIVE_COUNT',
          operator: initMatch[1] as GambitOperator,
          value: parseInt(initMatch[2], 10)
        });
        continue;
      }

      errors.push(`無法識別的條件標籤: [${tagContent}]。請參考標籤手冊語法。`);
    }

    if (conditionNodes.length === 0 && errors.length === 0) {
      errors.push('條件區段必須包含至少一個有效條件或 [ALWAYS]');
    }

    if (errors.length > 0) {
      return { valid: false, errors };
    }

    return {
      valid: true,
      errors: [],
      ast: {
        id: ruleId,
        conditions: conditionNodes,
        combinator,
        actionType,
        skillId,
        rawExpression: normalized
      }
    };
  }

  /**
   * Evaluates a compiled AST against the current GambitContext and active status ailments.
   */
  public static evaluateAST(
    ast: GambitScriptRuleAST,
    ctx: GambitContext,
    activeAilments: { self: string[]; target: string[]; vanguard: string[] } = { self: [], target: [], vanguard: [] }
  ): boolean {
    if (ast.conditions.length === 0) return false;

    const results: boolean[] = [];

    for (const cond of ast.conditions) {
      if (cond.metric === 'ALWAYS') {
        results.push(true);
        continue;
      }

      if (cond.metric === 'HP_PCT') {
        let val = ctx.selfHpPercent;
        if (cond.target === 'ALLY_LOWEST_HP') val = ctx.teammateMinHpPercent;
        else if (cond.target === 'VANGUARD') val = ctx.vanguardHpPercent ?? 100;

        results.push(this.compareNumeric(val, cond.operator, Number(cond.value)));
        continue;
      }

      if (cond.metric === 'MP_PCT') {
        results.push(this.compareNumeric(ctx.selfMpPercent, cond.operator, Number(cond.value)));
        continue;
      }

      if (cond.metric === 'ENEMY_COUNT') {
        results.push(this.compareNumeric(ctx.enemyCount, cond.operator, Number(cond.value)));
        continue;
      }

      if (cond.metric === 'INITIATIVE_COUNT') {
        results.push(this.compareNumeric(ctx.initiativeEnemyCount ?? 0, cond.operator, Number(cond.value)));
        continue;
      }

      if (cond.metric === 'STATUS') {
        const ailmentList = cond.target === 'VANGUARD' ? activeAilments.vanguard : cond.target === 'TARGET' ? activeAilments.target : activeAilments.self;
        const hasAilment = ailmentList.includes(String(cond.value).toLowerCase());
        results.push(cond.operator === 'HAS' ? hasAilment : !hasAilment);
        continue;
      }
    }

    if (ast.combinator === 'AND') {
      return results.every(Boolean);
    } else {
      return results.some(Boolean);
    }
  }

  private static compareNumeric(actual: number, op: GambitOperator, target: number): boolean {
    switch (op) {
      case '<': return actual < target;
      case '<=': return actual <= target;
      case '==': return actual === target;
      case '!=': return actual !== target;
      case '>=': return actual >= target;
      case '>': return actual > target;
      default: return false;
    }
  }
}
