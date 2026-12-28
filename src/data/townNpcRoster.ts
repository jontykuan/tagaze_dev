/**
 * 城鎮 NPC 名單種子（依 docs/story-multiline-outline-2026-12-23.md 2026-12-28 原則）
 *
 * - 編碼規則：嚴格遵循 2+4+1 規範（NP + 4 碼基底 + 1 碼變體 0），與聖都既有 NP50010–NP50300 不衝突：
 *   - NP51010–NP51050：希歐司綠洲（TW01003）
 *   - NP51110–NP51140：森之城寨祈魯雅（TW01004）
 *   - NP51210–NP51250：北境城鎮（TW01008）
 *   - NP51310–NP51340：沼人聚落（TW01009）
 *   - NP51410–NP51440：獸化人聚落（TW01010）
 * - 操作層級：
 *   - basic：聖都安迦羅（既有設施 NPC，見 facilitiesAndNpcs.ts）
 *   - mid：希歐司綠洲、森之城寨祈魯雅
 *   - high：北境城鎮、地下宮殿營地、沼人聚落、獸化人聚落（高階窗口互不替代）
 * - 稱呼區分：沼人聚落首領為「沼人大姊頭‧薩洛瑪」，聖都皮皮幫首領為「皮皮幫老大‧克門答」。
 */

export type TownOperationTier = 'basic' | 'mid' | 'high';

export type RegionalNpcServiceActionType =
  | 'dialogue'
  | 'catalog_armor'
  | 'catalog_weapon'
  | 'catalog_items'
  | 'train_skills'
  | 'craft'
  | 'custom_action';

export interface TownNpcSeed {
  id: string;
  numericId: number;
  townId: string;
  townName: string;
  name: string;
  title?: string;
  race: string;
  gender: 'male' | 'female';
  operationTier: TownOperationTier;
  hasFunction: boolean;
  functionWindow?: string;
  serviceActionType?: RegionalNpcServiceActionType;
  requiredAct: string;
  unlockRequirement?: string;
  roleSummary: string;
  defaultDialogue: string;
  dialogues: string[];
}

export interface RegionalTownSeed {
  id: string;
  name: string;
  regionId: string;
  operationTier: TownOperationTier;
  requiredAct: string;
  description: string;
  supportsItemShop?: boolean;
  supportsEquipShop?: boolean;
  supportsCraft?: boolean;
}

export const REGIONAL_TOWNS: readonly RegionalTownSeed[] = [
  {
    id: 'TW01003',
    name: '希歐司綠洲',
    regionId: 'sios_oasis',
    operationTier: 'mid',
    requiredAct: 'act_10010_06',
    description: '提美亞拉沙漠中的重要商隊綠洲據點，提供中階藥水草藥買賣，並於後續解鎖高階封印工藝鍛造。',
    supportsItemShop: true,
    supportsCraft: true
  },
  {
    id: 'TW01004',
    name: '森之城寨祈魯雅',
    regionId: 'mist_forest',
    operationTier: 'mid',
    requiredAct: 'act_10020_07',
    description: '迷霧森林外圍的精靈與混血聚落城寨，提供中階森林皮革防具與林地物資補給。',
    supportsEquipShop: true
  },
  {
    id: 'TW01008',
    name: '北境城鎮',
    regionId: 'northern_highlands',
    operationTier: 'high',
    requiredAct: 'act_20000_01',
    description: '高原人鎮守的北境邊城，集結高階魔法學堂、遺跡殘件鑑定與雪原情報網。',
    supportsItemShop: true
  },
  {
    id: 'TW01009',
    name: '沼人聚落',
    regionId: 'swamp_settlement',
    operationTier: 'high',
    requiredAct: 'act_20000_01',
    description: '半封閉的沼人祖地暗河聚落，提供水淬鍛造、水道裝備改裝與汙染毒素診治。',
    supportsCraft: true
  },
  {
    id: 'TW01010',
    name: '獸化人聚落',
    regionId: 'beastkin_settlement',
    operationTier: 'high',
    requiredAct: 'act_20000_01',
    description: '獸化人隱居聚落，獨有降靈術傳承與對外行商物資交易窗口。',
    supportsItemShop: true
  }
];

