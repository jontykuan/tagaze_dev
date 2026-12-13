/**
 * Items Master Seed Data
 */
import { BodySlotKey } from '../domain/equipment/equipmentSlotEngine';

export type WeaponType =
  | 'dagger'
  | 'one_handed_sword'
  | 'two_handed_sword'
  | 'spear'
  | 'lance'
  | 'axe'
  | 'hammer'
  | 'bow'
  | 'knuckle'
  | 'shield'
  | 'one_handed_staff'
  | 'two_handed_staff';

export interface MasterItem {
  id: string;
  canonicalId?: string;
  name: string;
  itemType: 'WEAPON' | 'ARMOR' | 'ACCESSORY' | 'CONSUMABLE' | 'MATERIAL' | 'QUEST' | 'SHIELD' | string;
  type?: 'WEAPON' | 'ARMOR' | 'ACCESSORY' | 'CONSUMABLE' | 'MATERIAL' | 'QUEST' | 'SHIELD' | string;
  price?: number;
  sellPrice?: number;
  slot?: BodySlotKey | string;
  openedFlag?: string;
  mailId?: string;
  weaponType?: WeaponType;
  armorType?: 'shield' | 'helmet' | 'armor' | 'cloak' | 'boots' | 'gloves' | string;
  tier: number;
  priceSilver: number;
  weight: number;
  defaultSlot?: BodySlotKey;
  occupiesSlots?: BodySlotKey[];
  baseValue?: number;
  damageSpectrum?: { S: number; B: number; P: number; M: number };
  defenseSpectrum?: { D: number; MD: number };
  actionGaugeModifier?: number;
  baseAtk?: number;
  baseMAtk?: number;
  baseDef?: number;
  baseMDef?: number;
  attributeModifiers?: Partial<Record<'STR' | 'DEX' | 'AGI' | 'INT' | 'VIT' | 'SPR' | 'LUK', number>>;
  advancedModifiers?: {
    hitBonus?: number;
    critBonus?: number;
    critDamageBonus?: number;
    fleeBonus?: number;
    maxHpBonus?: number;
    maxSpBonus?: number;
    intraTickGaugeReduction?: number;
  };
  specialEffects?: string[];
  requirements?: {
    level?: number;
    attributes?: Partial<Record<'STR' | 'DEX' | 'AGI' | 'INT' | 'VIT' | 'SPR' | 'LUK', number>>;
  };
  extraStat?: string;
  description: string;
  auctionable?: boolean;
  mailable?: boolean;
  sellableToShop?: boolean;
  droppable?: boolean;
  storable?: boolean;
  boundOnAcquire?: boolean;
  acquisition?: 'any' | 'official_store_only';
}

