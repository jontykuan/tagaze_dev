import { TacticalAction, PartyPosition } from '../domain/mission/tacticsValidator';
import { WeaponType } from './items';
import { AttributeKey } from '../domain/character/types';
import { CanonicalAttachmentId } from './attachments';
import type { CanonicalContributions } from '../domain/mission/contributionEvaluator';

export type SkillCategory = 'attack' | 'defense' | 'support' | 'gather' | 'recon' | 'thief' | 'work';
export type SkillActivation = 'active' | 'passive';
export type SkillTimingTrigger =
  | 'on_action_turn'       // 預設: 四動微步輪到自身時
  | 'on_tick_start'        // 時間帶開局姿態/先攻
  | 'on_take_damage'       // 承受傷害時 (反擊/護衛)
  | 'on_deal_damage'       // 造成傷害時 (吸血/暴擊追加)
  | 'on_kill'              // 擊破敵對時
  | 'on_tick_end';         // 時間帶結束時 (結算再生/冥想)

export type SkillTargetScope =
  | 'self'
  | 'single_enemy'
  | 'all_enemies'
  | 'single_ally'
  | 'all_allies'
  | 'protected_token'
  | 'token_pool';

export type SkillTargetFilter =
  | 'lowest_hp_pct'
  | 'highest_threat'
  | 'has_shield'
  | 'random'
  | 'first';

export interface SkillEquipmentProfile {
  gripTypes?: Array<'one_hand' | 'two_hand' | 'dual_wield'>;
  weaponTypes?: Array<WeaponType | 'two_handed_axe' | 'two_handed_hammer' | 'staff'>;
  requireShield?: boolean;
  requireArrow?: boolean;
}

export type SkillSbpmMode =
  | { mode: 'inherit' }
  | { mode: 'fixed'; spectrum: { S: number; B: number; P: number; M: number } };

export interface SkillDamageEffect {
  type: 'damage';
  targetScope: 'single_enemy' | 'all_enemies';
  targetCount?: number;
  hits?: number;
  range: 'melee' | 'ranged';
  element?: 'neutral' | 'earth' | 'fire' | 'water' | 'wind' | 'light' | 'dark';
  scaling: {
    primaryStat: AttributeKey;
    secondaryStat?: AttributeKey;
    multiplier: number;
    baseValue?: number;
  };
  sbpmMode: SkillSbpmMode;
  conditionalMultiplier?: {
    condition: 'target_def_higher' | 'target_preemptive' | 'target_hp_lt_50' | 'target_race' | 'target_element';
    targetRaces?: string[];
    targetElements?: string[];
    factor: number;
  };
}

export interface SkillHealEffect {
  type: 'heal';
  targetScope: 'self' | 'single_ally' | 'all_allies' | 'protected_token';
  targetCount?: number;
  scaling: {
    primaryStat: 'INT' | 'SPR';
    multiplier: number;
    baseValue?: number;
  };
}

export interface SkillShieldEffect {
  type: 'shield';
  targetScope: 'self' | 'single_ally' | 'all_allies' | 'protected_token';
  shieldAmount: {
    primaryStat?: AttributeKey;
    multiplier?: number;
    fixedValue?: number;
  };
  durationTicks?: number;
}

export interface SkillApplyAttachmentEffect {
  type: 'apply_attachment';
  targetScope: 'self' | 'single_ally' | 'all_allies' | 'single_enemy' | 'all_enemies';
  attachmentId: CanonicalAttachmentId;
  durationTicks: number;
  stacks?: number;
  chancePermille?: number;
}

export interface SkillCleanseAttachmentEffect {
  type: 'cleanse_attachment';
  targetScope: 'self' | 'single_ally' | 'all_allies';
  polarity?: 'debuff' | 'buff';
  cleanseMode?: 'random_negative' | 'specific';
  attachmentIds?: CanonicalAttachmentId[];
  maxCount: number;
}

export interface SkillTauntEffect {
  type: 'taunt';
  durationTicks: number;
}

export interface SkillInterceptGuardEffect {
  type: 'intercept_guard';
  targetScope: 'protected_token' | 'single_ally';
  damageTransferRatio: number;
  selfDamageMitigationRatio?: number;
}

export interface SkillRevealBlankEffect {
  type: 'reveal_blank';
  baseCount: number;
  scalingStat?: 'AGI' | 'LUK' | 'DEX' | 'INT' | string;
}

export interface SkillStripPreemptiveEffect {
  type: 'strip_preemptive';
  targetScope: 'single_enemy' | 'all_enemies';
  maxCount: number;
}

export interface SkillControlEnemyEffect {
  type: 'control_enemy';
  targetScope: 'single_enemy' | 'all_enemies';
  maxCount: number;
}

export interface SkillOffsetInterferenceEffect {
  type: 'offset_interference';
  count: number;
}

export interface SkillHandleEnvironmentEffect {
  type: 'handle_environment';
  handledEnvironmentKeys?: string[];
  action: 'dispel' | 'clear' | 'neutralize';
  maxCount: number;
}

export interface SkillGatherResourceEffect {
  type: 'gather_resource';
  resourceKinds?: Array<'mineral' | 'herb' | 'wood' | 'all'>;
  baseYield: number;
  bonusYield?: number;
}

export interface SkillExecuteWorkTaskEffect {
  type: 'execute_work_task';
  taskType: 'repair' | 'clearing' | 'construction' | 'all';
  progressValue: number;
}

export interface SkillHarvestCorpseEffect {
  type: 'harvest_corpse';
  extractType: 'standard' | 'core_material' | 'all';
  bonusDropCount?: number;
}

export interface SkillModifyActionGaugeEffect {
  type: 'modify_action_gauge';
  targetScope: 'self' | 'single_ally' | 'all_allies';
  gaugeDeltaRate?: number;
  flatGaugeDelta?: number;
}

export interface SkillPassiveModifierEffect {
  type: 'passive_modifier';
  dualWieldUnlock?: boolean;
  weaponMasteryType?: WeaponType;
  encumbranceThresholdOffset?: number;
  attributeModifiers?: Partial<Record<AttributeKey, number>>;
}

export type TokenEntityCategory = 'blank' | 'resource' | 'carcass' | 'environment' | 'mechanism';

export interface SkillDisposeTokenEffect {
  type: 'dispose_token';
  targetCategories: TokenEntityCategory[];
  disposalCount: number;
  bonusContributions?: Partial<CanonicalContributions>;
  dropRateBonusPermille?: number;
}

export type SkillEffectPrimitive =
  | SkillDamageEffect
  | SkillHealEffect
  | SkillShieldEffect
  | SkillApplyAttachmentEffect
  | SkillCleanseAttachmentEffect
  | SkillTauntEffect
  | SkillInterceptGuardEffect
  | SkillRevealBlankEffect
  | SkillStripPreemptiveEffect
  | SkillControlEnemyEffect
  | SkillOffsetInterferenceEffect
  | SkillHandleEnvironmentEffect
  | SkillGatherResourceEffect
  | SkillExecuteWorkTaskEffect
  | SkillHarvestCorpseEffect
  | SkillModifyActionGaugeEffect
  | SkillPassiveModifierEffect
  | SkillDisposeTokenEffect;

export type ContributionCondition =
  | 'on_cast'
  | 'on_kill'
  | 'on_break_shield'
  | 'on_critical'
  | 'on_absorb_damage'
  | 'on_corpse_harvest'
  | 'on_resource_gather'
  | 'on_reveal'
  | 'on_preemptive_stripped'
  | 'on_environment_cleared';

export type ContributionValue = number | { count: number; condition: ContributionCondition };

export interface SkillContributionOutput {
  might?: ContributionValue;
  endur?: ContributionValue;
  mercy?: ContributionValue;
  aware?: ContributionValue;
  labor?: ContributionValue;
  foison?: ContributionValue;
}

export interface MasterSkillCosts {
  baseAgCost: number;
  mpCost: number;
  hpCost?: number;
  silverCost?: number;
  ammoCost?: {
    ammoType: 'arrow' | 'stone' | 'bullet';
    count: number;
  };
}

export interface MasterSkill {
  id: string;
  legacyId?: string;
  name: string;
  trainerNpcId?: string;
  trainer: string;
  priceSilver: number;
  category: SkillCategory;
  description: string;
  tokenEffect?: string;
  tier?: 1 | 2 | 3;
  activation?: SkillActivation;
  timing?: SkillTimingTrigger;
  allowedActions?: Array<TacticalAction | 'scout' | 'support' | 'counter' | 'work'>;
  allowedPositions?: PartyPosition[];
  equipmentProfiles?: SkillEquipmentProfile[];
  baseAgCost?: number;
  avCost?: number;
  mpCost?: number;
  cooldownTicks?: number;
  costs?: MasterSkillCosts;
  tokenCosts?: Partial<CanonicalContributions>;
  bonusContributions?: Partial<CanonicalContributions>;
  targetFilter?: SkillTargetFilter;
  element?: 'neutral' | 'earth' | 'fire' | 'water' | 'wind' | 'light' | 'dark';
  effects?: SkillEffectPrimitive[];
  tokenContributions?: SkillContributionOutput;
  tags?: string[];
  prerequisiteSkillIds?: string[];
  requiredFriendship?: number;
  requiredReputation?: number;
  masteryBonus?: {
    extraTargetCount?: number;
    multiplierBonus?: number;
    extraContribution?: SkillContributionOutput;
  };
}

