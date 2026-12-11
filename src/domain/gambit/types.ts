export type SkillType = 'active' | 'passive';

export interface Skill {
  id: string;
  name: string;
  type: SkillType;
  category: 'attack' | 'defense' | 'support' | 'gather' | 'recon';
}

export type SubjectType =
  | 'self_hp'
  | 'self_mp'
  | 'teammate_min_hp'
  | 'vanguard_hp'
  | 'enemy_count'
  | 'enemy_initiative_count'
  | 'has_negative_environment'
  | 'has_revealed_resource'
  | 'always';

export type OperatorType = 'less_than' | 'greater_than' | 'equals' | 'always';

export type ActionType = 'cast_skill' | 'defend' | 'wait';

// iOS Shortcuts-style IF-THEN block structure
export interface ShortcutRule {
  id: string;
  subject: SubjectType;
  operator: OperatorType;
  threshold: number; // e.g. 30 for 30% or count
  thenAction: ActionType;
  skillId?: string;
}

export type PresetId = 'damage_first' | 'defense_first' | 'support_first' | 'task_first';

export interface GambitPreset {
  id: PresetId;
  name: string;
  rules: Omit<ShortcutRule, 'id'>[];
}

export interface SkillSlotConfig {
  activeSkills: Skill[];
  passiveSkills: Skill[];
  gambitRules: ShortcutRule[];
  presetId?: PresetId;
}

export interface GambitContext {
  selfHpPercent: number;
  selfMpPercent: number;
  enemyCount: number;
  initiativeEnemyCount?: number;
  teammateMinHpPercent: number;
  vanguardHpPercent?: number;
  hasNegativeEnvironment?: boolean;
  revealedResourceCount?: number;
}

export interface GambitEvaluationResult {
  ruleId: string;
  actionType: ActionType;
  skillId?: string;
  justification: string;
}

// === Tag-based Gambit DSL AST ===
export type GambitTarget = 'SELF' | 'TARGET' | 'ALLY_LOWEST_HP' | 'VANGUARD' | 'POOL';
export type GambitMetric = 'HP_PCT' | 'MP_PCT' | 'STATUS' | 'ENEMY_COUNT' | 'INITIATIVE_COUNT' | 'HAS_RESOURCE' | 'ALWAYS';
export type GambitOperator = '<' | '<=' | '==' | '!=' | '>=' | '>' | 'HAS' | 'NOT_HAS' | 'ALWAYS';
export type GambitCombinator = 'AND' | 'OR';

export interface GambitConditionNode {
  target: GambitTarget;
  metric: GambitMetric;
  operator: GambitOperator;
  value: string | number;
}

export interface GambitScriptRuleAST {
  id: string;
  conditions: GambitConditionNode[];
  combinator: GambitCombinator;
  actionType: ActionType;
  skillId?: string;
  rawExpression: string;
}

export interface GambitHandbookEntry {
  tag: string;
  category: 'target' | 'metric' | 'operator' | 'combinator' | 'action';
  description: string;
  example: string;
}