export const SEEDED_ITEMS: MasterItem[] = [
  // Tier 0 Starter Armor
  {
    id: 'AR04001',
    name: '漫遊者長衫',
    itemType: 'ARMOR',
    armorType: 'armor',
    tier: 0,
    priceSilver: 40,
    weight: 2,
    baseValue: 30,
    defenseSpectrum: { D: 80, MD: 20 },
    defaultSlot: '上身',
    occupiesSlots: ['上身', '下身'],
    advancedModifiers: {
      maxHpBonus: 10
    },
    extraStat: '物防 +4, HP +10',
    description: '耐磨結實的旅行連身麻布長衫，兼具上下身基本防護。'
  },

  // Tier 1 Standard Armors (加加萊 & 佐咪)
  {
    id: 'AR01101',
    name: '金屬頭盔',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 1,
    priceSilver: 260,
    weight: 3,
    baseValue: 40,
    defenseSpectrum: { D: 85, MD: 15 },
    defaultSlot: '頭上',
    occupiesSlots: ['頭上'],
    advancedModifiers: {
      maxHpBonus: 30
    },
    extraStat: '物防 +8, HP +30',
    description: '輕型步兵金屬頭盔，側邊飾有隼羽。'
  },
  {
    id: 'AR04101',
    name: '衛隊輕胸甲',
    itemType: 'ARMOR',
    armorType: 'armor',
    tier: 1,
    priceSilver: 500,
    weight: 7,
    baseValue: 75,
    defenseSpectrum: { D: 80, MD: 20 },
    defaultSlot: '上身',
    occupiesSlots: ['上身'],
    extraStat: '物防 +18, 魔防 +6',
    description: '衛隊配發的鐵甲，側身以皮帶扣緊。'
  },
  {
    id: 'AR04103',
    name: '防風斗篷',
    itemType: 'ARMOR',
    armorType: 'cloak',
    tier: 1,
    priceSilver: 350,
    weight: 3,
    baseValue: 50,
    defenseSpectrum: { D: 70, MD: 30 },
    defaultSlot: '上身',
    occupiesSlots: ['上身'],
    extraStat: '物防 +12, 耐熱度 +10',
    description: '哈奇商隊常用的厚呢斗篷，擋得住碎石與熱浪。'
  },
  {
    id: 'AR03102',
    name: '專家背帶',
    itemType: 'ARMOR',
    armorType: 'accessory',
    defaultSlot: '頭下',
    occupiesSlots: ['頭下'],
    tier: 1,
    priceSilver: 600,
    weight: 1,
    baseValue: 40,
    defenseSpectrum: { D: 90, MD: 10 },
    attributeModifiers: {
      AGI: 2,
      DEX: 1
    },
    extraStat: '物防 +6, AGI +2, DEX +1',
    description: '斜跨於肩背的硬皮背帶，專供掛載雙刀與應急工具。'
  },

  // Tier 2 Frontier Special Armors
  {
    id: 'AR04201',
    name: '毒蛙皮衣',
    itemType: 'ARMOR',
    armorType: 'armor',
    tier: 2,
    priceSilver: 950,
    weight: 5,
    baseValue: 90,
    defenseSpectrum: { D: 75, MD: 25 },
    defaultSlot: '上身',
    occupiesSlots: ['上身'],
    extraStat: '物防 +22, 抗毒 +30%',
    description: '以沼地彩斑毒蛙皮膜揉製，能有效阻隔毒液侵蝕。'
  },
  {
    id: 'AR03202',
    name: '禦寒長袍',
    itemType: 'ARMOR',
    armorType: 'cloak',
    tier: 2,
    priceSilver: 980,
    weight: 4,
    baseValue: 90,
    defenseSpectrum: { D: 50, MD: 50 },
    defaultSlot: '上身',
    occupiesSlots: ['上身'],
    extraStat: '魔防 +26, 抗寒 +35%',
    description: '夾層鋪墊雪猿絨毛，能擋住山脊寒風。'
  },

  // Special / Quest Items
  {
    id: 'AR13001',
    name: '鴿子胸章',
    itemType: 'ACCESSORY',
    defaultSlot: '飾品R',
    occupiesSlots: ['飾品R'],
    tier: 0,
    priceSilver: 0,
    weight: 1,
    baseValue: 1,
    defenseSpectrum: { D: 50, MD: 50 },
    requirements: {
      attributes: { AGI: 25, LUK: 25 }
    },
    description: '壓印鴿子圖樣的銅製胸章，邊緣磨得發亮。'
  },
  {
    id: 'WP02901',
    name: '形狀奇怪的刀',
    itemType: 'WEAPON',
    weaponType: 'one_handed_sword',
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    tier: 9,
    priceSilver: 5000,
    weight: 8,
    baseValue: 10,
    damageSpectrum: { S: 85, B: 0, P: 15, M: 0 },
    actionGaugeModifier: 0.10,
    requirements: {
      level: 99,
      attributes: { STR: 99, DEX: 99, AGI: 99, INT: 99, VIT: 99, SPR: 99, LUK: 99 }
    },
    extraStat: '裝備需求：全屬性 99',
    description: '堆在鋪子角落的遠東單手武士刀，木柄已有些發黑。'
  },
  {
    id: 'AR11901',
    name: '巴巴利項鍊',
    itemType: 'ACCESSORY',
    defaultSlot: '項鍊',
    occupiesSlots: ['項鍊'],
    tier: 0,
    priceSilver: 0,
    weight: 1,
    baseValue: 5,
    defenseSpectrum: { D: 20, MD: 80 },
    requirements: {
      attributes: { SPR: 50, LUK: 50 }
    },
    description: '串著黑曜石的銀鏈，刻有蛇形家族印記。'
  },

  // Consumables & Materials
  {
    id: 'CS11001',
    name: '生命藥劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 30,
    weight: 1,
    specialEffects: ['TRIGGER_HP_LTE_40', 'RESTORE_HP_50'],
    extraStat: '恢復 100 HP',
    description: '泰納以草藥熬成的紅色藥水，塗抹外傷用。'
  },
  {
    id: 'CS11003',
    name: '魔力藥劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 40,
    weight: 1,
    extraStat: '恢復 60 MP',
    description: '蒸餾藍草析出的汁液，帶著薄荷苦味。'
  },
  {
    id: 'CS11004',
    name: '解毒草',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 20,
    weight: 1,
    extraStat: '解除中毒狀態',
    description: '前哨外緣常見的苦葉草，嚼碎敷在傷口化解毒素。'
  },
  {
    id: 'MT41004',
    name: '黏液球',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 25,
    weight: 1,
    description: '平原軟體魔物遺留的膠質凝塊。'
  },
  {
    id: 'MT21004',
    name: '晨星淚',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 5,
    weight: 1,
    description: '安迦羅平原拂曉結出的透明草露。'
  },
  {
    id: 'MT21001',
    name: '原木',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 10,
    weight: 2,
    description: '伐倒的雜木原木，質地乾燥堅韌。'
  },
  {
    id: 'MT11002',
    name: '石材',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 10,
    weight: 2,
    description: '河灘採集的灰色花崗岩塊。'
  },
  // Chapter 1 Expansion Items
  {
    id: 'CS11005',
    name: '水袋',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 80,
    weight: 1,
    extraStat: '委託沙漠時抵消熱浪負面 Tick',
    description: '泡有甘菊的水袋，在乾燥熱風中生津止渴。'
  },
  {
    id: 'CS11006',
    name: '黑麥酒',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 150,
    weight: 1,
    extraStat: '回復 80 MP 並賦予精神亢奮',
    description: '修女私藏的黑麥酒，辛辣提神。'
  },
  {
    id: 'MT21003',
    name: '喀喀里希水草',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 20,
    weight: 1,
    description: '湖泊淺灘生長的水草，常用於退熱敷劑。'
  },
  {
    id: 'MT21002',
    name: '堅硬樹皮',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 25,
    weight: 2,
    description: '老樹剝落的外皮，厚實如板。'
  },
  {
    id: 'MT11001',
    name: '黑鐵礦石',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 30,
    weight: 3,
    description: '未經熔煉的原生鐵礦，黑沉緻密。'
  },
  {
    id: 'QT91006',
    name: '公會信函',
    itemType: 'QUEST',
    openedFlag: 'opened_guild_letter',
    mailId: 'ML00008',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '公會長多多羅寫給商隊的通商文牒。'
  },
  // Mumu Sidequest Items
  {
    id: 'MT41005',
    name: '蟻酸',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 15,
    weight: 1,
    description: '巨蟻分泌的酸液，氣味刺鼻。'
  },
  {
    id: 'MT21005',
    name: '湖畔草',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 12,
    weight: 1,
    description: '湖灘常見的水草，嚼起來微苦清涼。'
  },
  {
    id: 'CS11007',
    name: '解酒劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 45,
    weight: 1,
    specialEffects: ['CURE_CONFUSION'],
    extraStat: '解除混亂並清醒神智',
    description: '這東西真的有效嗎？'
  },

  {
    id: 'QT91011',
    name: '綠洲線索一',
    itemType: 'QUEST',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '沙地裡撿到的碎木箱板。'
  },
  {
    id: 'QT91012',
    name: '綠洲線索二',
    itemType: 'QUEST',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '沙丘遺留的商隊火漆印戳。'
  },
  {
    id: 'CS91001',
    name: '補給包',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 0,
    weight: 2,
    specialEffects: ['OASIS_RESCUE_SUPPLY'],
    extraStat: '裝備於隨身欄，遭遇受困商隊時消耗',
    description: '裝有血清、水囊與乾繃帶的急救補給包。'
  },
  {
    id: 'QT91001',
    name: '祈魯雅求救信',
    itemType: 'QUEST',
    openedFlag: 'opened_qiluya_letter',
    mailId: 'ML00005',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '信使庫爾特貼身收著的祈魯雅求救信。'
  },
  {
    id: 'AR11101',
    name: '沙漠行者護符',
    itemType: 'ACCESSORY',
    defaultSlot: '項鍊',
    occupiesSlots: ['項鍊'],
    tier: 1,
    priceSilver: 500,
    weight: 1,
    baseValue: 5,
    defenseSpectrum: { D: 50, MD: 50 },
    requirements: {
      attributes: { VIT: 30, SPR: 30 }
    },
    description: '商隊長贈予的骨雕護符，能避風砂。'
  },
  {
    id: 'MT21006',
    name: '菌菇',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 10,
    weight: 1,
    description: '林地腐木上摘下的灰傘菌。'
  },
  {
    id: 'MT21007',
    name: '硬木',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 15,
    weight: 2,
    description: '林地的老木料，結實耐壓。'
  },
  {
    id: 'MT11003',
    name: '沙晶',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 20,
    weight: 2,
    description: '岩層縫隙析出的粗糙晶礦。'
  },
  {
    id: 'MT41003',
    name: '蟻顎',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 20,
    weight: 2,
    description: '巨蟻的齒狀口器。'
  },
  {
    id: 'MT31003',
    name: '蝙蝠牙',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 12,
    weight: 1,
    description: '岩縫蝙蝠的細犬齒。'
  },
  {
    id: 'MT91002',
    name: '碎布',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 8,
    weight: 1,
    description: '流寇衣服撕下的麻布碎條。'
  },
  {
    id: 'MT31004',
    name: '野豬皮',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 25,
    weight: 3,
    description: '老野豬的硬背皮，帶有泥垢。'
  },
  {
    id: 'MT41002',
    name: '毒液囊',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 30,
    weight: 1,
    description: '自毒蟲體內割下、注滿毒液的囊袋。'
  },
  {
    id: 'MT41001',
    name: '昆蟲外殼',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 35,
    weight: 3,
    description: '甲蟲與沙蟲脫落的角質外殼。'
  },
  {
    id: 'MT21008',
    name: '仙人掌刺',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 10,
    weight: 1,
    description: '旱地巨掌長出的粗硬木質刺。'
  },
  {
    id: 'MT31002',
    name: '蟹肉',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 20,
    weight: 1,
    description: '自青蟹拆下的肥厚腿肉。'
  },
  {
    id: 'MT21009',
    name: '泉水',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 15,
    weight: 2,
    description: '泉眼取來的清甜淡水。'
  },
  {
    id: 'MT31001',
    name: '狼牙',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 18,
    weight: 1,
    description: '狼嘴裡的彎曲獠牙。'
  },
  {
    id: 'MT21010',
    name: '藤蔓',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 14,
    weight: 2,
    description: '纏繞巨木的乾枯藤條，韌性極佳。'
  },
  {
    id: 'MT22002',
    name: '發光樹皮',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 28,
    weight: 2,
    description: '夜間泛著淡藍螢光的老樹皮。'
  },
  {
    id: 'MT32001',
    name: '蜂王漿',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 40,
    weight: 1,
    description: '野蜂巢心刮取出的甜稠蜜膠。'
  },

  // Everyday Scenery (Gagarai & Zomi) Sidequest Items
  {
    id: 'MT31005',
    name: '硬皮',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 15,
    weight: 1,
    description: '經硝化處理的皮料，厚實耐磨。'
  },
  {
    id: 'MT11004',
    name: '廢鐵',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 10,
    weight: 1,
    description: '鐵匠鋪敲落的鐵屑邊角，可用於熔鑄鉚釘。'
  },
  {
    id: 'MT81001',
    name: '野戰肩帶圖紙',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 200,
    weight: 1,
    description: '加加萊手繪的肩帶鍛造圖紙，標有雙刀卡榫規格。'
  },
  {
    id: 'MT81002',
    name: '殞鐵超重錘圖紙',
    itemType: 'MATERIAL',
    tier: 3,
    priceSilver: 1200,
    weight: 1,
    description: '佛卡以油淬法研製的雙手重錘鍛造圖紙，標注極限重量配比。'
  },
  {
    id: 'MT81003',
    name: '雙子獵刃圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 600,
    weight: 1,
    description: '克門答昔日游擊用雙短刃之圖紙，輕巧卸力，適於雙持。'
  },
  {
    id: 'MT81004',
    name: '荒原護目鏡圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 500,
    weight: 1,
    description: '老斥侯親製的防風砂護目鏡圖紙，強化眼部防護與偵查視野。'
  },
  {
    id: 'MT81005',
    name: '急救腰包圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 500,
    weight: 1,
    description: '看護整理的急救飾品裝具圖紙，內置藥品分隔槽。'
  },
  {
    id: 'MT81006',
    name: '鉚釘護腰圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 650,
    weight: 1,
    description: '工頭加固腰部承重之厚皮護腰圖紙，釘有抗震鋼鉚釘。'
  },
  {
    id: 'MT81007',
    name: '微光鈴鐺圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 700,
    weight: 1,
    description: '聖所侍祭手繪之微光法器圖紙，銘刻安魂符文。'
  },
  {
    id: 'MT81008',
    name: '綠洲防砂斗篷圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 600,
    weight: 1,
    description: '哈奇商隊防範荒漠風沙塵暴與烈日直射之密織防砂斗篷圖紙。'
  },
  {
    id: 'MT81009',
    name: '巡林護腕圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 600,
    weight: 1,
    description: '祈魯雅巡林隊射手護腕圖紙，穩固手腕拉弦發力。'
  },
  {
    id: 'MT81010',
    name: '騎士重盾圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 800,
    weight: 1,
    description: '參照昔日前鋒蓋勒烏札破損重盾規格繪製的大型鐵盾圖紙，重現王國騎士重盾結構。'
  },
  {
    id: 'MT81011',
    name: '刺客眼罩圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 650,
    weight: 1,
    description: '暗殺者專用深色單眼罩圖紙，聚焦視線提升暴擊傷害，略增穿透技能行動負擔。'
  },
  {
    id: 'MT81012',
    name: '斯提爾齒輪戒圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 850,
    weight: 1,
    description: '斯提爾魔導流亡工匠打造之精密機械飾品圖紙，導引魔力流動。'
  },
  {
    id: 'MT81013',
    name: '怯魔法袍圖紙',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 900,
    weight: 1,
    description: '以抗魔灰燼與仙子粉末編織之高魔防法袍圖紙。'
  },

  // --- 鍛造名器與特化裝備 (Forged Equipment Outputs - Ticket 06) ---
  {
    id: 'WP07302',
    name: '殞鐵超重錘',
    itemType: 'WEAPON',
    weaponType: 'hammer',
    tier: 3,
    priceSilver: 2400,
    weight: 16,
    baseValue: 160,
    damageSpectrum: { S: 0, B: 100, P: 0, M: 0 },
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    attributeModifiers: { STR: 5, VIT: 3 },
    extraStat: '物理鈍擊 +160, STR +5, VIT +3',
    description: '佛卡油淬突破鍛造之巨型雙手錘，重如落星，力拔千鈞。'
  },
  {
    id: 'WP01202',
    name: '雙子獵刃',
    itemType: 'WEAPON',
    weaponType: 'dagger',
    tier: 2,
    priceSilver: 1200,
    weight: 3,
    baseValue: 95,
    damageSpectrum: { S: 80, B: 0, P: 20, M: 0 },
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    attributeModifiers: { AGI: 3, DEX: 2 },
    extraStat: '物理斬擊 +95, AGI +3, DEX +2',
    description: '克門答式雙手協同短刃，極其輕盈，適於副手雙持。'
  },
  {
    id: 'AR02202',
    name: '荒原護目鏡',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 2,
    priceSilver: 950,
    weight: 2,
    baseValue: 55,
    defenseSpectrum: { D: 85, MD: 15 },
    defaultSlot: '頭中',
    occupiesSlots: ['頭中'],
    attributeModifiers: { DEX: 2, AGI: 2 },
    extraStat: '物防 +12, DEX +2, AGI +2',
    description: '老斥侯親製之護目鏡，透鏡經特殊油脂研磨，無視風沙盲目。'
  },
  {
    id: 'AR13202',
    name: '戰地急救包',
    itemType: 'ACCESSORY',
    tier: 2,
    priceSilver: 900,
    weight: 1,
    baseValue: 40,
    defenseSpectrum: { D: 60, MD: 40 },
    defaultSlot: '飾品L',
    occupiesSlots: ['飾品L'],
    attributeModifiers: { SPR: 3, VIT: 2 },
    extraStat: '物防 +6, SPR +3, VIT +2',
    description: '裝備店加加萊與看護聯手設計的便攜急救包，掛於腰間隨手取藥。'
  },
  {
    id: 'AR05202',
    name: '鉚釘護腰',
    itemType: 'ARMOR',
    armorType: 'armor',
    tier: 2,
    priceSilver: 1100,
    weight: 4,
    baseValue: 70,
    defenseSpectrum: { D: 90, MD: 10 },
    defaultSlot: '下身',
    occupiesSlots: ['下身'],
    attributeModifiers: { STR: 3, VIT: 3 },
    extraStat: '物防 +20, STR +3, VIT +3',
    description: '工頭為重體力礦工打造的厚牛皮護腰，以熟鐵鉚釘加固脊椎承重。'
  },
  {
    id: 'WP13201',
    name: '微光鈴鐺',
    itemType: 'WEAPON',
    weaponType: 'one_handed_staff',
    tier: 2,
    priceSilver: 1300,
    weight: 2,
    baseValue: 80,
    damageSpectrum: { S: 0, B: 0, P: 0, M: 100 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    attributeModifiers: { SPR: 4, INT: 2 },
    extraStat: '魔攻 +80, SPR +4, INT +2',
    description: '聖所侍祭手持之安魂銀鈴，搖動時發出清澈梵音驅散死氣。'
  },
  {
    id: 'AR03204',
    name: '綠洲防砂斗篷',
    itemType: 'ARMOR',
    armorType: 'cloak',
    tier: 2,
    priceSilver: 1050,
    weight: 3,
    baseValue: 60,
    defenseSpectrum: { D: 75, MD: 25 },
    defaultSlot: '頭下',
    occupiesSlots: ['頭下'],
    attributeModifiers: { VIT: 2, AGI: 2 },
    extraStat: '物防 +16, 閃避 +8, 防風沙',
    description: '塗抹防砂清油的荒漠厚織斗篷，阻隔風沙塵暴與烈日直射。'
  },
  {
    id: 'AR12203',
    name: '巡林護腕',
    itemType: 'ACCESSORY',
    tier: 2,
    priceSilver: 1000,
    weight: 1,
    baseValue: 45,
    defenseSpectrum: { D: 75, MD: 25 },
    defaultSlot: '飾品R',
    occupiesSlots: ['飾品R'],
    attributeModifiers: { DEX: 3, AGI: 2 },
    extraStat: '物防 +8, DEX +3, AGI +2',
    description: '祈魯雅巡林隊配發之硬木精雕護腕，穩固弓手腕骨與脈搏。'
  },
  {
    id: 'AR02203',
    name: '刺客眼罩',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 2,
    priceSilver: 1200,
    weight: 1,
    baseValue: 45,
    defenseSpectrum: { D: 80, MD: 20 },
    defaultSlot: '頭中',
    occupiesSlots: ['頭中'],
    attributeModifiers: { DEX: 3, AGI: 2 },
    advancedModifiers: { critBonus: 10, critDamageBonus: 25 },
    extraStat: '物防 +8, DEX +3, AGI +2, 暴擊傷害 +25%, 穿透技能 AG +2',
    description: '深色皮革縫製的單眼罩，聚焦殺意提升暴擊傷害，但精密瞄準略微增加穿透技能的行動負擔。'
  },
  {
    id: 'AR12202',
    name: '斯提爾齒輪戒',
    itemType: 'ACCESSORY',
    tier: 2,
    priceSilver: 1350,
    weight: 1,
    baseValue: 50,
    defenseSpectrum: { D: 40, MD: 60 },
    defaultSlot: '飾品L',
    occupiesSlots: ['飾品L'],
    attributeModifiers: { DEX: 3, INT: 3 },
    extraStat: '魔防 +12, DEX +3, INT +3',
    description: '斯提爾失傳工藝製作的微型自走齒輪戒指，微微發燙加速詠唱。'
  },
  {
    id: 'AR04205',
    name: '怯魔法袍',
    itemType: 'ARMOR',
    armorType: 'armor',
    tier: 2,
    priceSilver: 1500,
    weight: 4,
    baseValue: 85,
    defenseSpectrum: { D: 30, MD: 70 },
    defaultSlot: '上身',
    occupiesSlots: ['上身'],
    attributeModifiers: { INT: 4, SPR: 3 },
    extraStat: '物防 +8, 魔防 +28, INT +4, SPR +3',
    description: '浸染魔女餘燼與微光聖水之絲織長袍，具備極強的魔力抗性。'
  },

  // Muscle Forged to Steel (Foca) Sidequest Items
  {
    id: 'MT31006',
    name: '獸肉',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 12,
    weight: 1,
    description: '自野獸身上割下的赤紅里肌，肉質結實。'
  },
  {
    id: 'MT21011',
    name: '塊莖',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 10,
    weight: 1,
    description: '地底掘出的粗根莖，富含澱粉。'
  },
  {
    id: 'MT91001',
    name: '神祕白粉',
    itemType: 'QUEST',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '巴尼以蜂王漿換出的油紙包，散發微甜奶香。'
  },
  {
    id: 'MT91003',
    name: '乳清粉',
    itemType: 'QUEST',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '護理長驗過的乳清粉，需搭配大量獸肉烹調。'
  },
  {
    id: 'CS22001',
    name: '巨大漢堡排',
    itemType: 'CONSUMABLE',
    tier: 2,
    priceSilver: 180,
    weight: 3,
    specialEffects: ['BUFF_STR_TEMP'],
    extraStat: '暫時提升 STR',
    description: '泰納以大量獸肉與塊莖厚煎而成的肉排，食用後渾身充滿蠻力。'
  },
  {
    id: 'QT91002',
    name: '克門答的紙條',
    itemType: 'QUEST',
    openedFlag: 'opened_kementa_note',
    mailId: 'ML00006',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '克門答以旱煙油紙折成的紙條。'
  },
  {
    id: 'QT91003',
    name: '藥草師便箋',
    itemType: 'QUEST',
    openedFlag: 'opened_herbalist_note',
    mailId: 'ML00007',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '藥草師託付轉交給凱德拉的羊皮便箋。'
  },
  {
    id: 'QT91004',
    name: '巴巴利邀請函',
    itemType: 'QUEST',
    openedFlag: 'opened_barbary_invitation',
    mailId: 'ML00002',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '巴巴利家族寄出的火漆邀請函。'
  },
  {
    id: 'QT91005',
    name: '斯提爾密信',
    itemType: 'QUEST',
    openedFlag: 'opened_stir_letter',
    mailId: 'ML00004',
    tier: 1,
    priceSilver: 0,
    weight: 1,
    description: '於聖所墓園拾獲的未署名密信。'
  },
  {
    id: 'MT51001',
    name: '仙子粉末',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 100,
    weight: 1,
    description: '帶微光的細粉，用於解放第一階種族天賦。'
  },
  {
    id: 'MT52001',
    name: '仙子結晶',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 350,
    weight: 1,
    description: '凱德拉將仙子粉末壓縮凝結成的晶塊，用於升級第二階天賦。'
  },
  {
    id: 'MT53001',
    name: '精煉仙子結晶',
    itemType: 'MATERIAL',
    tier: 3,
    priceSilver: 900,
    weight: 1,
    description: '剔除雜質後的透亮結晶，用於升級第三階種族天賦。'
  },
  {
    id: 'MT54001',
    name: '仙子寶石',
    itemType: 'MATERIAL',
    tier: 4,
    priceSilver: 2500,
    weight: 1,
    description: '凝成實心的結晶核，用於跨天賦融合與動物靈演進。'
  },
  {
    id: 'CS11002',
    name: '體力藥劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 120,
    weight: 1,
    specialEffects: ['REDUCE_REST_COOLDOWN'],
    extraStat: '縮短委託結束後的休整冷卻時間',
    description: '看護用喀喀里希水草熬煮的苦藥，喝下後能緩解委託疲勞。'
  },
  {
    id: 'CS90001',
    name: '新人補給箱',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 0,
    weight: 2,
    specialEffects: ['OPEN_SUPPLY_BOX'],
    extraStat: '打開獲得基礎冒險補給品',
    description: '公會發給新人的小木箱，裝著幾瓶備用藥水與解毒草。'
  },
  {
    id: 'MT21015',
    name: '晨星花',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 20,
    weight: 1,
    description: '採摘晨星淚時偶得的花苞，透著微光。'
  },
  {
    id: 'CS21001',
    name: '蜂蜜餡餅',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 50,
    weight: 1,
    description: '泰納剛出爐的餡餅，甜香溫熱。'
  },
  {
    id: 'CS11012',
    name: '小型治癒藥劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 30,
    weight: 1,
    specialEffects: [
      'TRIGGER_HP_LTE_40',
      'RESTORE_HP_50'
    ],
    description: '公會配發的紅藥水，危急時飲用恢復 50 點生命。'
  },
  {
    id: 'CS11013',
    name: '解毒草劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 25,
    weight: 1,
    specialEffects: [
      'TRIGGER_HAS_POISON',
      'CURE_POISON'
    ],
    description: '苦草搗汁熬成的藥劑，能解體內生物毒。'
  },
  {
    id: 'CS11014',
    name: '提神劑',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 60,
    weight: 1,
    specialEffects: [
      'TRIGGER_START_EXECUTION',
      'BUFF_FOCUS_1_TICK'
    ],
    description: '微苦的褐色藥水，短暫緊繃感官提昇專注。'
  },
  {
    id: 'CS31003',
    name: '信號彈',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 80,
    weight: 1,
    specialEffects: [
      'TRIGGER_EMERGENCY',
      'MARK_TARGETED_ALL'
    ],
    description: '向高空發射的火光信號，用以牽制敵勢。'
  },
  {
    id: 'CS31004',
    name: '鐵箭矢',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 40,
    weight: 1,
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    baseValue: 12,
    advancedModifiers: {
      hitBonus: 5
    },
    specialEffects: [
      'ARROW_AMMO'
    ],
    description: '生鐵打製的標準箭矢，裝備於副手。'
  },
  // Slice 61 Seeds: Dagger & One-Handed Sword T0~T3
  {
    id: 'WP01001',
    name: '新兵短劍',
    itemType: 'WEAPON',
    weaponType: 'dagger',
    tier: 0,
    priceSilver: 50,
    weight: 2,
    baseValue: 40,
    damageSpectrum: { S: 20, B: 0, P: 40, M: 0 },
    actionGaugeModifier: -0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    extraStat: '物攻 +6',
    description: '鐵匠鋪配發的短劍，劍身雖有磨損，勝在拿著順手。'
  },
  {
    id: 'WP01101',
    name: '寬刃匕首',
    itemType: 'WEAPON',
    weaponType: 'dagger',
    tier: 1,
    priceSilver: 380,
    weight: 2,
    baseValue: 72,
    damageSpectrum: { S: 30, B: 0, P: 70, M: 0 },
    actionGaugeModifier: -0.20,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    advancedModifiers: {
      critBonus: 8
    },
    extraStat: '物攻 +18, 暴擊 +8%',
    description: '刃身經反覆淬火，專利突刺。'
  },
  {
    id: 'WP01201',
    name: '破甲錐',
    itemType: 'WEAPON',
    weaponType: 'dagger',
    tier: 2,
    priceSilver: 450,
    weight: 2,
    baseValue: 125,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    actionGaugeModifier: -0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '四棱鋼錐，專為刺穿厚甲鍛製。'
  },
  {
    id: 'WP01301',
    name: '慈悲短刃',
    itemType: 'WEAPON',
    weaponType: 'dagger',
    tier: 3,
    priceSilver: 1200,
    weight: 2,
    baseValue: 155,
    damageSpectrum: { S: 0, B: 0, P: 110, M: 0 },
    actionGaugeModifier: -0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '工坊精製的窄身刺刃。'
  },
  {
    id: 'WP02001',
    name: '雙刃劍',
    itemType: 'WEAPON',
    weaponType: 'one_handed_sword',
    tier: 0,
    priceSilver: 40,
    weight: 3,
    baseValue: 45,
    damageSpectrum: { S: 60, B: 10, P: 20, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '刃口帶有崩缺的舊劍。'
  },
  {
    id: 'WP02101',
    name: '彎刀',
    itemType: 'WEAPON',
    weaponType: 'one_handed_sword',
    tier: 1,
    priceSilver: 450,
    weight: 5,
    baseValue: 78,
    damageSpectrum: { S: 80, B: 10, P: 10, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    advancedModifiers: {
      hitBonus: 5
    },
    extraStat: '物攻 +24, 命中 +5%',
    description: '微彎單刃的單手彎刀，利於近身劈斬。'
  },
  {
    id: 'WP02201',
    name: '刺劍',
    itemType: 'WEAPON',
    weaponType: 'one_handed_sword',
    tier: 2,
    priceSilver: 520,
    weight: 2,
    baseValue: 118,
    damageSpectrum: { S: 10, B: 0, P: 90, M: 0 },
    actionGaugeModifier: -0.10,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '細身鋼劍，利於快速突刺。'
  },
  {
    id: 'WP02301',
    name: '執法官佩劍',
    itemType: 'WEAPON',
    weaponType: 'one_handed_sword',
    tier: 3,
    priceSilver: 1350,
    weight: 3,
    baseValue: 165,
    damageSpectrum: { S: 70, B: 10, P: 30, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '經百次摺疊鍛打的鋼劍。'
  },
  // Slice 62 Seeds: Two-Handed Sword & Spear T0~T3
  {
    id: 'WP03001',
    name: '斬馬刀',
    itemType: 'WEAPON',
    weaponType: 'two_handed_sword',
    tier: 0,
    priceSilver: 50,
    weight: 6,
    baseValue: 56,
    damageSpectrum: { S: 75, B: 15, P: 10, M: 0 },
    actionGaugeModifier: 0.25,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '厚身鐵刀，刃面生有些許鏽斑。'
  },
  {
    id: 'WP03101',
    name: '十字長劍',
    itemType: 'WEAPON',
    weaponType: 'two_handed_sword',
    tier: 1,
    priceSilver: 190,
    weight: 6,
    baseValue: 98,
    damageSpectrum: { S: 80, B: 15, P: 5, M: 0 },
    actionGaugeModifier: 0.20,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '標準形制的雙手十字長劍，配重均衡。'
  },
  {
    id: 'WP03201',
    name: '闊刃劍',
    itemType: 'WEAPON',
    weaponType: 'two_handed_sword',
    tier: 2,
    priceSilver: 650,
    weight: 7,
    baseValue: 156,
    damageSpectrum: { S: 90, B: 10, P: 0, M: 0 },
    actionGaugeModifier: 0.20,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '寬闊厚重的雙手劍，大幅強化斬擊破壞力。'
  },
  {
    id: 'WP03301',
    name: '巨大雙手劍',
    itemType: 'WEAPON',
    weaponType: 'two_handed_sword',
    tier: 3,
    priceSilver: 1700,
    weight: 8,
    baseValue: 206,
    damageSpectrum: { S: 70, B: 30, P: 0, M: 0 },
    actionGaugeModifier: 0.25,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '長度與重量皆超越常規的巨大雙手劍，揮動時帶有懾人風壓。'
  },
  {
    id: 'WP04001',
    name: '鐵槍',
    itemType: 'WEAPON',
    weaponType: 'spear',
    tier: 0,
    priceSilver: 35,
    weight: 3,
    baseValue: 45,
    damageSpectrum: { S: 0, B: 10, P: 90, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '生鐵包頭的標準短長槍。'
  },
  {
    id: 'WP04101',
    name: '步兵長槍',
    itemType: 'WEAPON',
    weaponType: 'spear',
    tier: 1,
    priceSilver: 140,
    weight: 4,
    baseValue: 78,
    damageSpectrum: { S: 10, B: 10, P: 80, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '步兵方陣列陣使用的長槍。'
  },
  {
    id: 'WP04201',
    name: '三叉戟',
    itemType: 'WEAPON',
    weaponType: 'spear',
    tier: 2,
    priceSilver: 500,
    weight: 4,
    baseValue: 125,
    damageSpectrum: { S: 15, B: 5, P: 80, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '三刃分叉的破陣長戟。'
  },
  {
    id: 'WP04301',
    name: '一文字槍',
    itemType: 'WEAPON',
    weaponType: 'spear',
    tier: 3,
    priceSilver: 1350,
    weight: 4,
    baseValue: 165,
    damageSpectrum: { S: 25, B: 5, P: 70, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '槍頭橫生兩翼成十字一文字之形，能突刺亦能橫斬鉤扯。'
  },
  // Slice 63 Seeds: Lance & Axe T0~T3
  {
    id: 'WP05001',
    name: '輕騎兵槍',
    itemType: 'WEAPON',
    weaponType: 'lance',
    tier: 0,
    priceSilver: 55,
    weight: 8,
    baseValue: 56,
    damageSpectrum: { S: 0, B: 10, P: 90, M: 0 },
    actionGaugeModifier: 0.25,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '輕裝騎兵慣用的錐頭長槍。'
  },
  {
    id: 'WP05101',
    name: '尖刺長槍',
    itemType: 'WEAPON',
    weaponType: 'lance',
    tier: 1,
    priceSilver: 200,
    weight: 8,
    baseValue: 98,
    damageSpectrum: { S: 0, B: 10, P: 90, M: 0 },
    actionGaugeModifier: 0.25,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '裝有圓形護手盤的尖刺衝鋒長槍。'
  },
  {
    id: 'WP05201',
    name: '螺旋長槍',
    itemType: 'WEAPON',
    weaponType: 'lance',
    tier: 2,
    priceSilver: 680,
    weight: 9,
    baseValue: 156,
    damageSpectrum: { S: 0, B: 5, P: 95, M: 0 },
    actionGaugeModifier: 0.25,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '槍身刻有排血螺旋槽。'
  },
  {
    id: 'WP05301',
    name: '擊龍槍',
    itemType: 'WEAPON',
    weaponType: 'lance',
    tier: 3,
    priceSilver: 1750,
    weight: 9,
    baseValue: 206,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    actionGaugeModifier: 0.25,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '傳說中，它的槍尖曾經穿透龍的鱗片。'
  },
  {
    id: 'WP06001',
    name: '短斧',
    itemType: 'WEAPON',
    weaponType: 'axe',
    tier: 0,
    priceSilver: 40,
    weight: 4,
    baseValue: 46,
    damageSpectrum: { S: 80, B: 20, P: 0, M: 0 },
    actionGaugeModifier: 0.10,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '輕巧實用的單手短斧。'
  },
  {
    id: 'WP06101',
    name: '戰斧',
    itemType: 'WEAPON',
    weaponType: 'axe',
    tier: 1,
    priceSilver: 150,
    weight: 4,
    baseValue: 80,
    damageSpectrum: { S: 85, B: 15, P: 0, M: 0 },
    actionGaugeModifier: 0.10,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '刃口外撇的單手戰斧。'
  },
  {
    id: 'WP06201',
    name: '剁肉斧',
    itemType: 'WEAPON',
    weaponType: 'axe',
    tier: 2,
    priceSilver: 520,
    weight: 5,
    baseValue: 128,
    damageSpectrum: { S: 80, B: 20, P: 0, M: 0 },
    actionGaugeModifier: 0.10,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '刃面寬平沉重的粗獷斧具，劈砍力道沉著兇狠。'
  },
  {
    id: 'WP06301',
    name: '雙刃斧',
    itemType: 'WEAPON',
    weaponType: 'axe',
    tier: 3,
    priceSilver: 1400,
    weight: 5,
    baseValue: 170,
    damageSpectrum: { S: 85, B: 15, P: 0, M: 0 },
    actionGaugeModifier: 0.10,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '對稱雙向開刃的重型雙刃斧，斬劈範圍極廣。'
  },
  // Slice 64 Seeds: Hammer & Bow T0~T3
  {
    id: 'WP07001',
    name: '木錘',
    itemType: 'WEAPON',
    weaponType: 'hammer',
    tier: 0,
    priceSilver: 35,
    weight: 4,
    baseValue: 46,
    damageSpectrum: { S: 0, B: 100, P: 0, M: 0 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '堅硬木料製成的基礎打擊槌。'
  },
  {
    id: 'WP07101',
    name: '鐵錘',
    itemType: 'WEAPON',
    weaponType: 'hammer',
    tier: 1,
    priceSilver: 150,
    weight: 5,
    baseValue: 80,
    damageSpectrum: { S: 0, B: 95, P: 5, M: 0 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '鐵匠常用的平頭方槌。'
  },
  {
    id: 'WP07201',
    name: '晨星錘',
    itemType: 'WEAPON',
    weaponType: 'hammer',
    tier: 2,
    priceSilver: 530,
    weight: 5,
    baseValue: 128,
    damageSpectrum: { S: 0, B: 85, P: 15, M: 0 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '鐵球鑄有鈍錐凸起。'
  },
  {
    id: 'WP07301',
    name: '鏈錘',
    itemType: 'WEAPON',
    weaponType: 'hammer',
    tier: 3,
    priceSilver: 1420,
    weight: 6,
    baseValue: 170,
    damageSpectrum: { S: 0, B: 90, P: 10, M: 0 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '以鐵鏈連接帶刺鋼球的重型打擊兵器，能繞開盾牌格擋重創目標。'
  },
  {
    id: 'WP08001',
    name: '柳木弓',
    itemType: 'WEAPON',
    weaponType: 'bow',
    tier: 0,
    priceSilver: 45,
    weight: 2,
    baseValue: 56,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '柳木削製的單體短弓，輕巧順手。'
  },
  {
    id: 'WP08101',
    name: '獵人弓',
    itemType: 'WEAPON',
    weaponType: 'bow',
    tier: 1,
    priceSilver: 380,
    weight: 3,
    baseValue: 98,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    advancedModifiers: {
      hitBonus: 10
    },
    description: '獵人常備的複合弓，需搭配副手箭矢射擊。'
  },
  {
    id: 'WP08102',
    name: '杉木短弓',
    itemType: 'WEAPON',
    weaponType: 'bow',
    tier: 1,
    priceSilver: 420,
    weight: 2,
    baseValue: 80,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    attributeModifiers: {
      AGI: 8
    },
    advancedModifiers: {
      hitBonus: 15
    },
    extraStat: '敏捷 +8, 先攻命中 +15%',
    description: '林地常用的杉木短弓，握感輕盈。'
  },
  {
    id: 'WP08201',
    name: '反曲弓',
    itemType: 'WEAPON',
    weaponType: 'bow',
    tier: 2,
    priceSilver: 620,
    weight: 3,
    baseValue: 156,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '以角片與獸筋疊壓膠合。'
  },
  {
    id: 'WP08301',
    name: '精靈弓',
    itemType: 'WEAPON',
    weaponType: 'bow',
    tier: 3,
    priceSilver: 1680,
    weight: 3,
    baseValue: 206,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '以精靈古法配合古樹枝幹與月光絲合製的長弓。'
  },
  // Slice 65 Seeds: Knuckle & Shield T0~T3
  {
    id: 'WP09001',
    name: '麻布纏手帶',
    itemType: 'WEAPON',
    weaponType: 'knuckle',
    tier: 0,
    priceSilver: 25,
    weight: 1,
    baseValue: 50,
    damageSpectrum: { S: 0, B: 100, P: 0, M: 0 },
    actionGaugeModifier: -0.25,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '粗麻布緊扎腕指，保護關節。'
  },
  {
    id: 'WP09101',
    name: '鐵指虎',
    itemType: 'WEAPON',
    weaponType: 'knuckle',
    tier: 1,
    priceSilver: 130,
    weight: 2,
    baseValue: 88,
    damageSpectrum: { S: 10, B: 90, P: 0, M: 0 },
    actionGaugeModifier: -0.20,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '鑄鐵四指套環，拳鋒平直。'
  },
  {
    id: 'WP09201',
    name: '合金拳套',
    itemType: 'WEAPON',
    weaponType: 'knuckle',
    tier: 2,
    priceSilver: 480,
    weight: 2,
    baseValue: 140,
    damageSpectrum: { S: 10, B: 70, P: 20, M: 0 },
    actionGaugeModifier: -0.20,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '硬質合金鍛造的格鬥拳套。'
  },
  {
    id: 'WP09301',
    name: '全包式手甲',
    itemType: 'WEAPON',
    weaponType: 'knuckle',
    tier: 3,
    priceSilver: 1380,
    weight: 3,
    baseValue: 185,
    damageSpectrum: { S: 0, B: 100, P: 0, M: 0 },
    actionGaugeModifier: -0.20,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '全包覆式的厚鋼板格鬥手甲。'
  },
  {
    id: 'AR09002',
    name: '木盾',
    itemType: 'ARMOR',
    armorType: 'shield',
    tier: 0,
    priceSilver: 35,
    weight: 3,
    baseValue: 35,
    defenseSpectrum: { D: 85, MD: 15 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    description: '杉木條拼釘的副手隨身小盾。'
  },
  {
    id: 'AR09101',
    name: '圓盾',
    itemType: 'ARMOR',
    armorType: 'shield',
    weaponType: 'shield',
    tier: 1,
    priceSilver: 320,
    weight: 4,
    baseValue: 65,
    defenseSpectrum: { D: 90, MD: 10 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    extraStat: '物防 +15, 格擋率 +12%',
    description: '加加萊鍛造的金屬圓盾，弧面厚實，抗衝擊力強。'
  },
  {
    id: 'AR09204',
    name: '騎士盾',
    itemType: 'ARMOR',
    armorType: 'shield',
    tier: 2,
    priceSilver: 460,
    weight: 5,
    baseValue: 105,
    defenseSpectrum: { D: 85, MD: 15 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    description: '騎士常用的重裝防禦盾牌。'
  },
  {
    id: 'AR09302',
    name: '塔盾',
    itemType: 'ARMOR',
    armorType: 'shield',
    tier: 3,
    priceSilver: 1250,
    weight: 6,
    baseValue: 145,
    defenseSpectrum: { D: 95, MD: 5 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    description: '能立於地面的落地厚鋼重防禦塔盾。'
  },
  // Slice 66 Seeds: Staffs T0~T3
  {
    id: 'WP10001',
    name: '學徒短杖',
    itemType: 'WEAPON',
    weaponType: 'one_handed_staff',
    tier: 0,
    priceSilver: 40,
    weight: 2,
    baseValue: 45,
    damageSpectrum: { S: 0, B: 20, P: 0, M: 80 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '學徒練法用的一握短木杖。'
  },
  {
    id: 'WP10101',
    name: '水晶短杖',
    itemType: 'WEAPON',
    weaponType: 'one_handed_staff',
    tier: 1,
    priceSilver: 420,
    weight: 3,
    baseValue: 78,
    damageSpectrum: { S: 0, B: 10, P: 0, M: 90 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    advancedModifiers: {
      maxSpBonus: 20
    },
    extraStat: '魔攻 +28, MP +20',
    description: '杖頭嵌有水晶石，能穩定引導魔力。'
  },
  {
    id: 'WP10201',
    name: '銀製短杖',
    itemType: 'WEAPON',
    weaponType: 'one_handed_staff',
    tier: 2,
    priceSilver: 550,
    weight: 3,
    baseValue: 125,
    damageSpectrum: { S: 0, B: 5, P: 0, M: 95 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '以純銀鍍層精雕而成的單手短杖，具備高度魔導傳導性。'
  },
  {
    id: 'WP10301',
    name: '水晶杖',
    itemType: 'WEAPON',
    weaponType: 'one_handed_staff',
    tier: 3,
    priceSilver: 1500,
    weight: 3,
    baseValue: 165,
    damageSpectrum: { S: 0, B: 0, P: 0, M: 100 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '整塊魔導水晶琢磨而成的單手法杖，能引導純粹魔法力量。'
  },
  {
    id: 'WP11001',
    name: '木長杖',
    itemType: 'WEAPON',
    weaponType: 'two_handed_staff',
    tier: 0,
    priceSilver: 50,
    weight: 5,
    baseValue: 56,
    damageSpectrum: { S: 0, B: 30, P: 0, M: 70 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '防身兼施法用的基礎木製長杖。'
  },
  {
    id: 'WP11101',
    name: '智慧長杖',
    itemType: 'WEAPON',
    weaponType: 'two_handed_staff',
    tier: 1,
    priceSilver: 190,
    weight: 5,
    baseValue: 98,
    damageSpectrum: { S: 0, B: 15, P: 0, M: 85 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '雙手握持施法的智慧儀杖。'
  },
  {
    id: 'WP11201',
    name: '祈禱法杖',
    itemType: 'WEAPON',
    weaponType: 'two_handed_staff',
    tier: 2,
    priceSilver: 660,
    weight: 6,
    baseValue: 156,
    damageSpectrum: { S: 0, B: 10, P: 0, M: 90 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '秘銀合金澆鑄的長身儀杖。'
  },
  {
    id: 'WP11301',
    name: '晨星法杖',
    itemType: 'WEAPON',
    weaponType: 'two_handed_staff',
    tier: 3,
    priceSilver: 1720,
    weight: 6,
    baseValue: 206,
    damageSpectrum: { S: 0, B: 0, P: 0, M: 100 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手', '副手'],
    description: '頂部鑲嵌破曉星輝石的長身雙手法杖。'
  },

  // Species-Specific Monster Harvest Materials & Subspecies Rare Drops
  {
    id: 'MT31007',
    name: '兔毛',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 8,
    weight: 1,
    description: '自野兔身上剝下的柔軟短毛，可織內襯。'
  },
  {
    id: 'MT31008',
    name: '兔肉',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 10,
    weight: 1,
    description: '野兔後腿拆下的瘦肉，少油耐烤。'
  },
  {
    id: 'MT31009',
    name: '鼠尾',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 6,
    weight: 1,
    description: '公會清剿田鼠與街鼠時收驗的憑證。'
  },
  {
    id: 'MT91004',
    name: '銅幣',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 12,
    weight: 1,
    description: '竊鼠叼回窩裡的舊銅錢，字跡已糊。'
  },
  {
    id: 'MT31010',
    name: '溝鼠毛皮',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 9,
    weight: 1,
    description: '溝鼠身上剝下的灰黑毛皮，表面滑膩防水。'
  },
  {
    id: 'MT41006',
    name: '蟲絲囊',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 9,
    weight: 1,
    description: '綠毛蟲頷下取出的絲腺，能抽成粗韌棉線。'
  },
  {
    id: 'MT31011',
    name: '豬獠牙',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 22,
    weight: 2,
    description: '成年野豬外翻的粗硬犬齒，常作刀柄配飾。'
  },
  {
    id: 'MT41007',
    name: '水蛭吸盤',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 16,
    weight: 1,
    description: '暗渠水蛭口部的環狀肉盤，可入活血藥方。'
  },
  {
    id: 'MT41008',
    name: '淤泥核心',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 28,
    weight: 1,
    description: '爛泥怪體內沉澱的硬質膠核。'
  },
  {
    id: 'MT31012',
    name: '蝙蝠翼',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 14,
    weight: 1,
    description: '毒蝠薄韌的肉翼皮膜。'
  },
  {
    id: 'MT42010',
    name: '蟻后王漿',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 120,
    weight: 1,
    description: '蟻后腹囊分泌的濃縮營養漿液。'
  },
  {
    id: 'MT91005',
    name: '皮袋',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 14,
    weight: 1,
    description: '地精腰間裝盛鵝卵石與零碎贓物的破皮袋。'
  },
  {
    id: 'MT41009',
    name: '蠍針',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 26,
    weight: 1,
    description: '沙漠黑蠍尾節的彎鉤硬刺，中空導毒。'
  },
  {
    id: 'MT42001',
    name: '帝王蠍巨螯',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 140,
    weight: 3,
    description: '帝王蠍的沉重巨螯，甲殼堅逾生鐵。'
  },
  {
    id: 'MT42002',
    name: '沙蟲顎',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 85,
    weight: 3,
    description: '沙蟲環狀顎部的磨石利齒。'
  },
  {
    id: 'MT31014',
    name: '蛇蛻',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 18,
    weight: 1,
    description: '沙漠毒蛇褪下的乾燥鱗皮。'
  },
  {
    id: 'MT31015',
    name: '蛇牙',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 22,
    weight: 1,
    description: '帶細小毒溝的空心蛇牙。'
  },
  {
    id: 'MT21012',
    name: '仙人掌果肉',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 16,
    weight: 2,
    description: '削去外刺後的肥厚綠肉，富含水分。'
  },
  {
    id: 'MT31016',
    name: '青鉗蟹螯',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 24,
    weight: 2,
    description: '青鉗蟹的青色大鉗，殼厚耐敲。'
  },
  {
    id: 'MT31017',
    name: '水鳥羽毛',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 18,
    weight: 1,
    description: '覆有油脂的長翎羽，製箭不沾水氣。'
  },
  {
    id: 'MT32010',
    name: '狼的鬃毛',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 95,
    weight: 1,
    description: '狼群首領頸部銀灰色的粗硬長鬃。'
  },
  {
    id: 'MT32002',
    name: '狼皮',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 75,
    weight: 2,
    description: '幽靈狼的灰青毛皮，在霧中近乎半透明。'
  },
  {
    id: 'MT32003',
    name: '暴熊利爪',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 90,
    weight: 2,
    description: '暴熊掌上的彎鉤黑爪。'
  },
  {
    id: 'MT41010',
    name: '蛛絲囊',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 24,
    weight: 1,
    description: '穴居蜘蛛腹部的儲絲囊，抽絲極具彈性。'
  },
  {
    id: 'MT41011',
    name: '蜂尾針',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 20,
    weight: 1,
    description: '赤針蜂尾端的烏黑硬刺。'
  },
  {
    id: 'MT21013',
    name: '食人藤黏液',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 22,
    weight: 1,
    description: '食人藤切口滲出的黏稠消化液。'
  },
  {
    id: 'MT22001',
    name: '樹精鬚根',
    itemType: 'MATERIAL',
    tier: 2,
    priceSilver: 45,
    weight: 2,
    description: '樹精斷落後仍緩慢蠕動的鬚根。'
  },
  {
    id: 'MT23001',
    name: '樹妖核心',
    itemType: 'MATERIAL',
    tier: 3,
    priceSilver: 180,
    weight: 2,
    description: '古樹妖年輪中心凝結的碧綠木心石。'
  },
  {
    id: 'MT91006',
    name: '盜賊腰牌',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 30,
    weight: 1,
    description: '沙漠馬賊隨身佩掛的烙印骨牌。'
  },
  {
    id: 'MT21014',
    name: '甘草',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 8,
    weight: 1,
    description: '平原草甸隨處可見的基礎藥草。'
  },
  {
    id: 'MT11005',
    name: '鐵屑',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 8,
    weight: 1,
    description: '下水渠管壁刮落的鏽鐵碎渣。'
  },
  {
    id: 'MT41012',
    name: '黏液',
    itemType: 'MATERIAL',
    tier: 1,
    priceSilver: 10,
    weight: 1,
    description: '水渠淤泥生物分泌的稠滑液體。'
  },

  // Specialized Aptitude Weapons & Elemental Single-Handed Weapons
  {
    id: 'WP08202',
    name: '風語弓',
    itemType: 'WEAPON',
    weaponType: 'bow',
    tier: 2,
    priceSilver: 680,
    weight: 3,
    baseValue: 155,
    damageSpectrum: { S: 10, B: 0, P: 70, M: 20 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    attributeModifiers: {
      AGI: 4,
      DEX: 2
    },
    advancedModifiers: {
      hitBonus: 10,
      fleeBonus: 5
    },
    extraStat: '敏捷 +4, 靈巧 +2, 命中 +10%, 閃避 +5%',
    description: '弓臂刻有風之律動符文的長弓，開弦射擊時能引動微風，箭簇飛行更為迅捷。'
  },
  {
    id: 'WP04202',
    name: '雷槍',
    itemType: 'WEAPON',
    weaponType: 'spear',
    tier: 2,
    priceSilver: 620,
    weight: 4,
    baseValue: 130,
    damageSpectrum: { S: 10, B: 0, P: 65, M: 25 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    specialEffects: ['LIGHTNING_STRIKE'],
    extraStat: '貫穿 65%, 魔法 25%, 電弧麻痺',
    description: '槍尖嵌有導電雷石的單手長槍，刺擊時伴隨激烈電弧迸發。'
  },
  {
    id: 'WP06202',
    name: '熔岩斧',
    itemType: 'WEAPON',
    weaponType: 'axe',
    tier: 2,
    priceSilver: 580,
    weight: 5,
    baseValue: 130,
    damageSpectrum: { S: 65, B: 15, P: 0, M: 20 },
    actionGaugeModifier: 0.10,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '以火山黑曜礦渣混鍛的重斧，劈砍間附帶灼烈火氣。'
  },
  {
    id: 'WP07202',
    name: '大地之錘',
    itemType: 'WEAPON',
    weaponType: 'hammer',
    tier: 2,
    priceSilver: 590,
    weight: 6,
    baseValue: 130,
    damageSpectrum: { S: 0, B: 75, P: 0, M: 25 },
    actionGaugeModifier: 0.15,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    description: '錘心嵌有沉重黃玉岩核的單手方錘，砸擊時能引動地脈震盪。'
  },
  {
    id: 'WP04203',
    name: '狩獵長槍',
    itemType: 'WEAPON',
    weaponType: 'spear',
    tier: 2,
    priceSilver: 510,
    weight: 4,
    baseValue: 125,
    damageSpectrum: { S: 10, B: 10, P: 80, M: 0 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    specialEffects: ['BEAST_DAMAGE_BONUS_20', 'BEAST_DROP_MEAT_CHANCE'],
    extraStat: '對動物系魔物傷害 +20%，擊倒時機率獲得獸肉',
    description: '配有倒刺血槽的獵矛，對野獸有顯著殺傷力，且利於收割獵物鮮肉。'
  },

  // Support-Oriented Staffs
  {
    id: 'WP11102',
    name: '祝福短杖',
    itemType: 'WEAPON',
    weaponType: 'one_handed_staff',
    tier: 1,
    priceSilver: 390,
    weight: 2,
    baseValue: 78,
    damageSpectrum: { S: 0, B: 10, P: 0, M: 90 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    attributeModifiers: {
      SPR: 2
    },
    specialEffects: ['SUPPORT_EFFECT_BONUS_12'],
    extraStat: '精神 +2, 支援步治療與護盾 +12%',
    description: '經過聖壇祈福的短木杖，握持時能增強施法者的祝福共鳴。'
  },
  {
    id: 'WP11202',
    name: '慈愛手杖',
    itemType: 'WEAPON',
    weaponType: 'one_handed_staff',
    tier: 2,
    priceSilver: 560,
    weight: 3,
    baseValue: 125,
    damageSpectrum: { S: 0, B: 5, P: 0, M: 95 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    attributeModifiers: {
      SPR: 4
    },
    specialEffects: ['SUPPORT_AG_REDUCTION_10', 'CLEANSE_RESTORE_MP'],
    extraStat: '精神 +4, 支援步 AG 消耗 -10%, 驅散時回 MP',
    description: '頂端雕琢雙翼環抱之形的銀質手杖，能溫潤舒緩隊友傷勢並節省施法消耗。'
  },
  {
    id: 'WP11302',
    name: '聖泉法杖',
    itemType: 'WEAPON',
    weaponType: 'one_handed_staff',
    tier: 3,
    priceSilver: 1550,
    weight: 3,
    baseValue: 165,
    damageSpectrum: { S: 0, B: 0, P: 0, M: 100 },
    actionGaugeModifier: 0,
    defaultSlot: '主手',
    occupiesSlots: ['主手'],
    attributeModifiers: {
      SPR: 6,
      INT: 3
    },
    specialEffects: ['SUPPORT_EFFECT_BONUS_20', 'REGEN_MP_PER_TICK'],
    extraStat: '精神 +6, 智力 +3, 支援治療 +20%, 每輪回 MP',
    description: '封裝聖泉晶露的純白短杖，散發源源不絕的滋養生機。'
  },

  // Specialized Armors & Multi-Slot Gear
  {
    id: 'AR04102',
    name: '鎖子甲',
    itemType: 'ARMOR',
    armorType: 'armor',
    tier: 1,
    priceSilver: 650,
    weight: 9,
    baseValue: 85,
    defenseSpectrum: { D: 85, MD: 15 },
    defaultSlot: '上身',
    occupiesSlots: ['上身', '下身'],
    description: '以無數細密鐵環交疊編織的連身鎖甲，兼具軀幹與腿部防護。'
  },
  {
    id: 'AR04202',
    name: '惡徒風衣',
    itemType: 'ARMOR',
    armorType: 'cloak',
    tier: 2,
    priceSilver: 880,
    weight: 4,
    baseValue: 80,
    defenseSpectrum: { D: 70, MD: 30 },
    defaultSlot: '上身',
    occupiesSlots: ['上身'],
    specialEffects: ['THORN_DEBUFF_RISK', 'SELF_DEBUFF_BACKFIRE'],
    extraStat: '受傷時機率給敵人附加負面狀態、低機率給自己附加負面狀態',
    description: '下城區亡命徒常穿的厚質黑風衣，內襯藏有暗毒倒鉤與致盲粉末。受傷時可能反噬敵手，但操作不慎也會波及自身。'
  },
  {
    id: 'AR05201',
    name: '騎士護腿甲',
    itemType: 'ARMOR',
    armorType: 'armor',
    tier: 2,
    priceSilver: 520,
    weight: 5,
    baseValue: 70,
    defenseSpectrum: { D: 90, MD: 10 },
    defaultSlot: '下身',
    occupiesSlots: ['下身'],
    attributeModifiers: {
      VIT: 2
    },
    extraStat: '物防 +63, 體質 +2',
    description: '鍛造厚鋼打製的騎士腿甲，能穩固下盤並提升承重。'
  },
  {
    id: 'AR04301',
    name: '隕石胸甲',
    itemType: 'ARMOR',
    armorType: 'armor',
    tier: 3,
    priceSilver: 1600,
    weight: 10,
    baseValue: 150,
    defenseSpectrum: { D: 90, MD: 20 },
    defaultSlot: '上身',
    occupiesSlots: ['上身'],
    specialEffects: ['FLAT_DAMAGE_REDUCTION_12', 'STUN_RESIST_40'],
    extraStat: '物防 +135, 受傷減免 12, 抗暈眩 +40%',
    description: '採集天外墜落隕石精煉鍛造的重胸甲，質地無比堅硬，能大幅化解衝擊。'
  },
  {
    id: 'AR04203',
    name: '殺手斗篷',
    itemType: 'ARMOR',
    armorType: 'cloak',
    tier: 2,
    priceSilver: 820,
    weight: 2,
    baseValue: 65,
    defenseSpectrum: { D: 60, MD: 40 },
    defaultSlot: '上身',
    occupiesSlots: ['上身'],
    attributeModifiers: {
      AGI: 3
    },
    advancedModifiers: {
      critBonus: 8,
      fleeBonus: 10
    },
    extraStat: '敏捷 +3, 暴擊 +8%, 閃避 +10',
    description: '吸光黑布裁剪的短身斗篷，專為暗殺者近身作戰量身設計。'
  },

  // Headwear: Resistance & Reconnaissance Functions
  {
    id: 'AR01102',
    name: '羽飾髮帶',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 1,
    priceSilver: 280,
    weight: 1,
    baseValue: 30,
    defenseSpectrum: { D: 60, MD: 40 },
    defaultSlot: '頭上',
    occupiesSlots: ['頭上'],
    attributeModifiers: {
      DEX: 2,
      AGI: 1
    },
    specialEffects: ['WIND_RESIST_15'],
    extraStat: '靈巧 +2, 敏捷 +1, 風屬性抗性 +15%',
    description: '以猛禽長羽點綴的輕便額帶，隨風微動，利於感知氣流。'
  },
  {
    id: 'AR01201',
    name: '頭燈',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 2,
    priceSilver: 460,
    weight: 2,
    baseValue: 35,
    defenseSpectrum: { D: 70, MD: 30 },
    defaultSlot: '頭上',
    occupiesSlots: ['頭上'],
    specialEffects: ['REVEAL_BLANK_BONUS_15', 'DARK_RESIST_25'],
    extraStat: '全地形情報揭露率 +15%, 黑暗抗性 +25%',
    description: '以皮帶固定於額前的防風銅製油燈，照亮前方暗處，揭示潛藏威脅。'
  },
  {
    id: 'AR02101',
    name: '護目鏡',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 1,
    priceSilver: 320,
    weight: 1,
    baseValue: 25,
    defenseSpectrum: { D: 60, MD: 40 },
    defaultSlot: '頭中',
    occupiesSlots: ['頭中'],
    specialEffects: ['BLIND_RESIST_50'],
    extraStat: '黑暗與致盲狀態抗性 +50%',
    description: '裝有深色厚琉璃鏡片的皮製護目鏡，隔絕強光與塵土侵擾。'
  },
  {
    id: 'AR02201',
    name: '望遠鏡',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 2,
    priceSilver: 520,
    weight: 2,
    baseValue: 30,
    defenseSpectrum: { D: 50, MD: 50 },
    defaultSlot: '頭中',
    occupiesSlots: ['頭中'],
    advancedModifiers: {
      hitBonus: 10
    },
    specialEffects: ['PREVENT_VISION_OBSCURE'],
    extraStat: '命中率 +10%, 免疫視野遮蔽',
    description: '裝配於單眼的黃銅折疊觀測鏡，可清晰捕捉遠處魔物動向。'
  },
  {
    id: 'AR03101',
    name: '輕薄面紗',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 1,
    priceSilver: 250,
    weight: 1,
    baseValue: 20,
    defenseSpectrum: { D: 40, MD: 60 },
    defaultSlot: '頭下',
    occupiesSlots: ['頭下'],
    specialEffects: ['SAND_SILENCE_RESIST_40'],
    extraStat: '風沙環境與沉默狀態抗性 +40%',
    description: '透氣微薄的細紗面罩，遮掩口鼻阻擋沙塵並防護咒言被封。'
  },
  {
    id: 'AR03201',
    name: '過濾口罩',
    itemType: 'ARMOR',
    armorType: 'helmet',
    tier: 2,
    priceSilver: 480,
    weight: 1,
    baseValue: 35,
    defenseSpectrum: { D: 50, MD: 50 },
    defaultSlot: '頭下',
    occupiesSlots: ['頭下'],
    specialEffects: ['POISON_RESIST_50', 'POISON_DURATION_HALVED'],
    extraStat: '中毒與瘴氣抗性 +50%, 中毒持續時間減半',
    description: '填充活性木炭碎末與草藥纖維的厚布口罩，過濾致命毒霧。'
  },

  // Accessories: Species Bane & Advanced Attributes
  {
    id: 'AR10201',
    name: '紅寶石耳環',
    itemType: 'ACCESSORY',
    tier: 2,
    priceSilver: 500,
    weight: 1,
    baseValue: 5,
    defenseSpectrum: { D: 30, MD: 70 },
    defaultSlot: '耳環',
    occupiesSlots: ['耳環'],
    advancedModifiers: {
      critBonus: 8
    },
    extraStat: '暴擊率 +8%',
    description: '鑲嵌鮮紅寶石的耳墜，映照出好戰的血性。'
  },
  {
    id: 'AR10202',
    name: '藍寶石耳環',
    itemType: 'ACCESSORY',
    tier: 2,
    priceSilver: 500,
    weight: 1,
    baseValue: 5,
    defenseSpectrum: { D: 20, MD: 80 },
    defaultSlot: '耳環',
    occupiesSlots: ['耳環'],
    advancedModifiers: {
      maxSpBonus: 40
    },
    extraStat: 'MP 上限 +40',
    description: '澄澈如深海的藍寶石耳釘，擴充法力共鳴容積。'
  },
  {
    id: 'AR11102',
    name: '獸牙項鍊',
    itemType: 'ACCESSORY',
    tier: 1,
    priceSilver: 350,
    weight: 1,
    baseValue: 5,
    defenseSpectrum: { D: 50, MD: 50 },
    defaultSlot: '項鍊',
    occupiesSlots: ['項鍊'],
    specialEffects: ['BEAST_DAMAGE_BONUS_15'],
    extraStat: '對動物系魔物傷害 +15%',
    description: '串起凶猛野獸犬齒的骨鏈，散發震懾群獸的野性威壓。'
  },
  {
    id: 'AR11201',
    name: '銀十字項鍊',
    itemType: 'ACCESSORY',
    tier: 2,
    priceSilver: 600,
    weight: 1,
    baseValue: 10,
    defenseSpectrum: { D: 20, MD: 80 },
    defaultSlot: '項鍊',
    occupiesSlots: ['項鍊'],
    specialEffects: ['UNDEAD_DAMAGE_BONUS_20'],
    extraStat: '對不死與幽魂系傷害 +20%',
    description: '聖所神官祝聖過的純銀十字掛飾，對陰暗死靈具備淨化痛擊效果。'
  },
  {
    id: 'AR12101',
    name: '碎甲指環',
    itemType: 'ACCESSORY',
    tier: 1,
    priceSilver: 380,
    weight: 1,
    baseValue: 5,
    defenseSpectrum: { D: 60, MD: 40 },
    defaultSlot: '飾品L',
    occupiesSlots: ['飾品L'],
    specialEffects: ['INSECT_DAMAGE_BONUS_15'],
    extraStat: '對昆蟲與甲殼系傷害 +15%',
    description: '戒面鑄有破甲角錐的青銅戒指，專門尋隙碎裂厚重蟲甲。'
  },
  {
    id: 'AR12201',
    name: '鷹眼指環',
    itemType: 'ACCESSORY',
    tier: 2,
    priceSilver: 550,
    weight: 1,
    baseValue: 5,
    defenseSpectrum: { D: 50, MD: 50 },
    defaultSlot: '飾品L',
    occupiesSlots: ['飾品L'],
    advancedModifiers: {
      hitBonus: 12
    },
    extraStat: '命中率 +12%',
    description: '雕刻隼鷹銳瞳的秘銀戒指，助佩戴者鎖定飄忽敵影。'
  },
  {
    id: 'AR13101',
    name: '藥草師腰包',
    itemType: 'ACCESSORY',
    tier: 1,
    priceSilver: 450,
    weight: 1,
    baseValue: 10,
    defenseSpectrum: { D: 70, MD: 30 },
    defaultSlot: '飾品R',
    occupiesSlots: ['飾品R'],
    specialEffects: ['EXPAND_POUCH_SLOT_1', 'HERB_RESTORATION_BONUS_15'],
    extraStat: '隨身道具欄 +1, 藥劑恢復量 +15%',
    description: '分格收納乾草葉與玻璃藥瓶的牛皮小腰包，取用便捷。'
  },
  {
    id: 'AR13201',
    name: '疾風手鐲',
    itemType: 'ACCESSORY',
    tier: 2,
    priceSilver: 580,
    weight: 1,
    baseValue: 5,
    defenseSpectrum: { D: 40, MD: 60 },
    defaultSlot: '飾品R',
    occupiesSlots: ['飾品R'],
    advancedModifiers: {
      fleeBonus: 10
    },
    extraStat: '閃避率 +10',
    description: '空心金屬鍛造的輕盈手鐲，揮臂時氣流回旋助攻。'
  },

  // -------------------------------------------------------------
  // Canonical Equipment Fillers: Innerwear, Footwear, Pants, Off-Hands
  // -------------------------------------------------------------

  // Innerwear (AR06)
  {
    id: 'AR06001',
    name: '亞麻襯衣',
    itemType: 'ARMOR',
    armorType: 'underwear',
    tier: 0,
    priceSilver: 80,
    weight: 1,
    baseValue: 15,
    defenseSpectrum: { D: 70, MD: 30 },
    defaultSlot: '內著',
    occupiesSlots: ['內著'],
    description: '吸汗貼身的麻布襯衣，減少甲冑摩擦。'
  },
  {
    id: 'AR06101',
    name: '厚皮背心',
    itemType: 'ARMOR',
    armorType: 'underwear',
    tier: 1,
    priceSilver: 240,
    weight: 2,
    baseValue: 35,
    defenseSpectrum: { D: 75, MD: 25 },
    defaultSlot: '內著',
    occupiesSlots: ['內著'],
    description: '穿在護胸內的鞣製硬皮，提供基礎緩衝。'
  },
  {
    id: 'AR06201',
    name: '鎖子襯衣',
    itemType: 'ARMOR',
    armorType: 'underwear',
    tier: 2,
    priceSilver: 620,
    weight: 4,
    baseValue: 60,
    defenseSpectrum: { D: 85, MD: 15 },
    defaultSlot: '內著',
    occupiesSlots: ['內著'],
    description: '細鐵環編織的貼身鎖甲，防止縫隙穿刺。'
  },
  {
    id: 'AR06301',
    name: '秘銀襯衣',
    itemType: 'ARMOR',
    armorType: 'underwear',
    tier: 3,
    priceSilver: 1450,
    weight: 2,
    baseValue: 90,
    defenseSpectrum: { D: 50, MD: 50 },
    defaultSlot: '內著',
    occupiesSlots: ['內著'],
    attributeModifiers: {
      SPR: 4,
      INT: 4
    },
    description: '秘銀細絲紡織的極輕內著，抗衝擊兼顧以太導流。'
  },

  // Footwear (AR07)
  {
    id: 'AR07001',
    name: '草鞋',
    itemType: 'ARMOR',
    armorType: 'boots',
    tier: 0,
    priceSilver: 60,
    weight: 1,
    baseValue: 15,
    defenseSpectrum: { D: 80, MD: 20 },
    defaultSlot: '足部',
    occupiesSlots: ['足部'],
    description: '編織麻草便鞋，僅防石子扎腳。'
  },
  {
    id: 'AR07101',
    name: '獵戶皮鞋',
    itemType: 'ARMOR',
    armorType: 'boots',
    tier: 1,
    priceSilver: 260,
    weight: 2,
    baseValue: 35,
    defenseSpectrum: { D: 70, MD: 30 },
    defaultSlot: '足部',
    occupiesSlots: ['足部'],
    advancedModifiers: {
      fleeBonus: 5
    },
    description: '軟熟牛皮短靴，踩地無聲。'
  },
  {
    id: 'AR07201',
    name: '鋼頭長靴',
    itemType: 'ARMOR',
    armorType: 'boots',
    tier: 2,
    priceSilver: 680,
    weight: 5,
    baseValue: 65,
    defenseSpectrum: { D: 85, MD: 15 },
    defaultSlot: '足部',
    occupiesSlots: ['足部'],
    attributeModifiers: {
      VIT: 3
    },
    description: '小腿護板加固的軍用皮靴，防砸耐穿。'
  },
  {
    id: 'AR07301',
    name: '巡林皮靴',
    itemType: 'ARMOR',
    armorType: 'boots',
    tier: 3,
    priceSilver: 1500,
    weight: 3,
    baseValue: 95,
    defenseSpectrum: { D: 60, MD: 40 },
    defaultSlot: '足部',
    occupiesSlots: ['足部'],
    advancedModifiers: {
      fleeBonus: 12
    },
    description: '巡林隊長官制長靴，山地泥沼不受減速。'
  },

  // Pants (AR05)
  {
    id: 'AR05001',
    name: '粗布褲',
    itemType: 'ARMOR',
    armorType: 'pants',
    tier: 0,
    priceSilver: 90,
    weight: 1,
    baseValue: 20,
    defenseSpectrum: { D: 75, MD: 25 },
    defaultSlot: '下身',
    occupiesSlots: ['下身'],
    description: '下城區勞工的耐磨粗棉長褲。'
  },
  {
    id: 'AR05101',
    name: '硬皮長褲',
    itemType: 'ARMOR',
    armorType: 'pants',
    tier: 1,
    priceSilver: 320,
    weight: 3,
    baseValue: 45,
    defenseSpectrum: { D: 75, MD: 25 },
    defaultSlot: '下身',
    occupiesSlots: ['下身'],
    description: '膝部縫製護皮的獵戶便褲。'
  },
  {
    id: 'AR05301',
    name: '鋼片戰裙',
    itemType: 'ARMOR',
    armorType: 'pants',
    tier: 3,
    priceSilver: 1650,
    weight: 8,
    baseValue: 110,
    defenseSpectrum: { D: 90, MD: 10 },
    defaultSlot: '下身',
    occupiesSlots: ['下身'],
    attributeModifiers: {
      VIT: 5
    },
    description: '腰部覆蓋層疊鋼片的重裝戰裙，阻隔劈砍。'
  },

  // Off-Hand Ammo & Aux (AR09)
  {
    id: 'AR09001',
    name: '木箭',
    itemType: 'ARMOR',
    armorType: 'ammo',
    tier: 0,
    priceSilver: 20,
    weight: 1,
    baseValue: 8,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    defenseSpectrum: { D: 0, MD: 0 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    description: '獵戶自削的短箭。'
  },
  {
    id: 'AR09201',
    name: '破甲箭',
    itemType: 'ARMOR',
    armorType: 'ammo',
    tier: 2,
    priceSilver: 120,
    weight: 1,
    baseValue: 25,
    damageSpectrum: { S: 0, B: 0, P: 100, M: 0 },
    defenseSpectrum: { D: 0, MD: 0 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    specialEffects: ['ARMOR_PIERCE_15'],
    description: '三棱破甲鋼箭頭。'
  },
  {
    id: 'AR09202',
    name: '淬毒箭',
    itemType: 'ARMOR',
    armorType: 'ammo',
    tier: 2,
    priceSilver: 140,
    weight: 1,
    baseValue: 22,
    damageSpectrum: { S: 0, B: 0, P: 80, M: 20 },
    defenseSpectrum: { D: 0, MD: 0 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    specialEffects: ['APPLY_POISON_ON_HIT'],
    description: '塗抹黑蠍毒的倒刺箭。'
  },
  {
    id: 'AR09301',
    name: '月光箭',
    itemType: 'ARMOR',
    armorType: 'ammo',
    tier: 3,
    priceSilver: 350,
    weight: 1,
    baseValue: 38,
    damageSpectrum: { S: 0, B: 0, P: 70, M: 30 },
    defenseSpectrum: { D: 0, MD: 0 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    specialEffects: ['IGNORE_DEFENSE_20'],
    description: '浸染月光以太的精靈長箭。'
  },
  {
    id: 'AR09102',
    name: '火把',
    itemType: 'ARMOR',
    armorType: 'shield',
    tier: 1,
    priceSilver: 50,
    weight: 2,
    baseValue: 20,
    damageSpectrum: { S: 0, B: 60, P: 0, M: 40 },
    defenseSpectrum: { D: 50, MD: 50 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    description: '沾有油脂的木棒，提供照明與火傷反擊。'
  },
  {
    id: 'AR09203',
    name: '銀鈴',
    itemType: 'ARMOR',
    armorType: 'shield',
    tier: 2,
    priceSilver: 550,
    weight: 1,
    baseValue: 30,
    damageSpectrum: { S: 0, B: 0, P: 0, M: 100 },
    defenseSpectrum: { D: 20, MD: 80 },
    defaultSlot: '副手',
    occupiesSlots: ['副手'],
    specialEffects: ['SUPPORT_EFFECT_BONUS_10'],
    description: '侍祭祈禱用的手搖銀鈴，提升支援治療共鳴。'
  },

  // -------------------------------------------------------------
  // Canonical Consumables Fillers: Cleanses, Tiered Potions, Field Tools
  // -------------------------------------------------------------
  {
    id: 'CS10001',
    name: '草藥膏',
    itemType: 'CONSUMABLE',
    tier: 0,
    priceSilver: 15,
    weight: 1,
    description: '搗爛敷於傷口的綠色草泥，微量止血。'
  },
  {
    id: 'CS11008',
    name: '止血繃帶',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 40,
    weight: 1,
    description: '蒸煮浸蠟的乾繃帶，解除流血狀態。'
  },
  {
    id: 'CS11009',
    name: '薄荷醒腦液',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 50,
    weight: 1,
    description: '辛辣薄荷精油，解除麻痺狀態。'
  },
  {
    id: 'CS11010',
    name: '明目水',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 45,
    weight: 1,
    description: '清涼洗劑，解除黑暗狀態。'
  },
  {
    id: 'CS11011',
    name: '燙傷膏',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 50,
    weight: 1,
    description: '厚質水草膏，解除灼燒狀態。'
  },
  {
    id: 'CS12001',
    name: '濃縮生命藥劑',
    itemType: 'CONSUMABLE',
    tier: 2,
    priceSilver: 180,
    weight: 1,
    description: '深紅提煉藥劑，瞬間大量回血。'
  },
  {
    id: 'CS12002',
    name: '濃縮魔力藥劑',
    itemType: 'CONSUMABLE',
    tier: 2,
    priceSilver: 220,
    weight: 1,
    description: '高純度以太精華，瞬間大量回藍。'
  },
  {
    id: 'CS91002',
    name: '火折子',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 30,
    weight: 1,
    description: '油紙竹筒引火物，隨身槽位專用。'
  },
  {
    id: 'CS91003',
    name: '麻繩',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 40,
    weight: 2,
    description: '十丈長野麻繩，隨身槽位專用。'
  },
  {
    id: 'CS91004',
    name: '風乾肉條',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 35,
    weight: 1,
    description: '香料醃漬的乾硬肉塊，隨身槽位專用。'
  },
  {
    id: 'CS31001',
    name: '捕獸夾',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 80,
    weight: 3,
    description: '生鐵彈簧鋸齒夾，作業步佈置附加遲緩。'
  },
  {
    id: 'CS31002',
    name: '火油瓶',
    itemType: 'CONSUMABLE',
    tier: 1,
    priceSilver: 100,
    weight: 2,
    description: '封裝黏油的陶瓶，投擲後附加易燃火傷。'
  },
  {
    id: 'CS99001',
    name: '海寧根之淚',
    itemType: 'CONSUMABLE',
    tier: 9,
    priceSilver: 0,
    sellPrice: 0,
    weight: 0,
    description: '用於轉生儀式的珍貴課金結晶。',
    auctionable: false,
    mailable: false,
    sellableToShop: false,
    droppable: false,
    storable: true,
    boundOnAcquire: true,
    acquisition: 'official_store_only'
  }
];

// =============================================================
// RDBMS 3NF Normalized Relational Tables Projection for Items
// =============================================================

export interface ItemRecord {
  itemId: string;
  canonicalId: string;
  name: string;
  itemType: 'WEAPON' | 'ARMOR' | 'ACCESSORY' | 'CONSUMABLE' | 'MATERIAL' | 'QUEST' | 'SHIELD' | string;
  weaponType: WeaponType | null;
  armorType: string | null;
  tier: number;
  priceSilver: number;
  weight: number;
  defaultSlot: BodySlotKey | null;
  baseValue: number;
  damageSpectrumS: number;
  damageSpectrumB: number;
  damageSpectrumP: number;
  damageSpectrumM: number;
  defenseSpectrumD: number;
  defenseSpectrumMD: number;
  actionGaugeModifier: number;
  openedFlag: string | null;
  mailId: string | null;
  description: string;
}

export interface ItemOccupiedSlotRecord {
  id: string;
  itemId: string;
  slotKey: BodySlotKey;
}

export interface ItemAttributeModifierRecord {
  id: string;
  itemId: string;
  attributeKey: 'STR' | 'DEX' | 'AGI' | 'INT' | 'VIT' | 'SPR' | 'LUK';
  modifierValue: number;
}

export interface ItemSpecialEffectRecord {
  id: string;
  itemId: string;
  effectCode: string;
}

export const SEEDED_ITEM_RECORDS: ItemRecord[] = SEEDED_ITEMS.map((item, idx) => ({
  itemId: item.id,
  canonicalId: item.id,
  name: item.name,
  itemType: item.itemType,
  weaponType: item.weaponType ?? null,
  armorType: item.armorType ?? null,
  tier: item.tier,
  priceSilver: item.priceSilver,
  weight: item.weight,
  defaultSlot: item.defaultSlot ?? null,
  baseValue: item.baseValue ?? 0,
  damageSpectrumS: item.damageSpectrum?.S ?? 0,
  damageSpectrumB: item.damageSpectrum?.B ?? 0,
  damageSpectrumP: item.damageSpectrum?.P ?? 0,
  damageSpectrumM: item.damageSpectrum?.M ?? 0,
  defenseSpectrumD: item.defenseSpectrum?.D ?? 0,
  defenseSpectrumMD: item.defenseSpectrum?.MD ?? 0,
  actionGaugeModifier: item.actionGaugeModifier ?? 0,
  openedFlag: item.openedFlag ?? null,
  mailId: item.mailId ?? null,
  description: item.description,
}));

export const SEEDED_ITEM_OCCUPIED_SLOTS: ItemOccupiedSlotRecord[] = SEEDED_ITEMS.flatMap((item) =>
  (item.occupiesSlots ?? []).map((slotKey, idx) => ({
    id: `IOS_${item.id}_${idx + 1}`,
    itemId: item.id,
    slotKey,
  }))
);

export const SEEDED_ITEM_ATTRIBUTE_MODIFIERS: ItemAttributeModifierRecord[] = SEEDED_ITEMS.flatMap((item) =>
  Object.entries(item.attributeModifiers ?? {}).map(([attrKey, val], idx) => ({
    id: `IAM_${item.id}_${idx + 1}`,
    itemId: item.id,
    attributeKey: attrKey as 'STR' | 'DEX' | 'AGI' | 'INT' | 'VIT' | 'SPR' | 'LUK',
    modifierValue: val ?? 0,
  }))
);

export const SEEDED_ITEM_SPECIAL_EFFECTS: ItemSpecialEffectRecord[] = SEEDED_ITEMS.flatMap((item) =>
  (item.specialEffects ?? []).map((effectCode, idx) => ({
    id: `ISE_${item.id}_${idx + 1}`,
    itemId: item.id,
    effectCode,
  }))
);

export function findMasterItem(id: string): MasterItem | undefined {
  return SEEDED_ITEMS.find(i => i.id === id || i.canonicalId === id);
}