export const SEEDED_SKILLS: MasterSkill[] = [
  // =============================================================
  // 1. 樂美 (近身應對 / 體術 / 刀劍斧錘槍 / 基礎防禦)
  // =============================================================
  {
    id: 'SK10101',
    name: '強擊',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 100,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    equipmentProfiles: [{ weaponTypes: ['one_handed_sword', 'two_handed_sword', 'axe', 'spear'] }],
    costs: { baseAgCost: 20, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.2 },
        sbpmMode: { mode: 'inherit' }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['melee', 'attack'],
    description: '踏穩重心全力劈砍，對單一目標造成 120% 傷害。'
  },
  {
    id: 'SK10102',
    name: '斬擊',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 80,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider'],
    equipmentProfiles: [{ weaponTypes: ['one_handed_sword', 'two_handed_sword', 'dagger', 'axe'] }],
    costs: { baseAgCost: 16, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.0 },
        sbpmMode: { mode: 'inherit' }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['melee', 'blade'],
    description: '快速揮出白刃，對單一目標造成 100% 傷害。'
  },
  {
    id: 'SK10103',
    name: '迴旋斬',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 200,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    equipmentProfiles: [{ weaponTypes: ['one_handed_sword', 'two_handed_sword', 'spear', 'axe'] }],
    costs: { baseAgCost: 25, mpCost: 10 },
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.1, baseValue: 10 },
        sbpmMode: { mode: 'inherit' }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['melee', 'aoe'],
    description: '借旋轉力道橫掃身前，對全體目標造成 110% 傷害。'
  },
  {
    id: 'SK20101',
    name: '格檔',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 100,
    category: 'defense',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    equipmentProfiles: [{ weaponTypes: ['shield', 'one_handed_sword', 'two_handed_sword', 'spear'] }],
    costs: { baseAgCost: 15, mpCost: 0 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'barrier',
        durationTicks: 1
      }
    ],
    tokenContributions: { endur: 1 },
    tags: ['defense', 'guard'],
    description: '架起武器或護盾頂住正面衝擊，降低本次承受傷害。'
  },
  {
    id: 'SK10201',
    name: '突刺',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 150,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    equipmentProfiles: [{ weaponTypes: ['spear', 'lance'] }],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'DEX', secondaryStat: 'STR', multiplier: 1.25 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.1, B: 0.1, P: 0.8, M: 0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'vulnerable',
        durationTicks: 2,
        chancePermille: 400
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['spear', 'pierce'],
    description: '長槍直線突刺，造成 125% 貫通傷害並有機會撕開護甲。'
  },
  {
    id: 'SK10202',
    name: '重劈',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 180,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    equipmentProfiles: [{ gripTypes: ['two_hand'], weaponTypes: ['two_handed_sword', 'axe', 'hammer'] }],
    costs: { baseAgCost: 26, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.55 },
        sbpmMode: { mode: 'inherit' }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' }, endur: 1 },
    tags: ['heavy_weapon', 'two_hand'],
    description: '雙手掄起重兵器猛劈，造成 155% 重擊傷害。'
  },
  {
    id: 'SK10203',
    name: '壓制',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 140,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    equipmentProfiles: [{ weaponTypes: ['knuckle'] }],
    costs: { baseAgCost: 18, mpCost: 8 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'AGI', multiplier: 1.05 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.1, B: 0.8, P: 0.1, M: 0 } }
      },
      {
        type: 'control_enemy',
        targetScope: 'single_enemy',
        maxCount: 1
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'controlled',
        durationTicks: 1
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['unarmed', 'control'],
    description: '近身拳掌連打擊打關節，壓制目標動作。'
  },
  {
    id: 'SK10401',
    name: '魔彈',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 100,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 20, mpCost: 12 },
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        targetCount: 2,
        range: 'ranged',
        element: 'neutral',
        scaling: { primaryStat: 'INT', multiplier: 0.9 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 0, M: 1.0 } }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['magic', 'ranged'],
    description: '凝聚魔力射出兩枚飛彈，對兩個目標造成 90% 魔法傷害。'
  },
  {
    id: 'SK20102',
    name: '反擊',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 160,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    equipmentProfiles: [{ requireShield: true }],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'shield',
        targetScope: 'self',
        shieldAmount: { primaryStat: 'VIT', multiplier: 0.8, fixedValue: 20 },
        durationTicks: 1
      },
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'VIT', multiplier: 1.1 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 1.0, P: 0, M: 0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'countered',
        durationTicks: 1
      }
    ],
    tokenContributions: { endur: 1, might: { count: 1, condition: 'on_kill' } },
    tags: ['melee', 'shield', 'counter'],
    description: '用沉重的木盾頂開刀鋒，隨即跨步把盾牌下緣狠撞進對手下顎。'
  },
  {
    id: 'SK10204',
    name: '連刺',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 200,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'vanguard'],
    equipmentProfiles: [{ weaponTypes: ['dagger'], gripTypes: ['dual_wield', 'one_hand'] }],
    costs: { baseAgCost: 17, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        hits: 2,
        range: 'melee',
        scaling: { primaryStat: 'DEX', secondaryStat: 'AGI', multiplier: 0.8 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.3, B: 0, P: 0.7, M: 0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'bleed',
        durationTicks: 2,
        chancePermille: 600
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' }, aware: 1 },
    tags: ['melee', 'dagger', 'dual_wield'],
    description: '壓低重心貼身搶攻，手中短刃對準肋下縫隙接連兩次疾刺。'
  },
  {
    id: 'SK10205',
    name: '劈砍',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 220,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    equipmentProfiles: [{ weaponTypes: ['axe', 'two_handed_axe'] }],
    costs: { baseAgCost: 22, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.4 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.7, B: 0.3, P: 0, M: 0 } },
        conditionalMultiplier: { condition: 'target_def_higher', factor: 1.2 }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['melee', 'axe', 'heavy'],
    description: '兩手合握粗厚斧柄借腰力下劈，沉重的斧刃直切對方的厚甲硬殼。'
  },

  // =============================================================
  // 2. 老斥侯 (偵查探勘 / 遠程索敵 / 警醒標記)
  // =============================================================
  {
    id: 'SK40101',
    name: '遠望',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 100,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 15, mpCost: 0 },
    effects: [
      {
        type: 'reveal_blank',
        baseCount: 2,
        scalingStat: 'AGI'
      },
      {
        type: 'strip_preemptive',
        targetScope: 'single_enemy',
        maxCount: 1
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['scout', 'recon'],
    description: '登上高處遠眺地形，標記盲區並察覺埋伏動向。'
  },
  {
    id: 'SK40102',
    name: '尋敵',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 120,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['vanguard', 'guerrilla', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'strip_preemptive',
        targetScope: 'all_enemies',
        maxCount: 2
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['scout', 'preemptive_strip'],
    description: '循著足跡與折斷的草木搜查，卸下兩個埋伏目標的先攻優勢。'
  },
  {
    id: 'SK40103',
    name: '偵查',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 80,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 15, mpCost: 0 },
    effects: [
      {
        type: 'reveal_blank',
        baseCount: 1,
        scalingStat: 'LUK'
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['scout', 'basic'],
    description: '走在隊伍前頭探路，標記一處未明區塊。'
  },
  {
    id: 'SK40104',
    name: '標記',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 160,
    category: 'recon',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 5 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'locked_on',
        durationTicks: 2
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['scout', 'debuff'],
    description: '觀察目標動作破綻並出聲示警，使同伴更容易命中要害。'
  },
  {
    id: 'SK10301',
    name: '穿雲箭',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 200,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    equipmentProfiles: [{ weaponTypes: ['bow'], requireArrow: true }],
    costs: { baseAgCost: 20, mpCost: 8, ammoCost: { ammoType: 'arrow', count: 1 } },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        scaling: { primaryStat: 'DEX', multiplier: 1.5, baseValue: 15 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.1, B: 0.1, P: 0.8, M: 0 } }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' }, aware: 1 },
    tags: ['bow', 'ranged'],
    description: '拉滿硬木弓射出貫穿重箭，對遠處目標造成 150% 貫通傷害。'
  },
  {
    id: 'SK10302',
    name: '速射',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 140,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    equipmentProfiles: [{ weaponTypes: ['bow'], requireArrow: true }],
    costs: { baseAgCost: 15, mpCost: 0, ammoCost: { ammoType: 'arrow', count: 1 } },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        scaling: { primaryStat: 'DEX', secondaryStat: 'AGI', multiplier: 1.1 },
        sbpmMode: { mode: 'inherit' }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['bow', 'rapid'],
    description: '搭箭抽射一氣呵成，對單一目標打出 110% 快速箭矢。'
  },
  {
    id: 'SK10303',
    name: '曲射',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 220,
    category: 'recon',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout', 'counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    equipmentProfiles: [{ weaponTypes: ['bow'], requireArrow: true }],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'strip_preemptive',
        targetScope: 'all_enemies',
        maxCount: 1
      },
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        scaling: { primaryStat: 'DEX', multiplier: 1.15 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 1.0, M: 0 } }
      }
    ],
    tokenContributions: { aware: 1, might: { count: 1, condition: 'on_kill' } },
    tags: ['bow', 'recon', 'ranged'],
    description: '朝高處拉滿長弓，箭矢越過前排掩體落入後方，打散對方的伏擊節奏。'
  },
  {
    id: 'SK40105',
    name: '拆解',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 180,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['guerrilla', 'rearguard', 'vanguard'],
    costs: { baseAgCost: 16, mpCost: 0 },
    effects: [
      {
        type: 'handle_environment',
        action: 'clear',
        maxCount: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['mechanism'],
        disposalCount: 1
      }
    ],
    tokenContributions: { aware: 1, labor: 1 },
    tags: ['recon', 'work', 'utility'],
    description: '起出金屬簧片與絆索，解除路徑上的機關陷阱。'
  },
  {
    id: 'SK40106',
    name: '辨聲',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 150,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 12, mpCost: 0 },
    effects: [
      {
        type: 'reveal_blank',
        baseCount: 2,
        scalingStat: 'AGI'
      }
    ],
    tokenContributions: { aware: 2 },
    tags: ['recon', 'reveal'],
    description: '側耳貼著乾燥岩面，從泥石回震中判斷數百步外的活物動靜。'
  },

  // =============================================================
  // 3. 看護 (急救包紮 / 止血護理 / 慈愛標記)
  // =============================================================
  {
    id: 'SK30101',
    name: '包紮',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 100,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'work'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 15, mpCost: 0 },
    targetFilter: 'lowest_hp_pct',
    effects: [
      {
        type: 'heal',
        targetScope: 'single_ally',
        scaling: { primaryStat: 'SPR', multiplier: 0.8, baseValue: 60 }
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['heal', 'first_aid'],
    description: '用乾淨布巾按壓止血，為負傷同伴恢復 60 點基本體力。'
  },
  {
    id: 'SK30102',
    name: '照料',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 80,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 14, mpCost: 0 },
    targetFilter: 'lowest_hp_pct',
    effects: [
      {
        type: 'heal',
        targetScope: 'single_ally',
        scaling: { primaryStat: 'SPR', multiplier: 0.6, baseValue: 45 }
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['heal', 'basic'],
    description: '迅速檢視傷口並覆上藥布，穩住一名傷者體力。'
  },
  {
    id: 'SK30103',
    name: '整理',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 150,
    category: 'gather',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['aider', 'guerrilla'],
    costs: { baseAgCost: 16, mpCost: 0 },
    effects: [
      {
        type: 'gather_resource',
        resourceKinds: ['herb', 'mineral'],
        baseYield: 2
      },
      {
        type: 'dispose_token',
        targetCategories: ['resource'],
        disposalCount: 1
      }
    ],
    tokenContributions: { foison: { count: 1, condition: 'on_resource_gather' }, labor: 1 },
    tags: ['work', 'gather'],
    description: '收拾現場散落物資與草藥，維持後勤整潔。'
  },
  {
    id: 'SK30104',
    name: '止血',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 160,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 6 },
    targetFilter: 'lowest_hp_pct',
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        attachmentIds: ['bleed', 'poison'],
        maxCount: 1
      },
      {
        type: 'heal',
        targetScope: 'single_ally',
        scaling: { primaryStat: 'SPR', multiplier: 0.7, baseValue: 50 }
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['heal', 'cleanse'],
    description: '敷上草藥膏壓制創口，止住流血或毒性並恢復體力。'
  },
  {
    id: 'SK30105',
    name: '擦拭',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 140,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'work'],
    allowedPositions: ['aider', 'rearguard', 'guerrilla'],
    costs: { baseAgCost: 15, mpCost: 6 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        polarity: 'debuff',
        cleanseMode: 'random_negative',
        maxCount: 1
      },
      {
        type: 'heal',
        targetScope: 'single_ally',
        scaling: { primaryStat: 'SPR', multiplier: 0.4, baseValue: 20 }
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['support', 'cleanse', 'herb'],
    description: '以濕布仔細擦拭同伴傷口與污泥，隨機清除一個負面狀態。'
  },
  {
    id: 'SK30106',
    name: '固定',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 160,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'vanguard', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 0 },
    targetFilter: 'lowest_hp_pct',
    effects: [
      {
        type: 'shield',
        targetScope: 'single_ally',
        shieldAmount: { primaryStat: 'VIT', multiplier: 1.0, fixedValue: 35 },
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 1, endur: 1 },
    tags: ['support', 'defense', 'first_aid'],
    description: '用兩截削平的木板夾住傷者關節，以粗布纏緊，防止二次撕裂。'
  },
  {
    id: 'SK30107',
    name: '歇息',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 220,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'work'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 8 },
    effects: [
      {
        type: 'heal',
        targetScope: 'all_allies',
        scaling: { primaryStat: 'SPR', multiplier: 0.6, baseValue: 30 }
      },
      {
        type: 'cleanse_attachment',
        targetScope: 'all_allies',
        polarity: 'debuff',
        cleanseMode: 'random_negative',
        maxCount: 1
      }
    ],
    tokenContributions: { mercy: 2 },
    tags: ['support', 'camp', 'recovery'],
    description: '替同伴拍去背上的沙塵，遞過乾糧與淨水，讓傷痕累累的手指稍作放鬆。'
  },

  // =============================================================
  // 4. 侍祭 / 穆姆修女 (神職祈禱 / 聖所支援)
  // =============================================================
  {
    id: 'SK30201',
    name: '治療',
    trainerNpcId: 'attendant',
    trainer: '穆姆修女',
    priceSilver: 150,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 20, mpCost: 15 },
    targetFilter: 'lowest_hp_pct',
    effects: [
      {
        type: 'heal',
        targetScope: 'single_ally',
        scaling: { primaryStat: 'INT', multiplier: 1.2, baseValue: 80 }
      }
    ],
    tokenContributions: { mercy: 2 },
    tags: ['holy', 'heal'],
    description: '吟誦微光禱詞，為受傷同伴恢復大量體力。'
  },
  {
    id: 'SK30202',
    name: '光明術',
    trainerNpcId: 'attendant',
    trainer: '侍祭',
    priceSilver: 200,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 20, mpCost: 18 },
    targetFilter: 'lowest_hp_pct',
    effects: [
      {
        type: 'heal',
        targetScope: 'single_ally',
        scaling: { primaryStat: 'INT', multiplier: 1.5, baseValue: 100 }
      }
    ],
    tokenContributions: { mercy: 2 },
    tags: ['holy', 'heal_major'],
    description: '引導微光撫平重創，為垂危同伴拉回氣息。'
  },
  {
    id: 'SK30203',
    name: '淨化',
    trainerNpcId: 'attendant',
    trainer: '穆姆修女',
    priceSilver: 300,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 14 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        polarity: 'debuff',
        cleanseMode: 'random_negative',
        maxCount: 2
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['holy', 'cleanse'],
    description: '搖響神殿銀鈴驅散陰霾，洗淨同伴身上兩個隨機負面狀態。'
  },
  {
    id: 'SK30204',
    name: '庇護',
    trainerNpcId: 'attendant',
    trainer: '穆姆修女',
    priceSilver: 250,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 22, mpCost: 20 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'all_allies',
        polarity: 'debuff',
        cleanseMode: 'random_negative',
        maxCount: 1
      }
    ],
    tokenContributions: { mercy: 1, endur: 1 },
    tags: ['holy', 'aoe_cleanse'],
    description: '微光籠罩整支隊伍，化解每人身上一道侵蝕。'
  },
  {
    id: 'SK30205',
    name: '架盾',
    trainerNpcId: 'attendant',
    trainer: '侍祭',
    priceSilver: 220,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['vanguard', 'aider'],
    costs: { baseAgCost: 18, mpCost: 16 },
    effects: [
      {
        type: 'shield',
        targetScope: 'all_allies',
        shieldAmount: { primaryStat: 'SPR', multiplier: 0.8, fixedValue: 40 },
        durationTicks: 2
      }
    ],
    tokenContributions: { endur: 2 },
    tags: ['holy', 'shield'],
    description: '以祈禱在全體同伴身前張開一層薄光護壁。'
  },
  {
    id: 'SK20103',
    name: '挺身',
    trainerNpcId: 'attendant',
    trainer: '侍祭',
    priceSilver: 180,
    category: 'defense',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'support'],
    allowedPositions: ['vanguard', 'aider'],
    costs: { baseAgCost: 16, mpCost: 6 },
    effects: [
      {
        type: 'intercept_guard',
        targetScope: 'protected_token',
        damageTransferRatio: 0.4,
        selfDamageMitigationRatio: 0.2
      }
    ],
    tokenContributions: { endur: 1, mercy: 1 },
    tags: ['defense', 'guard', 'holy'],
    description: '低聲唸誦護身禱詞，橫步立在護送對象前側，分擔迎面撲來的撲擊。'
  },
  {
    id: 'SK30210',
    name: '誦經',
    trainerNpcId: 'attendant',
    trainer: '侍祭',
    priceSilver: 200,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 12 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        polarity: 'debuff',
        cleanseMode: 'random_negative',
        maxCount: 2
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_ally',
        attachmentId: 'meditation',
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 2 },
    tags: ['support', 'holy', 'mental'],
    description: '伸手輕覆同伴額頭引導微光，驅散被魔物驚擾的混亂雜念。'
  },
  {
    id: 'SK10402',
    name: '敲打',
    trainerNpcId: 'attendant',
    trainer: '侍祭',
    priceSilver: 220,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider'],
    equipmentProfiles: [{ weaponTypes: ['hammer', 'one_handed_staff', 'two_handed_staff', 'staff'] }],
    costs: { baseAgCost: 20, mpCost: 8 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'SPR', multiplier: 1.25 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.6, P: 0, M: 0.4 } }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' }, endur: 1 },
    tags: ['melee', 'holy', 'blunt'],
    description: '把祝聖魔力灌入錘頭重重敲落，以純粹鈍力與光芒震散污濁活物。'
  },

  // =============================================================
  // 5. 工頭 (採掘作業 / 障礙排除 / 勞動與豐饒標記)
  // =============================================================
  {
    id: 'SK50101',
    name: '挖掘',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 80,
    category: 'gather',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 0 },
    effects: [
      {
        type: 'gather_resource',
        resourceKinds: ['mineral'],
        baseYield: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['resource', 'environment'],
        disposalCount: 1
      }
    ],
    tokenContributions: { foison: { count: 1, condition: 'on_resource_gather' } },
    tags: ['work', 'gather'],
    description: '用鐵鎬敲下岩壁上的礦石碎塊。'
  },
  {
    id: 'SK50102',
    name: '採集',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 100,
    category: 'gather',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'gather_resource',
        resourceKinds: ['all'],
        baseYield: 2
      },
      {
        type: 'dispose_token',
        targetCategories: ['resource'],
        disposalCount: 1
      }
    ],
    tokenContributions: { foison: { count: 2, condition: 'on_resource_gather' } },
    tags: ['work', 'gather'],
    description: '巡視採集點，收割周邊自然資源。'
  },
  {
    id: 'SK50103',
    name: '簡易修理',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 150,
    category: 'work',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['guerrilla', 'aider', 'vanguard'],
    costs: { baseAgCost: 20, mpCost: 0 },
    effects: [
      {
        type: 'execute_work_task',
        taskType: 'repair',
        progressValue: 2
      },
      {
        type: 'dispose_token',
        targetCategories: ['mechanism'],
        disposalCount: 1
      }
    ],
    tokenContributions: { labor: 2 },
    tags: ['work', 'repair'],
    description: '拿出釘錘與木料，快速修整損壞的車輛或設備。'
  },
  {
    id: 'SK50104',
    name: '排除障礙',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 160,
    category: 'work',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['vanguard', 'guerrilla'],
    costs: { baseAgCost: 22, mpCost: 0 },
    effects: [
      {
        type: 'handle_environment',
        action: 'clear',
        maxCount: 1
      },
      {
        type: 'execute_work_task',
        taskType: 'clearing',
        progressValue: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['environment'],
        disposalCount: 1
      }
    ],
    tokenContributions: { labor: 1, endur: 1 },
    tags: ['work', 'clearing'],
    description: '搬開塌方碎石或砍斷雜木，清理前進通道。'
  },
  {
    id: 'SK50105',
    name: '萃取',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 220,
    category: 'work',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['aider', 'guerrilla'],
    costs: { baseAgCost: 20, mpCost: 0 },
    effects: [
      {
        type: 'gather_resource',
        resourceKinds: ['mineral'],
        baseYield: 1,
        bonusYield: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['resource', 'carcass'],
        disposalCount: 1,
        dropRateBonusPermille: 100
      }
    ],
    tokenContributions: { foison: { count: 1, condition: 'on_resource_gather' }, labor: 1 },
    tags: ['work', 'mining_expert'],
    description: '順著礦脈敲擊，完整剝下未經風化的原礦石。'
  },
  {
    id: 'SK50106',
    name: '探脈',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 200,
    category: 'gather',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work', 'scout'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 15, mpCost: 0 },
    effects: [
      {
        type: 'gather_resource',
        resourceKinds: ['mineral'],
        baseYield: 2,
        bonusYield: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['resource', 'environment'],
        disposalCount: 1
      }
    ],
    tokenContributions: { foison: { count: 2, condition: 'on_resource_gather' }, aware: 1 },
    tags: ['work', 'mining', 'geology'],
    description: '以鐵錘輕敲石壁縫隙，憑回音摸清石層走向，省去多餘的敲鑿。'
  },
  {
    id: 'SK50107',
    name: '解體',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 260,
    category: 'work',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'harvest_corpse',
        extractType: 'core_material',
        bonusDropCount: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['carcass'],
        disposalCount: 1,
        dropRateBonusPermille: 150
      }
    ],
    tokenContributions: { foison: { count: 2, condition: 'on_corpse_harvest' }, labor: 1 },
    tags: ['work', 'corpse_harvest', 'refine'],
    description: '順著骨節與硬皮下刀，把完整的韌帶與堅角俐落卸下，不傷及內裡質地。'
  },
  {
    id: 'SK50108',
    name: '防禦工事',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 180,
    category: 'work',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['vanguard', 'aider', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'execute_work_task',
        taskType: 'construction',
        progressValue: 3
      },
      {
        type: 'dispose_token',
        targetCategories: ['environment'],
        disposalCount: 1
      }
    ],
    tokenContributions: { labor: 2 },
    tags: ['work', 'fortify'],
    description: '在坑道旁架起粗原木，釘入鐵楔頂住碎石，穩固工項作業現場。'
  },

  // =============================================================
  // 6. 凱德拉 (元素魔法 / 範圍壓制 / 環境對策)
  // =============================================================
  {
    id: 'SK60101',
    name: '火球術',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 300,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'aider', 'rearguard'],
    element: 'fire',
    costs: { baseAgCost: 24, mpCost: 18 },
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        targetCount: 2,
        range: 'ranged',
        element: 'fire',
        scaling: { primaryStat: 'INT', multiplier: 1.3 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 0, M: 1.0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'all_enemies',
        attachmentId: 'burn',
        durationTicks: 2,
        chancePermille: 500
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['magic', 'fire'],
    description: '凝聚炎熱魔力擲出烈焰火球，灼傷兩個目標。'
  },
  {
    id: 'SK60102',
    name: '霜舞術',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 300,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'aider', 'rearguard'],
    element: 'water',
    costs: { baseAgCost: 22, mpCost: 16 },
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        range: 'ranged',
        element: 'water',
        scaling: { primaryStat: 'INT', multiplier: 0.85 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 0, M: 1.0 } }
      },
      {
        type: 'strip_preemptive',
        targetScope: 'all_enemies',
        maxCount: 1
      },
      {
        type: 'apply_attachment',
        targetScope: 'all_enemies',
        attachmentId: 'freeze',
        durationTicks: 2,
        chancePermille: 400
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' }, aware: 1 },
    tags: ['magic', 'water', 'slow'],
    description: '召喚冰霜環繞敵群，凍傷全體並削弱對方先攻。'
  },
  {
    id: 'SK60103',
    name: '投石術',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 300,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    element: 'earth',
    costs: { baseAgCost: 25, mpCost: 16 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        element: 'earth',
        scaling: { primaryStat: 'INT', multiplier: 1.4 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.6, P: 0.4, M: 0 } }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_break_shield' } },
    tags: ['magic', 'earth'],
    description: '升起岩塊猛砸目標，砸碎對方防護硬殼。'
  },
  {
    id: 'SK60104',
    name: '龍捲',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 300,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    element: 'wind',
    costs: { baseAgCost: 22, mpCost: 16 },
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        range: 'ranged',
        element: 'wind',
        scaling: { primaryStat: 'INT', multiplier: 1.2 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.5, B: 0, P: 0, M: 0.5 } }
      },
      {
        type: 'handle_environment',
        action: 'dispel',
        maxCount: 1
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' }, aware: 1 },
    tags: ['magic', 'wind'],
    description: '捲起疾風撕扯敵陣，順道吹散現場濃煙與障氣。'
  },
  {
    id: 'SK60105',
    name: '土牆術',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 280,
    category: 'defense',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'support'],
    allowedPositions: ['guerrilla', 'aider', 'rearguard'],
    equipmentProfiles: [{ weaponTypes: ['one_handed_staff', 'two_handed_staff', 'staff'] }],
    costs: { baseAgCost: 20, mpCost: 15 },
    effects: [
      {
        type: 'shield',
        targetScope: 'all_allies',
        shieldAmount: { primaryStat: 'INT', multiplier: 0.8, fixedValue: 25 },
        durationTicks: 2
      }
    ],
    tokenContributions: { endur: 2 },
    tags: ['magic', 'earth', 'defense'],
    description: '法杖重重頓地喚出半人高矮岩，替整排同伴擋下一輪投石與飛羽。'
  },

  // =============================================================
  // 7. 昆比 (暗處身手 / 潛行隱匿 / 素材摸索)
  // =============================================================
  {
    id: 'SK40201',
    name: '屏息',
    trainerNpcId: 'quinby',
    trainer: '昆比',
    priceSilver: 150,
    category: 'thief',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work', 'scout'],
    allowedPositions: ['vanguard', 'guerrilla', 'rearguard'],
    costs: { baseAgCost: 12, mpCost: 0 },
    effects: [
      {
        type: 'offset_interference',
        count: 1
      }
    ],
    tokenContributions: { labor: 1 },
    tags: ['thief', 'stealth'],
    description: '收斂呼吸藏住聲息，避開一次敵方干擾。'
  },
  {
    id: 'SK40202',
    name: '躡步',
    trainerNpcId: 'quinby',
    trainer: '昆比',
    priceSilver: 250,
    category: 'thief',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout', 'counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'strip_preemptive',
        targetScope: 'single_enemy',
        maxCount: 1
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'stealth',
        durationTicks: 1
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['thief', 'mobility'],
    description: '放輕腳步走過暗處，卸下一名敵人防備並隱匿身形。'
  },
  {
    id: 'SK40203',
    name: '摸索',
    trainerNpcId: 'quinby',
    trainer: '昆比',
    priceSilver: 350,
    category: 'thief',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work', 'counter'],
    allowedPositions: ['guerrilla', 'aider'],
    costs: { baseAgCost: 16, mpCost: 0 },
    effects: [
      {
        type: 'harvest_corpse',
        extractType: 'standard',
        bonusDropCount: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['carcass', 'mechanism'],
        disposalCount: 1
      }
    ],
    tokenContributions: { foison: { count: 1, condition: 'on_corpse_harvest' } },
    tags: ['thief', 'loot'],
    description: '俐落翻找目標袋囊，多摸出一件隨身素材。'
  },
  {
    id: 'SK40204',
    name: '噴沙',
    trainerNpcId: 'quinby',
    trainer: '昆比',
    priceSilver: 160,
    category: 'thief',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout', 'counter'],
    allowedPositions: ['guerrilla', 'vanguard', 'rearguard'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'strip_preemptive',
        targetScope: 'single_enemy',
        maxCount: 1
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'darkness',
        durationTicks: 1
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['thief', 'utility', 'blind'],
    description: '抓出一把細石灰粉揚手揮出，逼得正面撲來的活物捂眼後退。'
  },

  // =============================================================
  // 8. 傑米恩 (貴族護衛 / 重甲防禦 / 嘲諷與護盾)
  // =============================================================
  {
    id: 'SK20104',
    name: '盾擊',
    trainerNpcId: 'germien',
    trainer: '傑米恩',
    priceSilver: 120,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    equipmentProfiles: [{ requireShield: true }],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'VIT', multiplier: 1.1 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.9, P: 0.1, M: 0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'stun',
        durationTicks: 1,
        chancePermille: 400
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'preemptive',
        durationTicks: 1
      }
    ],
    tokenContributions: { endur: 1 },
    tags: ['shield', 'stun'],
    description: '拿厚重盾牌迎面撞去，撞暈近身目標。'
  },
  {
    id: 'SK20105',
    name: '鐵壁',
    trainerNpcId: 'germien',
    trainer: '傑米恩',
    priceSilver: 150,
    category: 'defense',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    equipmentProfiles: [{ requireShield: true }],
    costs: { baseAgCost: 20, mpCost: 0 },
    effects: [
      {
        type: 'shield',
        targetScope: 'self',
        shieldAmount: { primaryStat: 'VIT', multiplier: 1.2, fixedValue: 60 },
        durationTicks: 2
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'fortress',
        durationTicks: 2
      }
    ],
    tokenContributions: { endur: 2 },
    tags: ['shield', 'defense'],
    description: '盾緣重重頓地，為自己撐起堅固防護。'
  },
  {
    id: 'SK20106',
    name: '堅守',
    trainerNpcId: 'germien',
    trainer: '傑米恩',
    priceSilver: 150,
    category: 'defense',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'taunt',
        durationTicks: 2
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'taunt',
        durationTicks: 2
      },
      {
        type: 'shield',
        targetScope: 'self',
        shieldAmount: { primaryStat: 'VIT', multiplier: 0.8, fixedValue: 40 },
        durationTicks: 2
      }
    ],
    tokenContributions: { endur: 2 },
    tags: ['defense', 'taunt'],
    description: '大聲喝斥吸引敵人目光，將近身攻擊全引到自己身上。'
  },
  {
    id: 'SK20107',
    name: '掩護',
    trainerNpcId: 'germien',
    trainer: '傑米恩',
    priceSilver: 240,
    category: 'defense',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    equipmentProfiles: [{ requireShield: true }],
    costs: { baseAgCost: 20, mpCost: 0 },
    effects: [
      {
        type: 'intercept_guard',
        targetScope: 'single_ally',
        damageTransferRatio: 0.5,
        selfDamageMitigationRatio: 0.25
      },
      {
        type: 'strip_preemptive',
        targetScope: 'single_enemy',
        maxCount: 1
      }
    ],
    tokenContributions: { endur: 2 },
    tags: ['defense', 'guard', 'bodyguard'],
    description: '在雇主被利爪逼近前插步橫擋，厚重護臂硬扛下這記突襲。'
  },

  // =============================================================
  // 9. 沙奈 (商會支援 / 資源周轉)
  // =============================================================
  {
    id: 'SK10403',
    name: '丟銀幣',
    trainerNpcId: 'sanai',
    trainer: '沙奈‧巴巴利',
    priceSilver: 0,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 15, mpCost: 0, silverCost: 10 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        scaling: { primaryStat: 'LUK', secondaryStat: 'DEX', multiplier: 1.0, baseValue: 30 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.8, P: 0.2, M: 0 } }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_kill' } },
    tags: ['special', 'silver_cost'],
    description: '隨手彈出沉重銀幣砸向敵人，造成固定衝擊傷害。'
  },
  {
    id: 'SK30301',
    name: '獎金承諾',
    trainerNpcId: 'sanai',
    trainer: '沙奈‧巴巴利',
    priceSilver: 0,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 20, mpCost: 10 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'all_allies',
        attachmentId: 'haste',
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['special', 'buff'],
    description: '當場提高委託賞金承諾，讓全隊腳步快上一截。'
  },
  {
    id: 'SK30302',
    name: '商會清場',
    trainerNpcId: 'sanai',
    trainer: '沙奈‧巴巴利',
    priceSilver: 0,
    category: 'support',
    tier: 3,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 25, mpCost: 20, silverCost: 50 },
    effects: [
      {
        type: 'strip_preemptive',
        targetScope: 'all_enemies',
        maxCount: 2
      },
      {
        type: 'handle_environment',
        action: 'clear',
        maxCount: 2
      },
      {
        type: 'dispose_token',
        targetCategories: ['environment', 'mechanism'],
        disposalCount: 2
      }
    ],
    tokenContributions: { aware: 1, labor: 1 },
    tags: ['special', 'silver_cost'],
    description: '動用隨隊雜工與雇工，快速平整現場障礙並驅離埋伏。'
  },

  // =============================================================
  // 10. 希魯魯專屬 (野外救護 / 醫師手藝)
  // =============================================================
  {
    id: 'SK40107',
    name: '隨風步伐',
    trainerNpcId: 'hiruru',
    trainer: '希魯魯',
    priceSilver: 0,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'scout', 'work'],
    allowedPositions: ['aider', 'guerrilla'],
    costs: { baseAgCost: 15, mpCost: 0 },
    effects: [
      {
        type: 'modify_action_gauge',
        targetScope: 'all_allies',
        gaugeDeltaRate: 0.08
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['companion', 'hiruru'],
    description: '踩著輕巧節奏帶隊，稍微拉快隊友行動速度。'
  },
  {
    id: 'SK30209',
    name: '擁抱',
    trainerNpcId: 'hiruru',
    trainer: '希魯魯',
    priceSilver: 0,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider'],
    costs: { baseAgCost: 24, mpCost: 12 },
    targetFilter: 'lowest_hp_pct',
    effects: [
      {
        type: 'heal',
        targetScope: 'single_ally',
        scaling: { primaryStat: 'SPR', multiplier: 0.5, baseValue: 80 }
      }
    ],
    tokenContributions: { mercy: 2 },
    tags: ['companion', 'hiruru'],
    description: '緊抱住脫力的同伴灌下熱草藥茶，救回瀕死傷員。'
  },
  {
    id: 'SK50109',
    name: '掃蕩採集',
    trainerNpcId: 'hiruru',
    trainer: '希魯魯',
    priceSilver: 150,
    category: 'gather',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['aider', 'guerrilla'],
    costs: { baseAgCost: 20, mpCost: 0 },
    effects: [
      {
        type: 'gather_resource',
        resourceKinds: ['mineral', 'herb'],
        baseYield: 2,
        bonusYield: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['resource'],
        disposalCount: 2
      }
    ],
    tokenContributions: { foison: { count: 2, condition: 'on_resource_gather' } },
    tags: ['companion', 'gather'],
    description: '拉開大帆布袋，將路上的藥草與礦石盡數裝入。'
  },
  {
    id: 'SK50110',
    name: '解剖',
    trainerNpcId: 'hiruru',
    trainer: '希魯魯',
    priceSilver: 200,
    category: 'work',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['aider', 'guerrilla'],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'harvest_corpse',
        extractType: 'core_material',
        bonusDropCount: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['carcass'],
        disposalCount: 1
      }
    ],
    tokenContributions: { foison: { count: 1, condition: 'on_corpse_harvest' }, aware: 1 },
    tags: ['companion', 'harvest'],
    description: '以細小手術刀精準剖開殘骸，取下完整核心素材。'
  },

  // =============================================================
  // 11. 穆姆修女線性禱告 (聖所任務線)
  // =============================================================
  {
    id: 'SK30207',
    name: '恩典',
    trainerNpcId: 'mumu',
    trainer: '穆姆修女',
    priceSilver: 200,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 20, mpCost: 16 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'all_allies',
        attachmentId: 'meditation',
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['sanctuary_quest'],
    description: '虔誠低頭祝禱，讓全隊下一時間帶的心神更平靜。'
  },
  {
    id: 'SK30208',
    name: '祈福',
    trainerNpcId: 'mumu',
    trainer: '穆姆修女',
    priceSilver: 350,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 20, mpCost: 18 },
    effects: [
      {
        type: 'modify_action_gauge',
        targetScope: 'all_allies',
        gaugeDeltaRate: 0.15
      },
      {
        type: 'apply_attachment',
        targetScope: 'all_allies',
        attachmentId: 'haste',
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['sanctuary_quest'],
    description: '灑出祝聖微光，讓隊友在泥濘中也能邁開腳步。'
  },

  // =============================================================
  // 12. 任務線與道德抉擇技藝
  // =============================================================
  {
    id: 'SK10404',
    name: '壞甲擊',
    trainerNpcId: 'kementa',
    trainer: '克門答-佛卡任務線',
    priceSilver: 0,
    category: 'attack',
    tokenEffect: '目標持有護盾時額外產出【強勢】標記',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    equipmentProfiles: [{ weaponTypes: ['hammer', 'axe', 'two_handed_sword'] }],
    costs: { baseAgCost: 24, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.3 },
        conditionalMultiplier: { condition: 'target_def_higher', factor: 1.3 },
        sbpmMode: { mode: 'inherit' }
      }
    ],
    tokenContributions: { might: { count: 1, condition: 'on_break_shield' } },
    tags: ['quest_reward', 'armor_break'],
    description: '看準甲片接縫全力砸擊，目標護甲越厚傷害越高。'
  },
  {
    id: 'SK10405',
    name: '狂亂擊',
    trainerNpcId: 'kementa',
    trainer: '克門答-佛卡任務線',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    costs: { baseAgCost: 22, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        hits: 2,
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'AGI', multiplier: 0.8 },
        sbpmMode: { mode: 'inherit' }
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'frenzy',
        durationTicks: 2
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['quest_reward', 'multi_hit'],
    description: '捨棄防禦連劈兩刃，在目標身上留下交錯創口。'
  },
  {
    id: 'SK20109',
    name: '愚直',
    trainerNpcId: 'quest_choice',
    trainer: '分支抉擇',
    priceSilver: 0,
    category: 'defense',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    costs: { baseAgCost: 15, mpCost: 0 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'self',
        polarity: 'debuff',
        cleanseMode: 'random_negative',
        maxCount: 3
      }
    ],
    tokenContributions: { endur: 2 },
    tags: ['moral_choice', 'cleanse'],
    description: '挺直腰桿硬撐到底，將身上負擔化作站穩的力氣。'
  },
  {
    id: 'SK20108',
    name: '忠誠',
    trainerNpcId: 'quest_choice',
    trainer: '分支抉擇',
    priceSilver: 0,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'counter'],
    allowedPositions: ['vanguard'],
    costs: { baseAgCost: 16, mpCost: 0 },
    effects: [
      {
        type: 'intercept_guard',
        targetScope: 'single_ally',
        damageTransferRatio: 0.1,
        selfDamageMitigationRatio: 0.05
      }
    ],
    tokenContributions: { endur: 1 },
    tags: ['moral_choice', 'guard'],
    description: '側身擋在同伴身前，替對方分擔一成傷害。'
  },

  // =============================================================
  // 13. 核心四動微步擴充與泛用生態技藝 (Micro-Action Library & Creatures)
  // =============================================================

  // --- 支援步 (Aid / Support) ---
  {
    id: 'SK70101',
    name: '拍打',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 100,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'work'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 10, mpCost: 0 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        attachmentIds: ['sleep', 'confusion'],
        maxCount: 1
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['support', 'cleanse'],
    description: '伸手猛力拍擊同伴肩背，喚醒昏睡或混亂中的同伴。'
  },
  {
    id: 'SK70102',
    name: '舔舐',
    trainerNpcId: 'creature_only',
    trainer: '原生野獸',
    priceSilver: 0,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 12, mpCost: 0 },
    effects: [
      {
        type: 'heal',
        targetScope: 'single_ally',
        scaling: { primaryStat: 'SPR', multiplier: 0.3, baseValue: 25 }
      },
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        attachmentIds: ['bleed'],
        maxCount: 1
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['creature', 'support'],
    description: '野獸同伴以溫熱舌頭舔拭傷口，止住滲血並安撫痛楚。'
  },
  {
    id: 'SK70103',
    name: '挑釁',
    trainerNpcId: 'germien',
    trainer: '傑米恩',
    priceSilver: 120,
    category: 'defense',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'taunt',
        durationTicks: 2
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'taunt',
        durationTicks: 2
      }
    ],
    tokenContributions: { endur: 1 },
    tags: ['defense', 'taunt'],
    description: '以兵刃拍擊盾牌發出刺耳聲響，將周邊魔物的目光拉向自己。'
  },
  {
    id: 'SK70104',
    name: '深呼吸',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 120,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 10, mpCost: 0 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'meditation',
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['support', 'mental'],
    description: '閉目深吸一口清冷空氣，平定體內奔湧的氣血。'
  },
  {
    id: 'SK70105',
    name: '鼓舞',
    trainerNpcId: 'attendant',
    trainer: '侍祭',
    priceSilver: 300,
    category: 'support',
    tier: 3,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 24, mpCost: 20 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'all_allies',
        polarity: 'debuff',
        cleanseMode: 'random_negative',
        maxCount: 1
      },
      {
        type: 'apply_attachment',
        targetScope: 'all_allies',
        attachmentId: 'bless',
        durationTicks: 1
      }
    ],
    tokenContributions: { mercy: 2 },
    tags: ['support', 'cleanse_group'],
    description: '高聲呼喊同伴名號振奮士氣，清除全隊各一個負面狀態並施予祝福。'
  },
  {
    id: 'SK70106',
    name: '塗抹',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 150,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'work'],
    allowedPositions: ['aider', 'guerrilla', 'rearguard'],
    costs: { baseAgCost: 14, mpCost: 4 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        attachmentIds: ['burn', 'decay', 'poison'],
        maxCount: 1
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_ally',
        attachmentId: 'regen',
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['support', 'medic'],
    description: '取清涼藥膏勻抹於灼傷或腐損皮肉，壓制潰爛並滋養氣血。'
  },
  {
    id: 'SK70107',
    name: '敲打',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 130,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'counter'],
    allowedPositions: ['vanguard', 'aider'],
    costs: { baseAgCost: 12, mpCost: 0 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        attachmentIds: ['freeze', 'paralysis'],
        maxCount: 1
      }
    ],
    tokenContributions: { labor: 1 },
    tags: ['support', 'work_hybrid'],
    description: '以鈍器短柄適度敲擊凍僵或麻木的關節，敲碎堅冰恢復知覺。'
  },
  {
    id: 'SK70108',
    name: '祝福',
    trainerNpcId: 'attendant',
    trainer: '侍祭',
    priceSilver: 180,
    category: 'support',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 10 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_ally',
        attachmentId: 'bless',
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['holy', 'buff'],
    description: '雙手合十向神像祈願，以聖徽微光為同伴抵禦下一次負面侵蝕。'
  },
  {
    id: 'SK70109',
    name: '祈禱',
    trainerNpcId: 'attendant',
    trainer: '穆姆修女',
    priceSilver: 200,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 12 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_ally',
        attachmentId: 'prayer',
        durationTicks: 3
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['holy', 'buff'],
    description: '默誦祈求經文，累積神聖眷顧，靜候神恩轉化。'
  },
  {
    id: 'SK70110',
    name: '睿智',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 220,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 15, mpCost: 8 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_ally',
        attachmentId: 'wisdom',
        durationTicks: 3
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['magic', 'buff'],
    description: '指點魔力流動軌跡，使受術者施展法術時減少損耗。'
  },

  // --- 勘查步 (Scout) ---
  {
    id: 'SK70201',
    name: '丟石頭',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 60,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout', 'counter'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 12, mpCost: 0 },
    effects: [
      {
        type: 'reveal_blank',
        baseCount: 1,
        scalingStat: 'DEX'
      },
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        scaling: { primaryStat: 'DEX', multiplier: 0.3, baseValue: 10 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 1.0, P: 0, M: 0 } }
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['scout', 'throw'],
    description: '拾起路旁碎石丟向陰暗凹處，藉碰撞聲響探清有無伏兵。'
  },
  {
    id: 'SK70202',
    name: '嗅探',
    trainerNpcId: 'creature_only',
    trainer: '原生野獸',
    priceSilver: 0,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 10, mpCost: 0 },
    effects: [
      {
        type: 'strip_preemptive',
        targetScope: 'all_enemies',
        maxCount: 1
      },
      {
        type: 'reveal_blank',
        baseCount: 1,
        scalingStat: 'AGI'
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['creature', 'scout'],
    description: '俯首貼近地面抽動鼻尖，捕捉風中傳來的獸腥與潮濕氣息。'
  },
  {
    id: 'SK70203',
    name: '環視',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 120,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'reveal_blank',
        baseCount: 2,
        scalingStat: 'AGI'
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'insight',
        durationTicks: 2
      }
    ],
    tokenContributions: { aware: 2 },
    tags: ['scout', 'vision'],
    description: '駐足環顧林野周遭動靜，迅速在腦中記下兩處可疑路徑。'
  },
  {
    id: 'SK70204',
    name: '點火',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 100,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout', 'work'],
    allowedPositions: ['vanguard', 'guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'all_allies',
        attachmentIds: ['darkness'],
        maxCount: 1
      },
      {
        type: 'handle_environment',
        action: 'clear',
        maxCount: 1
      }
    ],
    tokenContributions: { aware: 1, labor: 1 },
    tags: ['scout', 'fire', 'utility'],
    description: '擦亮火折子點燃松油火把，火光驅散坑道內的濃黑與迷障。'
  },
  {
    id: 'SK70205',
    name: '警戒',
    trainerNpcId: 'veteran_scout',
    trainer: '老斥侯',
    priceSilver: 150,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['vanguard', 'guerrilla', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 0 },
    effects: [
      {
        type: 'strip_preemptive',
        targetScope: 'all_enemies',
        maxCount: 2
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'focus',
        durationTicks: 2
      }
    ],
    tokenContributions: { aware: 2 },
    tags: ['scout', 'alert'],
    description: '單手握緊腰間刀柄放低重心，隨時應付草叢深處的暴起突襲。'
  },
  {
    id: 'SK70206',
    name: '引誘',
    trainerNpcId: 'quinby',
    trainer: '昆比',
    priceSilver: 160,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout', 'work'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'offset_interference',
        count: 2
      }
    ],
    tokenContributions: { aware: 1, labor: 1 },
    tags: ['recon', 'lure'],
    description: '拋出浸滿油脂的碎肉塊，引開遊蕩魔物的注意力。'
  },
  {
    id: 'SK70207',
    name: '伏地',
    trainerNpcId: 'quinby',
    trainer: '昆比',
    priceSilver: 140,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 12, mpCost: 0 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'stealth',
        durationTicks: 2
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['recon', 'stealth'],
    description: '迅速貼平枯草與泥濘，避開遠方魔物視線巡查。'
  },

  // --- 應對步 (Response / Counter) ---
  {
    id: 'SK80101',
    name: '重砸',
    trainerNpcId: 'lemei',
    trainer: '樂美',
    priceSilver: 160,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    equipmentProfiles: [{ weaponTypes: ['hammer', 'two_handed_hammer', 'axe', 'two_handed_axe'] }],
    costs: { baseAgCost: 20, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.3 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 1.0, P: 0, M: 0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'stun',
        durationTicks: 1,
        chancePermille: 350
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['melee', 'blunt', 'stun'],
    description: '掄起沉重鐵錘居高臨下重砸，震碎硬殼並造成目標失衡暈眩。'
  },
  {
    id: 'SK80102',
    name: '喝斥',
    trainerNpcId: 'germien',
    trainer: '傑米恩',
    priceSilver: 120,
    category: 'defense',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'slow',
        durationTicks: 2
      }
    ],
    tokenContributions: { endur: 1 },
    tags: ['defense', 'shout', 'slow'],
    description: '丹田提氣怒喝出聲，剛猛聲浪震懾撲來的魔物，使其腳步遲滯。'
  },
  {
    id: 'SK80103',
    name: '落石',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 240,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    element: 'earth',
    costs: { baseAgCost: 22, mpCost: 14 },
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        range: 'ranged',
        element: 'earth',
        scaling: { primaryStat: 'INT', multiplier: 1.1 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.7, P: 0.3, M: 0 } }
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['magic', 'earth'],
    description: '以法術引導土層崩塌，無數滾石如雨落下覆蓋敵陣。'
  },
  {
    id: 'SK80104',
    name: '冰凍',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 250,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    element: 'water',
    costs: { baseAgCost: 20, mpCost: 15 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        element: 'water',
        scaling: { primaryStat: 'INT', multiplier: 1.0 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 0, M: 1.0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'freeze',
        durationTicks: 2,
        chancePermille: 800
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['magic', 'water', 'freeze'],
    description: '凝聚刺骨霜氣結成堅冰，封凍敵怪四肢與行動。'
  },
  {
    id: 'SK80105',
    name: '撕咬',
    trainerNpcId: 'creature_only',
    trainer: '原生野獸',
    priceSilver: 0,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    costs: { baseAgCost: 15, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'DEX', multiplier: 1.15 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.3, B: 0.1, P: 0.6, M: 0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'bleed',
        durationTicks: 2,
        chancePermille: 500
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['creature', 'melee'],
    description: '張開利齒狠狠撕扯對手皮肉，留下深可見骨的血槽。'
  },
  {
    id: 'SK80106',
    name: '飛撲',
    trainerNpcId: 'creature_only',
    trainer: '原生野獸',
    priceSilver: 0,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard', 'guerrilla'],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'AGI', multiplier: 1.2 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.2, B: 0.7, P: 0.1, M: 0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'stun',
        durationTicks: 1,
        chancePermille: 400
      },
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'preemptive',
        durationTicks: 1
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['creature', 'pounce'],
    description: '後腿猛踏地面騰空而起，龐大體重迎面將對手撞翻在地。'
  },
  {
    id: 'SK80107',
    name: '噴毒',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 180,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 8 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        scaling: { primaryStat: 'INT', multiplier: 0.8 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 0, M: 1.0 } }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'poison',
        durationTicks: 3,
        chancePermille: 800
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['creature', 'poison'],
    description: '自毒囊噴出一股墨綠毒液，濺蝕目標肌膚使其持續劇痛。'
  },
  {
    id: 'SK80108',
    name: '逃跑',
    trainerNpcId: 'creature_only',
    trainer: '原生野獸',
    priceSilver: 0,
    category: 'defense',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 10, mpCost: 0 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'stealth',
        durationTicks: 1
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['creature', 'flee'],
    description: '受驚之下拔足狂奔，藉草叢遮蔽迅速溜出戰線。'
  },
  {
    id: 'SK80109',
    name: '衝撞',
    trainerNpcId: 'creature_only',
    trainer: '原生野獸',
    priceSilver: 0,
    category: 'attack',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['vanguard'],
    costs: { baseAgCost: 18, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'VIT', multiplier: 1.25 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.9, P: 0.1, M: 0 } }
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['creature', 'charge'],
    description: '低垂硬角猛力前衝，以全身衝力撞擊迎面之敵。'
  },
  {
    id: 'SK80110',
    name: '詛咒',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 240,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 14 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'curse',
        durationTicks: 2
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['magic', 'curse'],
    description: '吐出晦暗咒語烙印對手心神，抵銷其即將獲得的防護祝福。'
  },
  {
    id: 'SK80111',
    name: '厄運',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 280,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 20, mpCost: 16 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'doom',
        durationTicks: 3
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['magic', 'doom'],
    description: '引冥界不祥氣息環繞目標，層層堆疊引爆厄難。'
  },
  {
    id: 'SK80112',
    name: '腐蝕',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 220,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 12 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'decay',
        durationTicks: 3
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['magic', 'acid'],
    description: '甩出強酸液珠淋在敵怪護甲與軀體上，漸進蝕爛其生機。'
  },
  {
    id: 'SK80113',
    name: '沉默',
    trainerNpcId: 'attendant',
    trainer: '侍祭',
    priceSilver: 200,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'aider'],
    costs: { baseAgCost: 16, mpCost: 10 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'silence',
        durationTicks: 2
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['holy', 'silence'],
    description: '指尖微光按向對方喉口，扼制其發聲與調動魔力的能力。'
  },
  {
    id: 'SK80114',
    name: '麻痺',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 220,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 12 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'paralysis',
        durationTicks: 2
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['magic', 'electric'],
    description: '釋放微弱雷光刺擊對手肌肉，使其手足痙攣難以發力。'
  },
  {
    id: 'SK80115',
    name: '混亂',
    trainerNpcId: 'kaidra',
    trainer: '凱德拉',
    priceSilver: 200,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    allowedPositions: ['guerrilla', 'rearguard'],
    costs: { baseAgCost: 16, mpCost: 10 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'confusion',
        durationTicks: 2
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['magic', 'mind'],
    description: '吹響惑心哨音干擾敵方神智，使其招式步調大亂。'
  },
  {
    id: 'SK80116',
    name: '催眠',
    trainerNpcId: 'caregiver',
    trainer: '看護',
    priceSilver: 200,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'support'],
    allowedPositions: ['aider', 'rearguard'],
    costs: { baseAgCost: 18, mpCost: 12 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'sleep',
        durationTicks: 2
      }
    ],
    tokenContributions: { mercy: 1 },
    tags: ['support', 'sleep'],
    description: '灑出安魂草花粉，讓躁動的魔物沉沉睡去。'
  },
  {
    id: 'SK80117',
    name: '追獵',
    trainerNpcId: 'creature_only',
    trainer: '原生野獸',
    priceSilver: 0,
    category: 'recon',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'scout'],
    allowedPositions: ['vanguard', 'guerrilla'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'apply_attachment',
        targetScope: 'self',
        attachmentId: 'pursuing',
        durationTicks: 3
      }
    ],
    tokenContributions: { aware: 1 },
    tags: ['creature', 'pursuit'],
    description: '盯緊逃竄的獵物氣息，跨越地形緊追不捨。'
  },

  // --- 作業步 (Work) ---
  {
    id: 'SK70301',
    name: '粉碎打擊',
    trainerNpcId: 'foreman',
    trainer: '工頭',
    priceSilver: 200,
    category: 'work',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'work'],
    allowedPositions: ['vanguard', 'guerrilla'],
    equipmentProfiles: [{ weaponTypes: ['hammer', 'two_handed_hammer', 'axe', 'two_handed_axe'] }],
    costs: { baseAgCost: 22, mpCost: 0 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.25 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.9, P: 0.1, M: 0 } }
      },
      {
        type: 'dispose_token',
        targetCategories: ['mechanism', 'environment'],
        disposalCount: 1
      }
    ],
    tokenContributions: { might: 1, labor: 1 },
    tags: ['work', 'attack', 'clearing'],
    description: '大錘灌注全身力道重擊，既能擊傷近身魔物，亦能砸碎機關硬石。'
  },
  {
    id: 'SK70302',
    name: '翻找',
    trainerNpcId: 'quinby',
    trainer: '昆比',
    priceSilver: 140,
    category: 'work',
    tier: 1,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    allowedPositions: ['guerrilla', 'aider', 'rearguard'],
    costs: { baseAgCost: 14, mpCost: 0 },
    effects: [
      {
        type: 'harvest_corpse',
        extractType: 'standard',
        bonusDropCount: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['carcass', 'mechanism'],
        disposalCount: 1
      }
    ],
    tokenContributions: { foison: { count: 1, condition: 'on_corpse_harvest' }, labor: 1 },
    tags: ['work', 'loot'],
    description: '快速翻檢倒臥殘骸與散落箱匣，找尋堪用之物。'
  },

  // --- 常駐被動技能 (Permanent Passive Skills - Ticket 04) ---
  {
    id: 'SK60001',
    name: '雙持心得',
    trainerNpcId: 'quest_reward',
    trainer: '支線傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'passive',
    costs: { baseAgCost: 0, mpCost: 0 },
    effects: [
      {
        type: 'passive_modifier',
        dualWieldUnlock: true
      }
    ],
    tags: ['passive', 'dual_wield'],
    description: '掌握雙手協調平衡之道，副手得以裝備單手武器展開連擊。'
  },
  {
    id: 'SK60002',
    name: '草木辨識',
    trainerNpcId: 'quest_reward',
    trainer: '支線傳承',
    priceSilver: 0,
    category: 'gather',
    tier: 2,
    activation: 'passive',
    costs: { baseAgCost: 0, mpCost: 0 },
    effects: [
      {
        type: 'passive_modifier',
        attributeModifiers: { DEX: 2, SPR: 2 }
      }
    ],
    tags: ['passive', 'gather', 'herb'],
    description: '常年採藥培養出的草木靈性，常駐提升靈巧與精神。'
  },
  {
    id: 'SK60003',
    name: '重裝步伐',
    trainerNpcId: 'quest_reward',
    trainer: '支線傳承',
    priceSilver: 0,
    category: 'defense',
    tier: 2,
    activation: 'passive',
    costs: { baseAgCost: 0, mpCost: 0 },
    effects: [
      {
        type: 'passive_modifier',
        encumbranceThresholdOffset: 15
      }
    ],
    tags: ['passive', 'encumbrance'],
    description: '下盤沉穩如山，大幅提高負重上限與重甲負擔門檻。'
  },
  {
    id: 'SK60004',
    name: '危機直覺',
    trainerNpcId: 'quest_reward',
    trainer: '支線傳承',
    priceSilver: 0,
    category: 'recon',
    tier: 2,
    activation: 'passive',
    costs: { baseAgCost: 0, mpCost: 0 },
    effects: [
      {
        type: 'passive_modifier',
        attributeModifiers: { AGI: 2, LUK: 2 }
      }
    ],
    tags: ['passive', 'recon', 'dodge'],
    description: '生死關頭磨礪出的第六感，常駐提升敏捷與幸運。'
  },
  {
    id: 'SK60005',
    name: '魔力節流',
    trainerNpcId: 'quest_reward',
    trainer: '支線傳承',
    priceSilver: 0,
    category: 'support',
    tier: 2,
    activation: 'passive',
    costs: { baseAgCost: 0, mpCost: 0 },
    effects: [
      {
        type: 'passive_modifier',
        attributeModifiers: { INT: 2, SPR: 2 }
      }
    ],
    tags: ['passive', 'magic'],
    description: '平復躁動魔力的冥想呼吸法，常駐提升智力與精神。'
  },

  // --- 支線獎勵進階/複合技能 (Composite Quest Skills - Ticket 04) ---
  {
    id: 'SK40206',
    name: '巧手拆解',
    trainerNpcId: 'quest_reward',
    trainer: '老斥侯秘傳',
    priceSilver: 0,
    category: 'recon',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['scout', 'work'],
    costs: { baseAgCost: 18, mpCost: 8 },
    effects: [
      {
        type: 'offset_interference',
        count: 1
      },
      {
        type: 'handle_environment',
        action: 'clear',
        maxCount: 1
      },
      {
        type: 'dispose_token',
        targetCategories: ['mechanism', 'environment'],
        disposalCount: 1
      }
    ],
    tokenContributions: { aware: 1, labor: 1 },
    tags: ['recon', 'work', 'utility'],
    description: '老斥侯親授秘傳手藝，抵消干擾並徹底拆除路徑上的機關陷阱。'
  },
  {
    id: 'SK30206',
    name: '戰地整備',
    trainerNpcId: 'quest_reward',
    trainer: '看護秘傳',
    priceSilver: 0,
    category: 'support',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'work'],
    costs: { baseAgCost: 20, mpCost: 10 },
    effects: [
      {
        type: 'cleanse_attachment',
        targetScope: 'single_ally',
        cleanseMode: 'random_negative',
        maxCount: 1
      },
      {
        type: 'gather_resource',
        resourceKinds: ['herb', 'mineral'],
        baseYield: 2
      },
      {
        type: 'dispose_token',
        targetCategories: ['resource'],
        disposalCount: 1
      }
    ],
    tokenContributions: { mercy: 1, foison: { count: 1, condition: 'on_resource_gather' } },
    tags: ['support', 'work'],
    description: '臨危不亂地處理隊員負面創傷，同時迅速回收可貴資源。'
  },
  {
    id: 'SK50206',
    name: '加固掩體',
    trainerNpcId: 'quest_reward',
    trainer: '工頭秘傳',
    priceSilver: 0,
    category: 'work',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work', 'counter'],
    costs: { baseAgCost: 22, mpCost: 12 },
    effects: [
      {
        type: 'execute_work_task',
        taskType: 'construction',
        progressValue: 3
      },
      {
        type: 'shield',
        targetScope: 'all_allies',
        shieldAmount: { fixedValue: 30 }
      },
      {
        type: 'dispose_token',
        targetCategories: ['environment'],
        disposalCount: 1
      }
    ],
    tokenContributions: { labor: 2, endur: 1 },
    tags: ['work', 'fortify', 'shield'],
    description: '以硬木與岩楔迅速構築堅固擋板，推進工項並為全隊抵擋衝擊。'
  },
  {
    id: 'SK50207',
    name: '震地碎擊',
    trainerNpcId: 'quest_reward',
    trainer: '佛卡傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'work'],
    equipmentProfiles: [{ weaponTypes: ['two_handed_hammer', 'hammer'] }],
    costs: { baseAgCost: 22, mpCost: 10 },
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.15 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 1.0, P: 0, M: 0 } }
      },
      {
        type: 'dispose_token',
        targetCategories: ['environment', 'mechanism'],
        disposalCount: 1
      }
    ],
    tokenContributions: { might: 1, labor: 1 },
    tags: ['attack', 'work', 'hammer', 'aoe'],
    description: '重錘撼地激起震盪衝擊波，重創敵方全體並震碎阻礙標記。'
  },
  {
    id: 'SK50208',
    name: '應急修補',
    trainerNpcId: 'quest_reward',
    trainer: '工項傳承',
    priceSilver: 0,
    category: 'work',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['work'],
    costs: { baseAgCost: 16, mpCost: 6 },
    effects: [
      {
        type: 'dispose_token',
        targetCategories: ['mechanism', 'environment'],
        disposalCount: 2,
        bonusContributions: { labor: 1, aware: 1 }
      },
      {
        type: 'execute_work_task',
        taskType: 'repair',
        progressValue: 25
      }
    ],
    tokenContributions: { labor: 1, aware: 1 },
    tags: ['work', 'repair'],
    description: '熟練修整受損水閘、吊橋或機關，使路徑恢復暢通。'
  },
  {
    id: 'SK20208',
    name: '貼身護衛',
    trainerNpcId: 'quest_reward',
    trainer: '綠洲衛隊傳承',
    priceSilver: 0,
    category: 'defense',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['support', 'counter'],
    equipmentProfiles: [{ requireShield: true }],
    costs: { baseAgCost: 20, mpCost: 10 },
    effects: [
      {
        type: 'shield',
        targetScope: 'all_allies',
        shieldAmount: { primaryStat: 'VIT', multiplier: 0.6, fixedValue: 25 },
        durationTicks: 2
      },
      {
        type: 'intercept_guard',
        targetScope: 'single_ally',
        damageTransferRatio: 0.5,
        selfDamageMitigationRatio: 0.3
      }
    ],
    tokenContributions: { endur: 2, mercy: 1 },
    tags: ['defense', 'shield', 'guard'],
    description: '持盾挺身護在隊友與保護目標身前，承受撲擊並分攤傷害。'
  },

  // --- 種族/屬性特攻與武器流派技能 (Slayer & Weapon Archetype Skills - Ticket 05) ---
  {
    id: 'SK70208',
    name: '鎮魂曲',
    trainerNpcId: 'quest_reward',
    trainer: '聖所侍祭傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'support'],
    equipmentProfiles: [{ weaponTypes: ['one_handed_staff', 'two_handed_staff'] }],
    costs: { baseAgCost: 22, mpCost: 14 },
    element: 'light',
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'ranged',
        element: 'light',
        scaling: { primaryStat: 'SPR', secondaryStat: 'INT', multiplier: 1.25 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 0, M: 1.0 } },
        conditionalMultiplier: {
          condition: 'target_race',
          targetRaces: ['人形', '亞人'],
          factor: 1.5
        }
      },
      {
        type: 'cleanse_attachment',
        targetScope: 'all_allies',
        cleanseMode: 'random_negative',
        maxCount: 1
      }
    ],
    tokenContributions: { might: 1, mercy: 1 },
    tags: ['attack', 'support', 'holy', 'slayer'],
    description: '聖女傳承之微光安魂歌，超渡受蝕亡骸並洗滌全隊負面創傷。'
  },
  {
    id: 'SK50209',
    name: '破殼重擊',
    trainerNpcId: 'quest_reward',
    trainer: '工頭傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    equipmentProfiles: [{ weaponTypes: ['hammer', 'two_handed_hammer'] }],
    costs: { baseAgCost: 20, mpCost: 8 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.2 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 1.0, P: 0, M: 0 } },
        conditionalMultiplier: {
          condition: 'target_race',
          targetRaces: ['昆蟲', '無機物'],
          factor: 1.55
        }
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['attack', 'blunt', 'slayer'],
    description: '重錘灌注蠻力砸擊硬甲，對甲殼昆蟲與無機岩怪造成毀滅性重創。'
  },
  {
    id: 'SK10210',
    name: '刈草斬',
    trainerNpcId: 'quest_reward',
    trainer: '城寨巡林隊傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'work'],
    equipmentProfiles: [{ weaponTypes: ['one_handed_sword', 'two_handed_sword', 'axe', 'two_handed_axe'] }],
    costs: { baseAgCost: 18, mpCost: 8 },
    element: 'wind',
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        range: 'melee',
        element: 'wind',
        scaling: { primaryStat: 'STR', secondaryStat: 'DEX', multiplier: 1.05 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.9, B: 0, P: 0, M: 0.1 } },
        conditionalMultiplier: {
          condition: 'target_race',
          targetRaces: ['植物'],
          factor: 1.5
        }
      },
      {
        type: 'gather_resource',
        resourceKinds: ['herb', 'wood'],
        baseYield: 1
      }
    ],
    tokenContributions: { might: 1, foison: { count: 1, condition: 'on_resource_gather' } },
    tags: ['attack', 'work', 'slash', 'slayer', 'aoe'],
    description: '如刈除草木般揮出狂風橫掃，重創敵方全體並割取林間資源。'
  },
  {
    id: 'SK10209',
    name: '穿鱗刺',
    trainerNpcId: 'quest_reward',
    trainer: '綠洲獵人傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    equipmentProfiles: [{ weaponTypes: ['dagger', 'spear', 'lance', 'bow'] }],
    costs: { baseAgCost: 18, mpCost: 8 },
    element: 'water',
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        hits: 3,
        range: 'melee',
        element: 'water',
        scaling: { primaryStat: 'DEX', secondaryStat: 'AGI', multiplier: 0.55 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.1, B: 0, P: 0.9, M: 0 } },
        conditionalMultiplier: {
          condition: 'target_race',
          targetRaces: ['爬蟲', '水棲'],
          factor: 1.5
        }
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['attack', 'pierce', 'slayer', 'combo'],
    description: '針對爬蟲厚鱗與水棲硬殼實施高速三連突刺，連擊貫穿弱點。'
  },
  {
    id: 'SK10208',
    name: '伏獸勁',
    trainerNpcId: 'quest_reward',
    trainer: '荒原老斥侯傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    equipmentProfiles: [{ weaponTypes: ['knuckle', 'spear', 'bow'] }],
    costs: { baseAgCost: 18, mpCost: 8 },
    element: 'earth',
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        element: 'earth',
        scaling: { primaryStat: 'STR', secondaryStat: 'DEX', multiplier: 1.15 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.6, P: 0.4, M: 0 } },
        conditionalMultiplier: {
          condition: 'target_race',
          targetRaces: ['野獸'],
          factor: 1.45
        }
      },
      {
        type: 'apply_attachment',
        targetScope: 'single_enemy',
        attachmentId: 'slow',
        durationTicks: 2
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['attack', 'beast', 'slayer'],
    description: '老練獵戶壓制荒原猛獸之鎖勁，重創野獸並使其腳步遲滯。'
  },
  {
    id: 'SK10213',
    name: '除穢炎擊',
    trainerNpcId: 'quest_reward',
    trainer: '醫護防疫傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    equipmentProfiles: [{ weaponTypes: ['one_handed_sword', 'two_handed_sword', 'one_handed_staff', 'two_handed_staff'] }],
    costs: { baseAgCost: 20, mpCost: 10 },
    element: 'fire',
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        element: 'fire',
        scaling: { primaryStat: 'INT', secondaryStat: 'STR', multiplier: 1.2 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.5, B: 0, P: 0, M: 0.5 } },
        conditionalMultiplier: {
          condition: 'target_element',
          targetElements: ['poison'],
          factor: 1.45
        }
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['attack', 'fire', 'slayer'],
    description: '武器附著炙熱烈焰斬擊，徹底焚淨毒素與沼澤瘴氣。'
  },
  {
    id: 'SK10211',
    name: '貫陣突擊',
    trainerNpcId: 'quest_reward',
    trainer: '蓋勒烏札戰術筆記',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    equipmentProfiles: [{ weaponTypes: ['lance', 'spear'] }],
    costs: { baseAgCost: 20, mpCost: 10 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', secondaryStat: 'DEX', multiplier: 1.35 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 1.0, M: 0 } },
        conditionalMultiplier: {
          condition: 'target_preemptive',
          factor: 1.5
        }
      },
      {
        type: 'strip_preemptive',
        targetScope: 'single_enemy',
        maxCount: 1
      }
    ],
    tokenContributions: { might: 1, aware: 1 },
    tags: ['attack', 'pierce', 'anti_preemptive'],
    description: '持長槍全速正面突進貫擊，專門迎擊先攻撲擊並造成巨額穿透傷害。'
  },
  {
    id: 'SK10212',
    name: '遊身掌',
    trainerNpcId: 'quest_reward',
    trainer: '武術傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    equipmentProfiles: [{ weaponTypes: ['knuckle'] }],
    costs: { baseAgCost: 16, mpCost: 8 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        hits: 3,
        range: 'melee',
        scaling: { primaryStat: 'AGI', secondaryStat: 'STR', multiplier: 0.5 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.7, P: 0.3, M: 0 } },
        conditionalMultiplier: {
          condition: 'target_hp_lt_50',
          factor: 1.4
        }
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['attack', 'knuckle', 'combo'],
    description: '穿梭敵陣縫隙的步法與連綿三掌，連擊負傷目標要害。'
  },
  {
    id: 'SK10214',
    name: '背刺',
    trainerNpcId: 'quest_reward',
    trainer: '藍舌殘卷反制技',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'scout'],
    equipmentProfiles: [{ weaponTypes: ['dagger', 'bow'] }],
    costs: { baseAgCost: 18, mpCost: 8 },
    element: 'dark',
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        element: 'dark',
        scaling: { primaryStat: 'DEX', secondaryStat: 'AGI', multiplier: 1.35 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0.2, B: 0, P: 0.8, M: 0 } },
        conditionalMultiplier: {
          condition: 'target_race',
          targetRaces: ['亞人', '人形'],
          factor: 1.5
        }
      },
      {
        type: 'strip_preemptive',
        targetScope: 'single_enemy',
        maxCount: 1
      }
    ],
    tokenContributions: { might: 1, aware: 1 },
    tags: ['attack', 'dark', 'slayer', 'scout'],
    description: '潛入死角發動一記致命的穿心背刺，對人形與亞人特攻並剝除先攻。'
  },
  {
    id: 'SK50210',
    name: '破壞性工程',
    trainerNpcId: 'quest_reward',
    trainer: '斯提爾工匠傳承',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter', 'work'],
    equipmentProfiles: [{ weaponTypes: ['hammer', 'two_handed_hammer', 'spear', 'lance'] }],
    costs: { baseAgCost: 20, mpCost: 10 },
    effects: [
      {
        type: 'damage',
        targetScope: 'single_enemy',
        range: 'melee',
        scaling: { primaryStat: 'STR', multiplier: 1.35 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0.7, P: 0.3, M: 0 } },
        conditionalMultiplier: {
          condition: 'target_race',
          targetRaces: ['無機物'],
          factor: 1.5
        }
      },
      {
        type: 'dispose_token',
        targetCategories: ['mechanism'],
        disposalCount: 1
      }
    ],
    tokenContributions: { might: 1, labor: 1 },
    tags: ['attack', 'work', 'mechanism', 'slayer'],
    description: '運用工匠拆解原理集中全力重擊結構樞紐，重創無機物並拆除機關標記。'
  },
  {
    id: 'SK70209',
    name: '懲戒之光',
    trainerNpcId: 'quest_reward',
    trainer: '寧根海姆殘卷研究',
    priceSilver: 0,
    category: 'attack',
    tier: 2,
    activation: 'active',
    timing: 'on_action_turn',
    allowedActions: ['counter'],
    equipmentProfiles: [{ weaponTypes: ['one_handed_staff', 'two_handed_staff'] }],
    costs: { baseAgCost: 22, mpCost: 14 },
    element: 'light',
    effects: [
      {
        type: 'damage',
        targetScope: 'all_enemies',
        range: 'ranged',
        element: 'light',
        scaling: { primaryStat: 'INT', multiplier: 1.2 },
        sbpmMode: { mode: 'fixed', spectrum: { S: 0, B: 0, P: 0, M: 1.0 } },
        conditionalMultiplier: {
          condition: 'target_element',
          targetElements: ['dark'],
          factor: 1.6
        }
      }
    ],
    tokenContributions: { might: 1 },
    tags: ['attack', 'magic', 'holy', 'slayer', 'aoe'],
    description: '引導純淨聖光降下神聖制裁，對敵方全體造成毀滅打擊，對暗屬性魔物造成強效重創。'
  }
];