export function findRegionalTown(idOrName: string): RegionalTownSeed | undefined {
  const clean = idOrName.trim();
  if (!clean) return undefined;
  return REGIONAL_TOWNS.find((t) => t.id === clean || t.name === clean || t.regionId === clean);
}

export const REGIONAL_TOWN_NPC_ROSTER: TownNpcSeed[] = [
  // === 希歐司綠洲 (TW01003, 中階；地下宮殿開啟後升級高階) ===
  {
    id: 'NP51010',
    numericId: 5101,
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '巴頓‧石指',
    race: 'halfling',
    gender: 'male',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '封印工藝顧問與高階圖紙鍛造（地下宮殿開啟後開放）',
    serviceActionType: 'craft',
    requiredAct: 'act_20000_01',
    unlockRequirement: '地下宮殿遺跡開啟',
    roleSummary: '流亡工匠後代，認得矮人封印工藝，對徵用工匠的假斯提爾權臣恨之入骨。',
    defaultDialogue: '「這道封印紋路不是王國手筆，是矮人古工坊的手法。等地下宮殿的門開了，我再帶你細看圖紙。」',
    dialogues: [
      '「這道封印紋路不是王國手筆，是矮人古工坊的手法。等地下宮殿的門開了，我再帶你細看圖紙。」',
      '「徵用工匠卻連銘文都看不懂，那幫權臣遲早把整座遺跡炸塌。」'
    ]
  },
  {
    id: 'NP51020',
    numericId: 5102,
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '妮可',
    race: 'halfling',
    gender: 'female',
    operationTier: 'mid',
    hasFunction: false,
    requiredAct: 'act_10010_06',
    roleSummary: '暗渠測繪師，繪製綠洲水道圖，為改道證據製圖者。',
    defaultDialogue: '「你看這張水位等高線——喀喀里希湖不是自然乾涸，是上游閘門被人改道截流了。」',
    dialogues: [
      '「你看這張水位等高線——喀喀里希湖不是自然乾涸，是上游閘門被人改道截流了。」',
      '「聖都地底暗河跟這條水道其實是連通的，別告訴那些水稅吏。」'
    ]
  },
  {
    id: 'NP51030',
    numericId: 5103,
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '哈奇',
    race: 'beast_kin',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: false,
    requiredAct: 'act_10010_06',
    roleSummary: '駱駝化獸人商隊長，持有保護費帳本，商隊線窗口人物。',
    defaultDialogue: '「商路剛通，過路費倒先漲了三成。帳本我全留著，誰收了錢一筆都跑不掉。」',
    dialogues: [
      '「商路剛通，過路費倒先漲了三成。帳本我全留著，誰收了錢一筆都跑不掉。」',
      '「沙漠裡認水不認旗號，誰能護住商隊，哈奇商行就跟誰做買賣。」'
    ]
  },
  {
    id: 'NP51040',
    numericId: 5104,
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '莉朵',
    race: 'swamp_kin',
    gender: 'female',
    operationTier: 'mid',
    hasFunction: true,
    functionWindow: '中階藥水與沙漠藥草買賣',
    serviceActionType: 'catalog_items',
    requiredAct: 'act_10010_06',
    roleSummary: '湖畔高腳屋聚落藥草攤主，改道後水位異常的第一批證人。',
    defaultDialogue: '「湖水退了半尺，高腳屋底下的藥草根全露出來了。要補沙漠藥草或中階藥水，先挑些帶著吧。」',
    dialogues: [
      '「湖水退了半尺，高腳屋底下的藥草根全露出來了。要補沙漠藥草或中階藥水，先挑些帶著吧。」',
      '「水色變混濁是從上個月開始的，不是天旱。」'
    ]
  },
  {
    id: 'NP51050',
    numericId: 5105,
    townId: 'TW01003',
    townName: '希歐司綠洲',
    name: '塔姆',
    race: 'human',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: false,
    requiredAct: 'act_10010_06',
    roleSummary: '假斯提爾基層水稅吏，帳目清晰，切割假復辟時的活證據。',
    defaultDialogue: '「每一桶水的徵收單我都照實登記，上頭叫我改數字我可沒動手腳。」',
    dialogues: [
      '「每一桶水的徵收單我都照實登記，上頭叫我改數字我可沒動手腳。」',
      '「我只管記帳，不問那些印章是哪位大人發的。」'
    ]
  },

  // === 森之城寨祈魯雅 (TW01004, 中階；精靈核心半封閉) ===
  {
    id: 'NP51110',
    numericId: 5111,
    townId: 'TW01004',
    townName: '森之城寨祈魯雅',
    name: '瑟琳',
    title: '精靈長老',
    race: 'elf',
    gender: 'female',
    operationTier: 'mid',
    hasFunction: false,
    requiredAct: 'act_10020_07',
    unlockRequirement: '核心區開放',
    roleSummary: '知情拒絕選邊之精靈長老，合作高潮作證人。',
    defaultDialogue: '「祈魯雅看過太多王國與舊勢力的更迭。我們知道發生了什麼，但森林不會為任何一方流血。」',
    dialogues: [
      '「祈魯雅看過太多王國與舊勢力的更迭。我們知道發生了什麼，但森林不會為任何一方流血。」',
      '「庫爾特太急了，但魔物狂暴的源頭確實不在林中。」'
    ]
  },
  {
    id: 'NP51120',
    numericId: 5112,
    townId: 'TW01004',
    townName: '森之城寨祈魯雅',
    name: '庫爾特',
    race: 'half_elf',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: false,
    requiredAct: 'act_10020_07',
    roleSummary: '祈魯雅年輕一代領袖與信使，自作主張向聖都求援，引爆世代裂痕。',
    defaultDialogue: '「長老不願對外求援，可哨塔每天都在流血！那封求援信是我自己寄去聖都的，後果我扛。」',
    dialogues: [
      '「長老不願對外求援，可哨塔每天都在流血！那封求援信是我自己寄去聖都的，後果我扛。」',
      '「外圍巡林隊已經撐到極限了，謝了，聖都來的冒險者。」'
    ]
  },
  {
    id: 'NP51130',
    numericId: 5113,
    townId: 'TW01004',
    townName: '森之城寨祈魯雅',
    name: '伊恩',
    race: 'half_elf',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: false,
    requiredAct: 'act_10020_07',
    roleSummary: '巡林隊長，長老與年輕一代的傳話者，祭壇汙染外溢第一線報告人。',
    defaultDialogue: '「古祭壇周圍的魔能濃度又升高了，狂暴魔物都是從那個方向湧出來的。」',
    dialogues: [
      '「古祭壇周圍的魔能濃度又升高了，狂暴魔物都是從那個方向湧出來的。」',
      '「夾在長老與庫爾特之間不好受，但眼下守住外圍哨塔最重要。」'
    ]
  },
  {
    id: 'NP51140',
    numericId: 5114,
    townId: 'TW01004',
    townName: '森之城寨祈魯雅',
    name: '布魯諾',
    race: 'highlander',
    gender: 'male',
    operationTier: 'mid',
    hasFunction: true,
    functionWindow: '中階森林材料與皮革裝備買賣',
    serviceActionType: 'catalog_armor',
    requiredAct: 'act_10020_07',
    roleSummary: '外圍聚落木材皮革商，實為巡林隊暗中補給窗口。',
    defaultDialogue: '「硬木箭桿、防潮林地皮甲都在這。巡林隊那邊的貨，也是走我這裡進出。」',
    dialogues: [
      '「硬木箭桿、防潮林地皮甲都在這。巡林隊那邊的貨，也是走我這裡進出。」',
      '「大密林裡別穿太重的鐵甲，走不遠的。」'
    ]
  },

  // === 北境城鎮 (TW01008, 高階) ===
  {
    id: 'NP51210',
    numericId: 5121,
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '赫爾加',
    race: 'highlander',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '高階魔法學堂守門與開放考驗',
    serviceActionType: 'custom_action',
    requiredAct: 'act_20000_01',
    unlockRequirement: '北境城鎮開放',
    roleSummary: '北境守備長，認實力不認身分，對王國與斯提爾皆收過路費。',
    defaultDialogue: '「不管你掛的是王國徽章還是地下暗號，在北境哨卡都照樣繳過路費、驗實力。」',
    dialogues: [
      '「不管你掛的是王國徽章還是地下暗號，在北境哨卡都照樣繳過路費、驗實力。」',
      '「想進魔法學堂？先通過我的守門考驗再說。」'
    ]
  },
  {
    id: 'NP51220',
    numericId: 5122,
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '托爾文',
    race: 'highlander',
    gender: 'male',
    operationTier: 'high',
    hasFunction: false,
    requiredAct: 'act_20000_01',
    unlockRequirement: '北境城鎮開放',
    roleSummary: '老獵手，掌握裂縫汙染季節規律，女巫傳聞第一手證人。',
    defaultDialogue: '「裂縫每次吹北風就會溢毒，老一輩管這叫寧根海姆的嘆息，王國文書上可不敢這麼寫。」',
    dialogues: [
      '「裂縫每次吹北風就會溢毒，老一輩管這叫寧根海姆的嘆息，王國文書上可不敢這麼寫。」',
      '「別信聖都那些關於女巫的傳單，先聽聽雪原上的風聲。」'
    ]
  },
  {
    id: 'NP51230',
    numericId: 5123,
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '米菈',
    race: 'halfling',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '遺跡殘件收購與地下宮殿圖紙鑑定',
    serviceActionType: 'catalog_items',
    requiredAct: 'act_20000_01',
    unlockRequirement: '北境城鎮開放',
    roleSummary: '北境雜貨商（矮人混血），眼光毒辣。',
    defaultDialogue: '「從遺跡挖出來的殘件別急著賤賣，拿來給我過目，真假圖紙一眼便知。」',
    dialogues: [
      '「從遺跡挖出來的殘件別急著賤賣，拿來給我過目，真假圖紙一眼便知。」',
      '「矮人早就絕跡了，留下的工藝可一件比一件值錢。」'
    ]
  },
  {
    id: 'NP51240',
    numericId: 5124,
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '奧斯卡',
    race: 'human',
    gender: 'male',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '高階魔法學習登記與契約之法典籍查閱',
    serviceActionType: 'train_skills',
    requiredAct: 'act_20000_01',
    unlockRequirement: '北境城鎮開放',
    roleSummary: '魔法學堂書記，管理學堂帳冊與古籍，對女巫傳聞態度曖昧。',
    defaultDialogue: '「高階法術登記請填冊。若要查閱契約之法古籍，需有學堂許可印信。」',
    dialogues: [
      '「高階法術登記請填冊。若要查閱契約之法古籍，需有學堂許可印信。」',
      '「契約之法的條文比王國法律古老得多，讀懂它前別輕易立誓。」'
    ]
  },
  {
    id: 'NP51250',
    numericId: 5125,
    townId: 'TW01008',
    townName: '北境城鎮',
    name: '雪芽',
    race: 'beast_kin',
    gender: 'female',
    operationTier: 'high',
    hasFunction: false,
    requiredAct: 'act_20000_01',
    unlockRequirement: '北境城鎮開放',
    roleSummary: '雪原信使，往返北境與獸化人聚落，能聽懂雪原魔物喊痛。',
    defaultDialogue: '「雪原上的魔物最近都在哀嚎，牠們不是在狩獵，是在逃離什麼東西。」',
    dialogues: [
      '「雪原上的魔物最近都在哀嚎，牠們不是在狩獵，是在逃離什麼東西。」',
      '「我替獸化人聚落送信來北境，路上的雪跡越來越怪了。」'
    ]
  },

  // === 沼人聚落 (TW01009, 高階；半封閉祖地) ===
  {
    id: 'NP51310',
    numericId: 5131,
    townId: 'TW01009',
    townName: '沼人聚落',
    name: '薩洛瑪',
    title: '沼人大姊頭',
    race: 'swamp_kin',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '暗河通行許可與水淬鍛造祕法',
    serviceActionType: 'craft',
    requiredAct: 'act_20000_01',
    unlockRequirement: '沼人聚落開放',
    roleSummary: '沼人聚落議會首領（尊稱「沼人大姊頭」，與聖都「皮皮幫老大」克門答明確區分），握有水淬鍛造祕法。',
    defaultDialogue: '「外來者，這片暗河歸沼人議會管。想拿通行許可或水淬鍛造祕法，先證明你不是來截水的。」',
    dialogues: [
      '「外來者，這片暗河歸沼人議會管。想拿通行許可或水淬鍛造祕法，先證明你不是來截水的。」',
      '「別把我和聖都暗渠裡那個克門答混為一談，我們守的是祖地水源。」'
    ]
  },
  {
    id: 'NP51320',
    numericId: 5132,
    townId: 'TW01009',
    townName: '沼人聚落',
    name: '咕嚕',
    race: 'swamp_kin',
    gender: 'male',
    operationTier: 'high',
    hasFunction: false,
    requiredAct: 'act_20000_01',
    unlockRequirement: '沼人聚落開放',
    roleSummary: '年輕暗河嚮導，熟悉原始種魔物習性。',
    defaultDialogue: '「暗河裡的原始種魔物其實怕光，只要別踩進牠們產卵的淺灘就沒事。」',
    dialogues: [
      '「暗河裡的原始種魔物其實怕光，只要別踩進牠們產卵的淺灘就沒事。」',
      '「跟著我的竹篙走，霧氣重的時候別掉隊。」'
    ]
  },
  {
    id: 'NP51330',
    numericId: 5133,
    townId: 'TW01009',
    townName: '沼人聚落',
    name: '皮普',
    race: 'halfling',
    gender: 'male',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '暗河裝備與水道維修',
    serviceActionType: 'craft',
    requiredAct: 'act_20000_01',
    unlockRequirement: '沼人聚落開放',
    roleSummary: '矮人混血修船匠，負責聚落船隻與閘門維修，暗河水位異常技術證人。',
    defaultDialogue: '「這閘門的鎖栓被人用硬物撬過，難怪暗河水位忽高忽低。船要補洞或改裝防水件找我。」',
    dialogues: [
      '「這閘門的鎖栓被人用硬物撬過，難怪暗河水位忽高忽低。船要補洞或改裝防水件找我。」',
      '「水密接縫靠的是手藝，不是蠻力。」'
    ]
  },
  {
    id: 'NP51340',
    numericId: 5134,
    townId: 'TW01009',
    townName: '沼人聚落',
    name: '溫蒂',
    race: 'human',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '汙染與毒素治療',
    serviceActionType: 'custom_action',
    requiredAct: 'act_20000_01',
    unlockRequirement: '沼人聚落開放',
    roleSummary: '聚落醫師，診治暗河汙染病患，為泰納驗水線對照組。',
    defaultDialogue: '「暗河下游的水樣裡有跟聖都藥水相似的殘留物，我已經把病歷整理好當對照。」',
    dialogues: [
      '「暗河下游的水樣裡有跟聖都藥水相似的殘留物，我已經把病歷整理好當對照。」',
      '「若沾到裂縫汙染或沼毒，立刻來診所清創。」'
    ]
  },

  // === 獸化人聚落 (TW01010, 高階) ===
  {
    id: 'NP51410',
    numericId: 5141,
    townId: 'TW01010',
    townName: '獸化人聚落',
    name: '烏娜',
    title: '薩滿',
    race: 'beast_kin',
    gender: 'female',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '降靈術傳承（僅此聚落開放）',
    serviceActionType: 'train_skills',
    requiredAct: 'act_20000_01',
    unlockRequirement: '獸化人聚落開放',
    roleSummary: '老薩滿，聽得懂魔物喊痛，與沙奈老師有舊識。',
    defaultDialogue: '「降靈術不是奴役靈魂，而是傾聽牠們的痛楚。若你心懷敬意，聚落願傳你此術。」',
    dialogues: [
      '「降靈術不是奴役靈魂，而是傾聽牠們的痛楚。若你心懷敬意，聚落願傳你此術。」',
      '「沙奈那孩子還好嗎？她老師當年也曾來此借閱古譜。」'
    ]
  },
  {
    id: 'NP51420',
    numericId: 5142,
    townId: 'TW01010',
    townName: '獸化人聚落',
    name: '雷克斯',
    race: 'beast_kin',
    gender: 'male',
    operationTier: 'high',
    hasFunction: false,
    requiredAct: 'act_20000_01',
    unlockRequirement: '獸化人聚落開放',
    roleSummary: '年輕戰士，主張武力回應假斯提爾勾結誣陷，與烏娜克制路線形成裂痕。',
    defaultDialogue: '「那些假斯提爾的人把髒水潑到我們聚落頭上，再退讓只會讓人當成軟弱！」',
    dialogues: [
      '「那些假斯提爾的人把髒水潑到我們聚落頭上，再退讓只會讓人當成軟弱！」',
      '「烏娜薩滿要我們克制，但我手裡的戰斧可等不了。」'
    ]
  },
  {
    id: 'NP51430',
    numericId: 5143,
    townId: 'TW01010',
    townName: '獸化人聚落',
    name: '卡爾',
    race: 'human',
    gender: 'male',
    operationTier: 'high',
    hasFunction: true,
    functionWindow: '聚落對外物資買賣',
    serviceActionType: 'catalog_items',
    requiredAct: 'act_20000_01',
    unlockRequirement: '獸化人聚落開放',
    roleSummary: '少數敢進入獸化人聚落貿易的人類行商，假斯提爾誣陷的日常證人。',
    defaultDialogue: '「別聽外頭謠言，聚落做買賣最講信用。需要毛皮、乾糧或行商物資儘管開口。」',
    dialogues: [
      '「別聽外頭謠言，聚落做買賣最講信用。需要毛皮、乾糧或行商物資儘管開口。」',
      '「上週那批冒充斯提爾的人根本沒進過聚落交易，我可以作證。」'
    ]
  },
  {
    id: 'NP51440',
    numericId: 5144,
    townId: 'TW01010',
    townName: '獸化人聚落',
    name: '姆姆',
    race: 'swamp_kin',
    gender: 'female',
    operationTier: 'high',
    hasFunction: false,
    requiredAct: 'act_20000_01',
    unlockRequirement: '獸化人聚落開放',
    roleSummary: '往返沼人與獸化人聚落交換草藥的草藥師，串聯暗河與獸化人兩線。',
    defaultDialogue: '「沼地的解毒苔換獸化人的暖骨草，兩邊聚落一直都是這樣互通有無的。」',
    dialogues: [
      '「沼地的解毒苔換獸化人的暖骨草，兩邊聚落一直都是這樣互通有無的。」',
      '「暗河水質變差後，連這邊的草藥收成都受影響了。」'
    ]
  }
];
