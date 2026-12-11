export type EntityType = 'QUEST_SUITE' | 'ACT' | 'COMMISSION' | 'NPC' | 'FACILITY' | 'TOWN' | 'ITEM' | 'SKILL' | 'MONSTER' | 'EVENT_LOCK' | 'BOARD' | 'POST';
export type EntityPrefix = 'Q' | 'A' | 'C' | 'N' | 'F' | 'T' | 'I' | 'S' | 'M' | 'E' | 'B' | 'P';

export const PREFIX_TO_TYPE: Record<EntityPrefix, EntityType> = {
  Q: 'QUEST_SUITE', A: 'ACT', C: 'COMMISSION', N: 'NPC', F: 'FACILITY',
  T: 'TOWN', I: 'ITEM', S: 'SKILL', M: 'MONSTER', E: 'EVENT_LOCK', B: 'BOARD', P: 'POST'
};

export function parseEntityId(id: string): { prefix: EntityPrefix; code: number; type: EntityType } | null {
  const match = /^([QACNFTISMEBP])(\d{5})$/.exec(id);
  if (!match) return null;
  const prefix = match[1] as EntityPrefix;
  return { prefix, code: parseInt(match[2], 10), type: PREFIX_TO_TYPE[prefix] };
}

export function formatEntityId(prefix: EntityPrefix, code: number): string {
  return `${prefix}${String(code).padStart(5, '0')}`;
}

export const ACT_ID_MAP: Record<string, string> = {
  // Q10000: 序章：甦醒與初誓
  act_00: 'act_10000_00',
  act_01: 'act_10000_01',
  act_02: 'act_10000_02',
  act_03: 'act_10000_03',
  act_04: 'act_10000_04',
  act_05: 'act_10000_05',

  // Q10010: 第一章主線：綠洲商路搜救
  act_oasis_01: 'act_10010_01',
  act_oasis_02: 'act_10010_02',
  act_oasis_03: 'act_10010_03',
  act_oasis_04: 'act_10010_04',
  act_oasis_05: 'act_10010_05',
  act_oasis_06: 'act_10010_06',

  // Q10020: 第一章主線：密林追蹤行動
  act_forest_01: 'act_10020_01',
  act_forest_02: 'act_10020_02',
  act_forest_03: 'act_10020_03',
  act_forest_04: 'act_10020_04',
  act_forest_05: 'act_10020_05',
  act_forest_06: 'act_10020_06',
  act_forest_07: 'act_10020_07',

  // Q10030: 第一章尾聲：微光之墓與斯提爾密約
  act_ch1_epilogue_01: 'act_10030_01',
  act_ch1_epilogue_02: 'act_10030_02',
  act_ch1_stir_call: 'act_10030_03a',
  act_ch1_stir_report: 'act_10030_03b',

  // Q10101: 支線：巴巴利家的項鍊
  act_side_barbary_01: 'act_10101_01',
  act_side_barbary_02: 'act_10101_02',
  act_side_barbary_03: 'act_10101_03',
  act_side_barbary_04: 'act_10101_04',
  act_side_barbary_05: 'act_10101_05',
  act_side_barbary_06: 'act_10101_06',
  act_side_barbary_07: 'act_10101_07',

  // Q10102: 支線：神聖的煩惱
  act_side_mumu_01: 'act_10102_01',
  act_side_mumu_02: 'act_10102_02',
  act_side_mumu_03: 'act_10102_03',
  act_side_mumu_04: 'act_10102_04',

  // Q10103: 支線：日常的風景
  act_side_couple_01: 'act_10103_01',
  act_side_couple_02: 'act_10103_02',
  act_side_couple_03: 'act_10103_03',
  act_side_couple_04: 'act_10103_04',

  // Q10104: 支線：肌肉百鍛成鋼！
  act_side_foca_01: 'act_10104_01',
  act_side_foca_02: 'act_10104_02',
  act_side_foca_03: 'act_10104_03',
  act_side_foca_04: 'act_10104_04',

  // Q10105: 支線：凝視深處
  act_side_kaidra_01: 'act_10105_01',
  act_side_kaidra_02: 'act_10105_02',
  act_side_kaidra_03: 'act_10105_03',
  act_side_kaidra_04: 'act_10105_04',
  // Q10101 Phase 2: 巴巴利家的項鍊第二階段
  act_side_barbary_08a: 'act_10101_08a',
  act_side_barbary_09a: 'act_10101_09a',
  act_side_barbary_10a: 'act_10101_10a',
  act_side_barbary_11a: 'act_10101_11a',
  act_side_barbary_12a: 'act_10101_12a',
  act_side_barbary_13a: 'act_10101_13a',
  act_side_barbary_08b: 'act_10101_08b',
  act_side_barbary_09b: 'act_10101_09b',
  act_side_barbary_10b: 'act_10101_10b',
  act_side_barbary_11b: 'act_10101_11b',
  act_side_barbary_12b: 'act_10101_12b',
  act_side_barbary_13b: 'act_10101_13b',

  // Q10106: 支線：泰納婆婆的草藥蒐集
  act_side_teyna_01: 'act_10106_01',

  // Q10107: 支線：城衛兵裝備補給
  act_side_guard_01: 'act_10107_01',
  act_side_guard_02: 'act_10107_02',
  act_side_guard_03: 'act_10107_03',
  act_side_guard_04: 'act_10107_04',
};

export function normalizeActId(actId: string): string {
  return ACT_ID_MAP[actId] || actId;
}
