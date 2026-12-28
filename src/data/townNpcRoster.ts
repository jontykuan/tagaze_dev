/**
 * 城鎮 NPC 名單種子（依 docs/story-multiline-outline-2026-12-23.md 2026-12-28 原則）
 *
 * - 操作層級：
 *   - basic：聖都安迦羅（既有 20 名設施 NPC，見 facilitiesAndNpcs.ts）
 *   - mid：希歐司綠洲、森之城寨祈魯雅
 *   - high：北境城鎮、地下宮殿營地、沼人聚落、獸化人聚落（高階窗口互不替代）
 * - 稱呼區分：沼人聚落首領為「沼人大姊頭‧薩洛瑪」，聖都皮皮幫首領為「皮皮幫老大‧克門答」。
 */

export type TownOperationTier = 'basic' | 'mid' | 'high';

export interface TownNpcSeed {
  id: string;
  townId: string;
  townName: string;
  name: string;
  title?: string;
  race: string;
  gender: 'male' | 'female';
  operationTier: TownOperationTier;
  hasFunction: boolean;
  functionWindow?: string;
  unlockRequirement?: string;
  roleSummary: string;
}

export const REGIONAL_TOWN_NPC_ROSTER: TownNpcSeed[] = [
  // === 希歐司綠洲 (TW01003, 中階；地下宮殿開啟後升級高階) ===
  {
    id: 'NP50201',
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '巴頓‧石指',
    race: 'halfling',
    gender: 'male',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '封印工藝顧問與高階圖紙鍛造（地下宮殿開啟後開放）',
    unlockRequirement: '地下宮殿遺跡開啟',
    roleSummary: '流亡工匠後代，認得矮人封印工藝，對徵用工匠的假斯提爾權臣恨之入骨。'
  },
  {
    id: 'NP50202',
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '妮可',
    race: 'halfling',
    gender: 'female',
    operationTier: 'mid',
    hasFunction: false,
    roleSummary: '暗渠測繪師，繪製綠洲水道圖，為改道證據製圖者。'
  },
  {
    id: 'NP50203',
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '哈奇',
    race: 'beast_kin',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: false,
    roleSummary: '駱駝化獸人商隊長，持有保護費帳本，商隊線窗口人物。'
  },
  {
    id: 'NP50204',
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '莉朵',
    race: 'swamp_kin',
    gender: 'female',
    operationTier: 'mid',
    hasFunction: true,
    functionWindow: '中階藥水與沙漠藥草買賣',
    roleSummary: '湖畔高腳屋聚落藥草攤主，改道後水位異常的第一批證人。'
  },
  {
    id: 'NP50205',
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '塔姆',
    race: 'human',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: false,
    roleSummary: '假斯提爾基層水稅吏，帳目清晰，切割假復辟時的活證據。'
  },

  // === 森之城寨祈魯雅 (TW01004, 中階；精靈核心半封閉) ===
  {
    id: 'NP50211',
    townId: 'TW01004',
    townName: '森之城寨祈魯雅',
    name: '瑟琳',
    title: '精靈長老',
    race: 'elf',
    gender: 'female',
    operationTier: 'mid',
    hasFunction: false,
    unlockRequirement: '核心區開放',
    roleSummary: '知情拒絕選邊之精靈長老，合作高潮作證人。'
  },
  {
    id: 'NP50212',
    townId: 'TW01004',
    townName: '森之城寨祈魯雅',
    name: '庫爾特',
    race: 'half_elf',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: false,
    roleSummary: '祈魯雅年輕一代領袖與信使，自作主張向聖都求援，引爆世代裂痕。'
  },
  {
    id: 'NP50213',
    townId: 'TW01004',
    townName: '森之城寨祈魯雅',
    name: '伊恩',
    race: 'half_elf',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: false,
    roleSummary: '巡林隊長，長老與年輕一代的傳話者，祭壇汙染外溢第一線報告人。'
  },
  {
    id: 'NP50214',
    townId: 'TW01004',
    townName: '森之城寨祈魯雅',
    name: '布魯諾',
    race: 'highlander',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: true,
    functionWindow: '中階森林材料與皮革裝備買賣',
    roleSummary: '外圍聚落木材皮革商，實為巡林隊暗中補給窗口。'
  },

  // === 北境城鎮 (TW01008, 高階) ===
  {
    id: 'NP50221',
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '赫爾加',
    race: 'highlander',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '高階魔法學堂守門與開放考驗',
    roleSummary: '北境守備長，認實力不認身分，對王國與斯提爾皆收過路費。'
  },
  {
    id: 'NP50222',
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '托爾文',
    race: 'highlander',
    gender: 'male',
    operationTier: 'high',
    hasFunction: false,
    roleSummary: '老獵手，掌握裂縫汙染季節規律，女巫傳聞第一手證人。'
  },
  {
    id: 'NP50223',
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '米菈',
    race: 'halfling',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '遺跡殘件收購與地下宮殿圖紙鑑定',
    roleSummary: '北境雜貨商（矮人混血），眼光毒辣。'
  },
  {
    id: 'NP50224',
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '奧斯卡',
    race: 'human',
    gender: 'male',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '高階魔法學習登記與契約之法典籍查閱',
    roleSummary: '魔法學堂書記，管理學堂帳冊與古籍，對女巫傳聞態度曖昧。'
  },
  {
    id: 'NP50225',
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '雪芽',
    race: 'beast_kin',
    gender: 'female',
    operationTier: 'high',
    hasFunction: false,
    roleSummary: '雪原信使，往返北境與獸化人聚落，能聽懂雪原魔物喊痛。'
  },

  // === 沼人聚落 (TW01009, 高階；半封閉祖地) ===
  {
    id: 'NP50231',
    townId: 'TW01009',
    townName: '沼人聚落',
    name: '薩洛瑪',
    title: '沼人大姊頭',
    race: 'swamp_kin',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '暗河通行許可與水淬鍛造祕法',
    roleSummary: '沼人聚落議會首領（尊稱「沼人大姊頭」，與聖都「皮皮幫老大」克門答明確區分），握有水淬鍛造祕法。'
  },
  {
    id: 'NP50232',
    townId: 'TW01009',
    townName: '沼人聚落',
    name: '咕嚕',
    race: 'swamp_kin',
    gender: 'male',
    operationTier: 'high',
    hasFunction: false,
    roleSummary: '年輕暗河嚮導，熟悉原始種魔物習性。'
  },
  {
    id: 'NP50233',
    townId: 'TW01009',
    townName: '沼人聚落',
    name: '皮普',
    race: 'halfling',
    gender: 'male',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '暗河裝備與水道維修',
    roleSummary: '矮人混血修船匠，負責聚落船隻與閘門維修，暗河水位異常技術證人。'
  },
  {
    id: 'NP50234',
    townId: 'TW01009',
    townName: '沼人聚落',
    name: '溫蒂',
    race: 'human',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '汙染與毒素治療',
    roleSummary: '聚落醫師，診治暗河汙染病患，為泰納驗水線對照組。'
  },

  // === 獸化人聚落 (TW01010, 高階) ===
  {
    id: 'NP50241',
    townId: 'TW01010',
    townName: '獸化人聚落',
    name: '烏娜',
    title: '薩滿',
    race: 'beast_kin',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '降靈術傳承（僅此聚落開放）',
    roleSummary: '老薩滿，聽得懂魔物喊痛，與沙奈老師有舊識。'
  },
  {
    id: 'NP50242',
    townId: 'TW01010',
    townName: '獸化人聚落',
    name: '雷克斯',
    race: 'beast_kin',
    gender: 'male',
    operationTier: 'high',
    hasFunction: false,
    roleSummary: '年輕戰士，主張武力回應假斯提爾勾結誣陷，與烏娜克制路線形成裂痕。'
  },
  {
    id: 'NP50243',
    townId: 'TW01010',
    townName: '獸化人聚落',
    name: '卡爾',
    race: 'human',
    gender: 'male',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '聚落對外物資買賣',
    roleSummary: '少數敢進入獸化人聚落貿易的人類行商，假斯提爾誣陷的日常證人。'
  },
  {
    id: 'NP50244',
    townId: 'TW01010',
    townName: '獸化人聚落',
    name: '姆姆',
    race: 'swamp_kin',
    gender: 'female',
    operationTier: 'high',
    hasFunction: false,
    roleSummary: '往返沼人與獸化人聚落交換草藥的草藥師，串聯暗河與獸化人兩線。'
  }
];