export const SKILLS_BY_ID: Map<string, MasterSkill> = new Map();
for (const s of SEEDED_SKILLS) {
  SKILLS_BY_ID.set(s.id, s);
}

export function findMasterSkill(id: string): MasterSkill | undefined {
  return SKILLS_BY_ID.get(id);
}

export interface SkillUsageSpec {
  allowedPositions: string[];
  allowedActions: string[];
  effectSummary: string;
}

const CANONICAL_POSITIONS: readonly PartyPosition[] = ['vanguard', 'guerrilla', 'aider', 'rearguard'];
const ACTION_POSITIONS_MAP: Record<string, readonly PartyPosition[]> = {
  support: ['vanguard', 'aider', 'rearguard'],
  scout: ['vanguard', 'guerrilla', 'rearguard'],
  counter: ['vanguard', 'aider', 'rearguard'],
  work: ['guerrilla', 'aider', 'rearguard']
};

export function formatSkillUsageSpec(skill: MasterSkill): SkillUsageSpec {
  const isPassive = skill.activation === 'passive' || !skill.allowedActions?.length;
  const allowedActions = isPassive
    ? ['passive']
    : Array.from(new Set(skill.allowedActions!));

  let allowedPositions: string[];
  if (skill.allowedPositions && skill.allowedPositions.length > 0) {
    allowedPositions = Array.from(new Set(skill.allowedPositions));
  } else if (isPassive) {
    allowedPositions = [...CANONICAL_POSITIONS];
  } else {
    const posSet = new Set<PartyPosition>();
    for (const act of allowedActions) {
      for (const pos of ACTION_POSITIONS_MAP[act] ?? CANONICAL_POSITIONS) {
        posSet.add(pos);
      }
    }
    allowedPositions = CANONICAL_POSITIONS.filter((p) => posSet.has(p));
  }

  const desc = skill.description.trim();
  const tokenNote = skill.tokenEffect?.trim();
  const effectSummary = tokenNote && !desc.includes(tokenNote) ? `${desc}；${tokenNote}` : desc;

  return {
    allowedPositions,
    allowedActions,
    effectSummary
  };
}
