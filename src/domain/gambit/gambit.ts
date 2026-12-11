import type {
  Skill,
  SkillSlotConfig,
  ShortcutRule,
  PresetId,
  GambitPreset,
  GambitContext,
  GambitEvaluationResult
} from './types';

export const PRESET_GAMBITS: Record<PresetId, GambitPreset> = {
  damage_first: {
    id: 'damage_first',
    name: '傷害優先',
    rules: [
      { subject: 'self_hp', operator: 'less_than', threshold: 20, thenAction: 'defend' },
      { subject: 'always', operator: 'always', threshold: 0, thenAction: 'cast_skill' }
    ]
  },
  defense_first: {
    id: 'defense_first',
    name: '防禦優先',
    rules: [
      { subject: 'enemy_count', operator: 'greater_than', threshold: 1, thenAction: 'cast_skill', skillId: 'sk_taunt' },
      { subject: 'self_hp', operator: 'less_than', threshold: 50, thenAction: 'defend' },
      { subject: 'always', operator: 'always', threshold: 0, thenAction: 'cast_skill' }
    ]
  },
  support_first: {
    id: 'support_first',
    name: '輔助優先',
    rules: [
      { subject: 'self_hp', operator: 'less_than', threshold: 30, thenAction: 'cast_skill', skillId: 'sk_heal' },
      { subject: 'teammate_min_hp', operator: 'less_than', threshold: 40, thenAction: 'cast_skill', skillId: 'sk_heal' },
      { subject: 'always', operator: 'always', threshold: 0, thenAction: 'cast_skill' }
    ]
  },
  task_first: {
    id: 'task_first',
    name: '任務優先',
    rules: [
      { subject: 'self_mp', operator: 'greater_than', threshold: 20, thenAction: 'cast_skill', skillId: 'sk_gather' },
      { subject: 'self_hp', operator: 'less_than', threshold: 25, thenAction: 'defend' },
      { subject: 'always', operator: 'always', threshold: 0, thenAction: 'cast_skill' }
    ]
  }
};

export function createSkillSlotConfig(): SkillSlotConfig {
  return {
    activeSkills: [],
    passiveSkills: [],
    gambitRules: []
  };
}

export function equipSkill(config: SkillSlotConfig, skill: Skill): SkillSlotConfig {
  if (skill.type === 'active') {
    if (config.activeSkills.length >= 4) {
      throw new Error('Active skill slots are full (Max 4).');
    }
    if (config.activeSkills.some((s) => s.id === skill.id)) return config;
    return { ...config, activeSkills: [...config.activeSkills, skill] };
  } else {
    if (config.passiveSkills.length >= 4) {
      throw new Error('Passive skill slots are full (Max 4).');
    }
    if (config.passiveSkills.some((s) => s.id === skill.id)) return config;
    return { ...config, passiveSkills: [...config.passiveSkills, skill] };
  }
}

export function applyPresetGambit(config: SkillSlotConfig, presetId: PresetId): SkillSlotConfig {
  const preset = PRESET_GAMBITS[presetId];
  if (!preset) throw new Error(`Unknown preset Gambit: ${presetId}`);

  const rules: ShortcutRule[] = preset.rules.map((r, idx) => ({
    id: `rule_${presetId}_${idx}`,
    ...r
  }));

  return {
    ...config,
    presetId,
    gambitRules: rules
  };
}

export function addGambitRule(config: SkillSlotConfig, ruleInput: Omit<ShortcutRule, 'id'>): SkillSlotConfig {
  if (config.gambitRules.length >= 8) {
    throw new Error('Gambit rules limit reached (Max 8).');
  }

  const newRule: ShortcutRule = {
    id: `rule_${Date.now()}_${config.gambitRules.length}`,
    ...ruleInput
  };

  return {
    ...config,
    gambitRules: [...config.gambitRules, newRule]
  };
}

export function evaluateGambitRules(config: SkillSlotConfig, ctx: GambitContext): GambitEvaluationResult {
  for (const rule of config.gambitRules) {
    let matches = false;
    let subjectText = '';

    switch (rule.subject) {
      case 'self_hp':
        subjectText = '自身 HP';
        matches = rule.operator === 'less_than' ? ctx.selfHpPercent < rule.threshold : ctx.selfHpPercent > rule.threshold;
        break;
      case 'self_mp':
        subjectText = '自身 MP';
        matches = rule.operator === 'less_than' ? ctx.selfMpPercent < rule.threshold : ctx.selfMpPercent > rule.threshold;
        break;
      case 'teammate_min_hp':
        subjectText = '隊友最低 HP';
        matches = rule.operator === 'less_than' ? ctx.teammateMinHpPercent < rule.threshold : ctx.teammateMinHpPercent > rule.threshold;
        break;
      case 'vanguard_hp':
        subjectText = '前衛 HP';
        matches = rule.operator === 'less_than' ? (ctx.vanguardHpPercent || 100) < rule.threshold : (ctx.vanguardHpPercent || 100) > rule.threshold;
        break;
      case 'enemy_count':
        subjectText = '敵人數量';
        matches = rule.operator === 'greater_than' ? ctx.enemyCount > rule.threshold : ctx.enemyCount === rule.threshold;
        break;
      case 'enemy_initiative_count':
        subjectText = '帶先攻敵人數量';
        const initCount = ctx.initiativeEnemyCount || 0;
        matches = rule.operator === 'greater_than' ? initCount > rule.threshold : initCount >= rule.threshold;
        break;
      case 'has_negative_environment':
        subjectText = '存在負面環境';
        matches = !!ctx.hasNegativeEnvironment;
        break;
      case 'has_revealed_resource':
        subjectText = '存在已揭露資源';
        matches = (ctx.revealedResourceCount || 0) > 0;
        break;
      case 'always':
        subjectText = '任何情況';
        matches = true;
        break;
    }

    if (matches) {
      const skillName = config.activeSkills.find((s) => s.id === rule.skillId)?.name || rule.skillId || '預設招式';
      const actionDesc = rule.thenAction === 'cast_skill' ? `發動《${skillName}》` : rule.thenAction === 'defend' ? '進行防禦' : '等待';

      const opText = rule.operator === 'less_than' ? '<' : rule.operator === 'greater_than' ? '>' : rule.operator === 'equals' ? '=' : '';
      const conditionDesc = rule.subject === 'always' ? '如果 [常駐執行]' : `如果 [${subjectText} ${opText} ${rule.threshold}%]`;

      return {
        ruleId: rule.id,
        actionType: rule.thenAction,
        skillId: rule.skillId,
        justification: `【捷徑條件觸發】${conditionDesc} -> 則 [${actionDesc}]`
      };
    }
  }

  return {
    ruleId: 'default_fallback',
    actionType: 'wait',
    justification: '【捷徑條件】無符合條件，進行觀望'
  };
}
