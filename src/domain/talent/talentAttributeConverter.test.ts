import { describe, it, expect } from 'vitest';
import { calculateTalentAttributeBreakdown } from './talentAttributeConverter';
import { MASTER_TALENTS } from '../../data/talents/masterTalents';
import type { Attributes } from '../character/types';

function getTalent(id: string) {
  const found = MASTER_TALENTS.find((t) => t.id === id || t.legacyId === id);
  if (!found) throw new Error(`Talent not found: ${id}`);
  return found;
}

describe('calculateTalentAttributeBreakdown (Pure Allocated Attribute Conversion Rule)', () => {
  const basePureAllocated: Attributes = {
    STR: 50,
    AGI: 30,
    VIT: 100,
    INT: 20,
    DEX: 80,
    LUK: 25,
    SPR: 60,
  };

  it('1. 僅採計純粹加點屬性 (pureAllocatedAttributes)，忽略同批啟用天賦提供的固定屬性加成', () => {
    // 啟用：體質 III (VIT +3)、熊靈 II (STR +1, VIT +1)、體技心 II (VIT 8% 轉 SPR)、內觀法 (SPR +2, VIT 12% 轉 INT)
    // 若錯誤計入天賦平加 VIT (+4)，VIT 基數會變成 104；正確應嚴格只以純配點 VIT = 100 計算
    const active = [
      getTalent('t_vit_3'),
      getTalent('t_spirit_bear_2'),
      getTalent('t_vit_to_spr_2'),
      getTalent('t_synth_vital_caster'),
    ];

    const result = calculateTalentAttributeBreakdown(basePureAllocated, active);

    // 固定加成：STR +1, VIT +4 (3+1), SPR +2
    expect(result.flatBonus.STR).toBe(1);
    expect(result.flatBonus.VIT).toBe(4);
    expect(result.flatBonus.SPR).toBe(2);

    // 轉化加成：
    // SPR 轉化 = floor(100 * 0.08) = 8
    // INT 轉化 = floor(100 * 0.12) = 12
    expect(result.convertedBonus.SPR).toBe(8);
    expect(result.convertedBonus.INT).toBe(12);

    // 總計（不含裝備與技能）：
    // VIT = 100 + 4 = 104
    // SPR = 60 + 2 + 8 = 70
    // INT = 20 + 0 + 12 = 32
    expect(result.totalBeforeEquipmentAndSkills.VIT).toBe(104);
    expect(result.totalBeforeEquipmentAndSkills.SPR).toBe(70);
    expect(result.totalBeforeEquipmentAndSkills.INT).toBe(32);
  });

  it('2. 嚴格禁止二階套娃轉化（如 VIT 轉出的 SPR 與天賦平加 SPR 均不可再計入 SPR 轉 INT 的前段基數）', () => {
    // 啟用：體技心 I (VIT 5% 轉 SPR)、鹿靈 II (SPR +2)、靈視之智 (INT +2, SPR +1, SPR 10% 轉 INT)
    const active = [
      getTalent('t_vit_to_spr'),
      getTalent('t_spirit_stag_2'),
      getTalent('t_synth_medium'),
    ];

    const result = calculateTalentAttributeBreakdown(basePureAllocated, active);

    // 純配點 VIT = 100 -> 轉出 SPR = floor(100 * 0.05) = 5
    expect(result.convertedBonus.SPR).toBe(5);
    // 天賦平加 SPR = 2 + 1 = 3
    expect(result.flatBonus.SPR).toBe(3);

    // 靈視之智的 SPR -> INT (10%) 必須只看純配點 SPR (60)，不可看 60 + 5 + 3 = 68
    expect(result.convertedBonus.INT).toBe(Math.floor(60 * 0.10)); // 6
    expect(result.totalBeforeEquipmentAndSkills.INT).toBe(20 + 2 + 6); // 28
  });

  it('3. 支援侏儒 DEX -> INT 與化獸人 STR -> INT 的純配點轉化', () => {
    // 魔劍士 (DEX +1, INT +2, DEX 12% 轉 INT) + 巫身 (STR 8% 轉 INT)
    const active = [
      getTalent('t_synth_spellblade'),
      getTalent('t_synth_blood_oracle'),
    ];

    const result = calculateTalentAttributeBreakdown(basePureAllocated, active);

    // 純配點 DEX = 80 -> 80 * 0.12 = 9.6
    // 純配點 STR = 50 -> 50 * 0.08 = 4
    // 轉化 INT = floor(9.6 + 4) = 13
    expect(result.convertedBonus.INT).toBe(13);
    expect(result.flatBonus.INT).toBe(2);
    expect(result.totalBeforeEquipmentAndSkills.INT).toBe(20 + 2 + 13); // 35
  });

  it('4. 支援半精靈純配點 INT -> DEX 與沼人純配點 VIT -> INT / VIT -> SPR 的純配點轉化', () => {
    // 導引 (DEX +1, INT +1, INT 8% 轉 DEX) + 沼巫 (VIT +1, INT +1, VIT 6% 轉 INT) + 化蛟 (VIT +3, SPR +2, VIT 8% 轉 SPR)
    const active = [
      getTalent('t_synth_arcane_finesse'),
      getTalent('t_synth_bog_witch'),
      getTalent('t_synth_draconic_reversion'),
    ];

    const result = calculateTalentAttributeBreakdown(basePureAllocated, active);

    // 純配點 INT = 20 -> 20 * 0.08 = 1.6 -> floor = 1
    // 純配點 VIT = 100 -> VIT 6% 轉 INT = 6; VIT 8% 轉 SPR = 8
    expect(result.convertedBonus.DEX).toBe(1);
    expect(result.convertedBonus.INT).toBe(6);
    expect(result.convertedBonus.SPR).toBe(8);

    expect(result.flatBonus.DEX).toBe(1);
    expect(result.flatBonus.INT).toBe(2); // 1 + 1
    expect(result.flatBonus.VIT).toBe(4); // 1 + 3
    expect(result.flatBonus.SPR).toBe(2);

    expect(result.totalBeforeEquipmentAndSkills.DEX).toBe(80 + 1 + 1); // 82
    expect(result.totalBeforeEquipmentAndSkills.INT).toBe(20 + 2 + 6); // 28
    expect(result.totalBeforeEquipmentAndSkills.SPR).toBe(60 + 2 + 8); // 70
    expect(result.totalBeforeEquipmentAndSkills.VIT).toBe(100 + 4 + 0); // 104
  });

  it('5. 所有定義轉化係數的天賦描述文案皆明確標註「純配點」與「不含裝備與其他效果」', () => {
    const conversionTalents = MASTER_TALENTS.filter(
      (t) =>
        t.modifiers.sprFromVitRatio !== undefined ||
        t.modifiers.intFromVitRatio !== undefined ||
        t.modifiers.intFromDexRatio !== undefined ||
        t.modifiers.intFromSprRatio !== undefined ||
        t.modifiers.intFromStrRatio !== undefined ||
        t.modifiers.intFromStrVitSumRatio !== undefined ||
        t.modifiers.dexFromIntRatio !== undefined ||
        t.modifiers.sprFromIntRatio !== undefined ||
        t.modifiers.agiFromStrRatio !== undefined ||
        t.modifiers.vitFromIntRatio !== undefined ||
        t.modifiers.strFromLukRatio !== undefined ||
        t.modifiers.agiFromLukRatio !== undefined ||
        t.modifiers.dexFromLukRatio !== undefined ||
        t.modifiers.vitFromLukRatio !== undefined ||
        t.modifiers.intFromLukRatio !== undefined
    );

    expect(conversionTalents.length).toBe(23);
    for (const talent of conversionTalents) {
      expect(talent.description).toContain('純配點');
      expect(talent.description).toContain('不含裝備與其他效果');
    }
  });
});
