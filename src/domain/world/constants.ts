/**
 * Canonical Integer IDs for the TAGAZE Relational World System
 * Strictly Zero Magic Strings
 */

export const FACILITY_TYPE = {
  INFIRMARY: 101,       // 醫護所
  TAVERN: 102,          // 公會酒館
  BLACKSMITH: 103,      // 鍛造鋪
  TRAINING_GROUND: 104, // 訓練場
  ITEM_SHOP: 105,       // 道具店
  EQUIP_SHOP: 106,      // 裝備店
  ESTATE: 107,          // 領地宅邸
  ASSEMBLY_GATE: 108,   // 城門委託整隊處
  OASIS_WATER_HUB: 109, // 綠洲水源集會所
  CARAVAN_MARKET: 110,  // 沙行商隊市集
  FORTRESS_OUTPOST: 111,// 古木城寨哨所
  WOOD_FORGE: 112,      // 巨木鍛造所
  SEWER_BLACK_MARKET: 113, // 暗渠黑市據點
  SANCTUARY: 114 // 聖所
} as const;
export type FacilityTypeId = typeof FACILITY_TYPE[keyof typeof FACILITY_TYPE];

export const TOWN_ID = {
  ANKALA_CITY: 1001,    // 聖都安迦羅
  SIOS_OASIS: 1003,     // 希歐司綠洲
  QILUYA_FORTRESS: 1004, // 森之城寨祈魯雅
  BABALI_ESTATE: 1002 // 巴巴利領地宅邸
} as const;
export type TownId = typeof TOWN_ID[keyof typeof TOWN_ID];

export const NPC_ID = {
  HIRURU: 5001,         // 希魯魯 (前哨軍醫)
  BEJA: 5002,           // 貝加 (護理長)
  BARNEY: 5003,         // 巴尼 (公會調度)
  TOTORO: 5004,         // 多多羅 (公會長)
  FOCA: 5005,           // 佛卡 (鍛造大師 / 肌肉男大姊)
  LEMEI: 5006,          // 樂美 (總教官)
  TEYNA: 5007,          // 泰納 (道具商)
  GAGARAI: 5008,        // 加加萊 (防具商人 / 希魯魯之兄)
  ZOMI: 5009,           // 佐咪 (武器商人 / 加加萊之妻)
  SANAI: 5010,          // 莎奈·巴巴利 (貴族夫人)
  HACHI: 5011,          // 哈奇 (駱駝化獸人商隊長)
  MIRA: 5012,           // 米拉 (喀喀里希湖漁獵者)
  CELINE: 5013,         // 瑟琳 (密林游俠導師)
  KURT: 5014,           // 庫爾特 (祈魯雅信使)
  QUINBY: 5015,         // 昆比 (街頭扒手 / 鼠型化獸人)
  KEMENTA: 5016,        // 克門答 (皮皮幫首領 / 女性沼人)
  MUMU: 5017,           // 穆姆修女 (聖所修女 / 嗜酒反差萌)
  GERMIEN: 5018,        // 傑米恩 (專屬執事 / 半精靈青年)
  KAIDRA: 5019          // 凱德拉 (盲眼法師管理員 / 沼人)
} as const;
export type NpcId = typeof NPC_ID[keyof typeof NPC_ID];

export const QUEST_ACT_ID = {
  ACT_00: 10000,
  ACT_01: 10001,
  ACT_02: 10002,
  ACT_03: 10003,
  ACT_04: 10004,
  ACT_05: 10005,
  ACT_06: 10006,
  ACT_07: 10007,
  ACT_08: 10008,
  // 第一章主線 A 綠洲線
  ACT_101: 10101,
  ACT_102: 10102,
  ACT_103: 10103,
  // 第一章主線 B 密林線
  ACT_201: 10201,
  ACT_202: 10202,
  ACT_203: 10203,
  // 第一章終幕
  ACT_300: 10300,
  // 第一章常設支線
  SIDE_PIPI: 11001,
  SIDE_MUMU: 11002,
  SIDE_COUPLE: 11003,
  SIDE_FOCA: 11004,
  SIDE_TEYNA: 11006,
  SIDE_GUARD: 11007
} as const;
export type QuestActId = typeof QUEST_ACT_ID[keyof typeof QUEST_ACT_ID];
