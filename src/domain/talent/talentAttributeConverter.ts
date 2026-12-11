import type { Attributes } from '../character/types';
import type { MasterTalent } from './types';

export interface TalentAttributeBreakdown {
  /** 天賦提供的固定屬性加成 (如 力量 I: STR +1) */
  readonly flatBonus: Attributes;
  /**
   * 點數間比例轉化獲得的屬性加成
   * 嚴格只以「純配點屬性」(pureAllocatedAttributes) 作為前段計算標準，
   * 絕不計入裝備加成、技能加成或天賦自身的固定屬性加成，亦不進行二次套娃轉化。
   */
  readonly convertedBonus: Attributes;
  /** 純配點 + 天賦固定加成 + 純配點轉化加成 的總和（不含裝備與技能效果） */
  readonly totalBeforeEquipmentAndSkills: Attributes;
}

const ZERO_ATTRIBUTES: Attributes = {
  STR: 0,
  AGI: 0,
  VIT: 0,
  INT: 0,
  DEX: 0,
  LUK: 0,
  SPR: 0,
};

/**
 * 計算已啟用天賦的屬性加成與點數間轉化。
 *
 * 核心規則：
 * 所有的點數間轉化（VIT->SPR, VIT->INT, DEX->INT, SPR->INT, STR->INT, (STR+VIT)->INT），
 * 前段的標準「只採計純粹加點屬性 (pureAllocatedAttributes)」，
 * 不包含裝備、技能 Buff、或天賦固定屬性加成 (flatBonus)，也不會將轉化後的 SPR 再次轉化為 INT。
 */
export function calculateTalentAttributeBreakdown(
  pureAllocatedAttributes: Readonly<Attributes>,
  activeTalents: readonly MasterTalent[]
): TalentAttributeBreakdown {
  const flatBonus: Attributes = { ...ZERO_ATTRIBUTES };

  let sprFromVitRatio = 0;
  let sprFromIntRatio = 0;
  let dexFromIntRatio = 0;
  let intFromVitRatio = 0;
  let intFromDexRatio = 0;
  let intFromSprRatio = 0;
  let intFromStrRatio = 0;
  let intFromStrVitSumRatio = 0;
  let agiFromStrRatio = 0;
  let vitFromIntRatio = 0;
  let strFromLukRatio = 0;
  let agiFromLukRatio = 0;
  let dexFromLukRatio = 0;
  let vitFromLukRatio = 0;
  let intFromLukRatio = 0;

  for (const talent of activeTalents) {
    const mod = talent.modifiers;
    if (mod.attributes) {
      if (mod.attributes.STR) flatBonus.STR += mod.attributes.STR;
      if (mod.attributes.AGI) flatBonus.AGI += mod.attributes.AGI;
      if (mod.attributes.VIT) flatBonus.VIT += mod.attributes.VIT;
      if (mod.attributes.INT) flatBonus.INT += mod.attributes.INT;
      if (mod.attributes.DEX) flatBonus.DEX += mod.attributes.DEX;
      if (mod.attributes.LUK) flatBonus.LUK += mod.attributes.LUK;
      if (mod.attributes.SPR) flatBonus.SPR += mod.attributes.SPR;
    }

    if (mod.sprFromVitRatio) sprFromVitRatio += mod.sprFromVitRatio;
    if (mod.sprFromIntRatio) sprFromIntRatio += mod.sprFromIntRatio;
    if (mod.dexFromIntRatio) dexFromIntRatio += mod.dexFromIntRatio;
    if (mod.intFromVitRatio) intFromVitRatio += mod.intFromVitRatio;
    if (mod.intFromDexRatio) intFromDexRatio += mod.intFromDexRatio;
    if (mod.intFromSprRatio) intFromSprRatio += mod.intFromSprRatio;
    if (mod.intFromStrRatio) intFromStrRatio += mod.intFromStrRatio;
    if (mod.intFromStrVitSumRatio) intFromStrVitSumRatio += mod.intFromStrVitSumRatio;
    if (mod.agiFromStrRatio) agiFromStrRatio += mod.agiFromStrRatio;
    if (mod.vitFromIntRatio) vitFromIntRatio += mod.vitFromIntRatio;
    if (mod.strFromLukRatio) strFromLukRatio += mod.strFromLukRatio;
    if (mod.agiFromLukRatio) agiFromLukRatio += mod.agiFromLukRatio;
    if (mod.dexFromLukRatio) dexFromLukRatio += mod.dexFromLukRatio;
    if (mod.vitFromLukRatio) vitFromLukRatio += mod.vitFromLukRatio;
    if (mod.intFromLukRatio) intFromLukRatio += mod.intFromLukRatio;
  }

  // 嚴格僅使用 pureAllocatedAttributes 作為前段轉化基數
  const convertedStr = Math.floor(pureAllocatedAttributes.LUK * strFromLukRatio);
  const convertedAgi = Math.floor(
    pureAllocatedAttributes.STR * agiFromStrRatio +
      pureAllocatedAttributes.LUK * agiFromLukRatio
  );
  const convertedVit = Math.floor(
    pureAllocatedAttributes.INT * vitFromIntRatio +
      pureAllocatedAttributes.LUK * vitFromLukRatio
  );
  const convertedDex = Math.floor(
    pureAllocatedAttributes.INT * dexFromIntRatio +
      pureAllocatedAttributes.LUK * dexFromLukRatio
  );
  const convertedSpr = Math.floor(
    pureAllocatedAttributes.VIT * sprFromVitRatio +
      pureAllocatedAttributes.INT * sprFromIntRatio
  );
  const convertedInt = Math.floor(
    pureAllocatedAttributes.VIT * intFromVitRatio +
      pureAllocatedAttributes.DEX * intFromDexRatio +
      pureAllocatedAttributes.SPR * intFromSprRatio +
      pureAllocatedAttributes.STR * intFromStrRatio +
      (pureAllocatedAttributes.STR + pureAllocatedAttributes.VIT) * intFromStrVitSumRatio +
      pureAllocatedAttributes.LUK * intFromLukRatio
  );

  const convertedBonus: Attributes = {
    ...ZERO_ATTRIBUTES,
    STR: convertedStr,
    AGI: convertedAgi,
    VIT: convertedVit,
    INT: convertedInt,
    DEX: convertedDex,
    SPR: convertedSpr,
  };

  const totalBeforeEquipmentAndSkills: Attributes = {
    STR: pureAllocatedAttributes.STR + flatBonus.STR + convertedBonus.STR,
    AGI: pureAllocatedAttributes.AGI + flatBonus.AGI + convertedBonus.AGI,
    VIT: pureAllocatedAttributes.VIT + flatBonus.VIT + convertedBonus.VIT,
    INT: pureAllocatedAttributes.INT + flatBonus.INT + convertedBonus.INT,
    DEX: pureAllocatedAttributes.DEX + flatBonus.DEX + convertedBonus.DEX,
    LUK: pureAllocatedAttributes.LUK + flatBonus.LUK + convertedBonus.LUK,
    SPR: pureAllocatedAttributes.SPR + flatBonus.SPR + convertedBonus.SPR,
  };

  return {
    flatBonus,
    convertedBonus,
    totalBeforeEquipmentAndSkills,
  };
}
