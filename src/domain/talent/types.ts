import type { RaceType, AttributeKey } from '../character/types';

export interface TalentUnlockCondition { readonly counters?: Record<string, number>; readonly flags?: readonly string[]; }
export interface TalentModifier {
  readonly attributes?: Partial<Record<AttributeKey, number>>;
  readonly tradeDiscountRate?: number;
  readonly agCostReduction?: number;
  readonly cosmeticBadge?: string;
  readonly penalty?: string;
  readonly carryWeightBonus?: number;
  readonly carryAgPenaltyImmunity?: boolean;
  readonly blacksmithDiscountRate?: number;
  readonly vanguardLowHpAllyPhysDefBonus?: number;
  readonly sprFromVitRatio?: number;
  readonly intFromVitRatio?: number;
  readonly intFromDexRatio?: number;
  readonly dexFromIntRatio?: number;
  readonly sprFromIntRatio?: number;
  readonly agiFromStrRatio?: number;
  readonly vitFromIntRatio?: number;
  readonly strFromLukRatio?: number;
  readonly agiFromLukRatio?: number;
  readonly dexFromLukRatio?: number;
  readonly vitFromLukRatio?: number;
  readonly intFromLukRatio?: number;
  readonly weaponBasePenaltyRate?: number;
  readonly defToPhysDamageRatio?: number;
  readonly highAgCostReductionRate?: number;
  readonly lowHpAgCostReductionRate?: number;
  readonly castSpeedBonusRate?: number;
  readonly potionPotencyBonusRate?: number;
  readonly natureGatheringBonusRate?: number;
  readonly elementalPhysicalBonusRate?: number;
  readonly elementalMagicBonusRate?: number;
  readonly partyScalingBonusRate?: number;
  readonly randomEventRateBonus?: number;
  readonly supportLastActionBonusRate?: number;
  readonly counterHitMarkedBonusRate?: number;
  readonly workLastActionDropBonusRate?: number;
  readonly statusAilmentRegenBonusRate?: number;
  readonly statusAilmentReflectRate?: number;
  readonly killAgRecovery?: number;
  readonly killHitRateBuff?: boolean;
  readonly lowWeightDexBonus?: number;
  readonly magicEvasionFromAgiRatio?: number;
  readonly equipmentTrainingPhysDefBonus?: number;
  readonly weaponTrainingBonusRate?: number;
  readonly expCostReductionRate?: Partial<Record<AttributeKey, number>>;
  readonly npcRewardBonusRate?: number;
  readonly sellingPriceBonusRate?: number;
  readonly trapSuccessBonusRate?: number;
  readonly trapMaterialDropBonusRate?: number;
  readonly trapAgRecovery?: number;
  readonly itemPreserveChance?: number;
  readonly innDiscountRate?: number;
  readonly tavernDiscountRate?: number;
  readonly brokerDiscountRate?: number;
  readonly coldImmunity?: boolean;
  readonly environmentalPhysDamageReduction?: number;
  readonly physDamageReductionRate?: number;
  readonly bluntDamageBonusRate?: number;
  readonly pierceDamageBonusRate?: number;
  readonly slashDamageBonusRate?: number;
  readonly magicDamageBonusRate?: number;
  readonly rangedDamageBonusRate?: number;
  readonly dualWieldDecayReductionRate?: number;
  readonly evasionBonusRate?: number;
  readonly downedAllyEvasionBonusRate?: number;
  readonly soloScalingPhysDefPerMissingAlly?: number;
  readonly awareContributionBonusRate?: number;
  readonly foisonContributionBonusRate?: number;
  readonly mercyContributionBonusRate?: number;
  readonly laborContributionBonusRate?: number;
  readonly autoConsumableAgReductionRate?: number;
  readonly autoConsumablePotencyBonusRate?: number;
  readonly supportMpReductionRate?: number;
  readonly environmentActionAgReductionRate?: number;
  readonly dailyMailSilverLimitBonusRate?: number;
  readonly workInterferenceImmunityCount?: number;
  readonly reviveAtOneHpOncePerMission?: boolean;
  readonly downedAllyAgReductionRate?: number;
  readonly favoredEnvironmentKeys?: readonly string[];
  readonly critDamageTakenReductionRate?: number;
  readonly retaliationCounterBonusRate?: number;
  readonly heavyAgActionPotencyBonusRate?: number;
  readonly targetDamageReductionOnMagicHitRate?: number;
  readonly mpSpentSelfHealRatio?: number;
  readonly endurContributionBonusRate?: number;
  readonly mightContributionBonusRate?: number;
  readonly silverDefenseScalingDenominator?: number;
  readonly silverDefenseMaxBonusRate?: number;
  readonly intFromSprRatio?: number;
  readonly intFromStrRatio?: number;
  readonly intFromStrVitSumRatio?: number;
  readonly critRateBonusRate?: number;
  readonly hitRateBonusRate?: number;
  readonly receivedSupportHealBonusRate?: number;
  readonly supportPotencyBonusRate?: number;
  readonly missingHpDamageScalingRate?: number;
  readonly lowHpTargetDamageBonusRate?: number;
  readonly allyNextActionDamageBuffRate?: number;
  readonly extraSkillSlots?: number;
}

export interface RaceTalentConfig {
  readonly unlock?: TalentUnlockCondition;
  readonly synthesizedFrom?: readonly string[];
}

export interface MasterTalent {
  readonly id: string;
  readonly canonicalId?: string;
  readonly legacyId?: string;
  readonly race?: RaceType;
  readonly races?: readonly RaceType[];
  readonly raceConfigs?: Partial<Record<RaceType, RaceTalentConfig>>;
  readonly name: string;
  readonly description: string;
  readonly unlock: TalentUnlockCondition;
  readonly modifiers: TalentModifier;
  readonly synthesizedFrom?: readonly string[];
  readonly tier?: 1 | 2 | 3 | 'fusion';
  readonly exclusiveGroup?: string;
  readonly isPassivePass?: boolean;
}

export function validateTalentSchema(t: MasterTalent): boolean {
  const hasRaceBinding =
    typeof t.race === 'string' ||
    (Array.isArray(t.races) && t.races.length > 0) ||
    (typeof t.raceConfigs === 'object' && t.raceConfigs !== null && Object.keys(t.raceConfigs).length > 0);
  return typeof t.id === 'string' && typeof t.name === 'string' && typeof t.unlock === 'object' && hasRaceBinding;
}
