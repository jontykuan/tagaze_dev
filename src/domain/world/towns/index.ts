import type { TownMasterSheet } from '../types';
import { TOWN_ID, FACILITY_TYPE, QUEST_ACT_ID } from '../constants';

export const AnkalaCityTown: TownMasterSheet = {
  id: TOWN_ID.ANKALA_CITY,
  stringKey: 'ankala_city',
  name: '聖都安迦羅',
  description: '矗立於大陸中央的堅固要塞聖都，抵禦魔物浪潮的核心防線。',
  districts: [
    { key: 'upper', name: '上城區', description: '貴族宅邸、騎士團總部與聖堂所在的高地衛城。' },
    { key: 'lower', name: '下城區', description: '熱鬧的工匠鍛造鋪、道具店、裝備店與冒險者公會酒館。' },
    { key: 'outskirts', name: '城外', description: '前哨醫護所與出征平原的外環緩衝地帶。' }
  ],
  facilities: [
    // 1. 城外 (Outskirts)
    {
      instanceId: 'ankala_infirmary',
      townId: TOWN_ID.ANKALA_CITY,
      districtId: 'outskirts',
      facilityTypeId: FACILITY_TYPE.INFIRMARY,
      customName: '前哨醫護所',
      customDescription: '城外救治與甦醒起點，希魯魯與傷員照護所在。'
    },
    // 2. 下城區 (Lower District)
    {
      instanceId: 'ankala_tavern',
      townId: TOWN_ID.ANKALA_CITY,
      districtId: 'lower',
      facilityTypeId: FACILITY_TYPE.TAVERN,
      customName: '公會酒館',
      customDescription: '接取懸賞委託、組織隊伍出征並打聽最新情報。'
    },
    {
      instanceId: 'ankala_blacksmith',
      townId: TOWN_ID.ANKALA_CITY,
      districtId: 'lower',
      facilityTypeId: FACILITY_TYPE.BLACKSMITH,
      customName: '鍛造鋪',
      customDescription: '佛卡經營的裝備鍛造、修繕與精煉場所。'
    },
    {
      instanceId: 'ankala_training_ground',
      townId: TOWN_ID.ANKALA_CITY,
      districtId: 'lower',
      facilityTypeId: FACILITY_TYPE.TRAINING_GROUND,
      customName: '訓練場',
      customDescription: '樂美主管之軍陣戰術指導、新人戰術講習與實戰訓練所。'
    },
    {
      instanceId: 'ankala_alchemy',
      townId: TOWN_ID.ANKALA_CITY,
      districtId: 'lower',
      facilityTypeId: FACILITY_TYPE.ITEM_SHOP,
      customName: '道具店',
      customDescription: '泰納經營的調和藥水、消耗道具與素材店。'
    },
    {
      instanceId: 'ankala_weapon_armor_shop',
      townId: TOWN_ID.ANKALA_CITY,
      districtId: 'lower',
      facilityTypeId: FACILITY_TYPE.EQUIP_SHOP,
      customName: '裝備店',
      customDescription: '加加萊與佐咪夫妻經營的冒險者專用裝備店，販售防具與武器。'
    },
    {
      instanceId: 'ankala_sewer_black_market',
      townId: TOWN_ID.ANKALA_CITY,
      districtId: 'lower',
      facilityTypeId: FACILITY_TYPE.SEWER_BLACK_MARKET,
      customName: '暗渠黑市據點',
      customDescription: '皮皮幫掌控的地下黑水台子，進行情報買賣與贓物黑市交易。'
    }
  ]
};



export const SiosOasisTown: TownMasterSheet = {
  id: TOWN_ID.SIOS_OASIS,
  stringKey: 'sios_oasis',
  name: '希歐司綠洲',
  description: '位於安迦羅沙漠腹地喀喀里希湖畔的繁榮綠洲聚落，化獸人與沼人共生之地。',
  districts: [
    { key: 'oasis_center', name: '綠洲中心', description: '喀喀里希湖畔與水源集會所。' },
    { key: 'oasis_market', name: '商隊市集', description: '駱駝商隊、沙行商行與風沙酒肆。' }
  ],
  facilities: [
    {
      instanceId: 'sios_water_hub',
      townId: TOWN_ID.SIOS_OASIS,
      districtId: 'oasis_center',
      facilityTypeId: FACILITY_TYPE.OASIS_WATER_HUB,
      customName: '綠洲水源集會所',
      customDescription: '湖畔公共議事與取水休憩處，米拉常駐於此。'
    },
    {
      instanceId: 'sios_caravan_market',
      townId: TOWN_ID.SIOS_OASIS,
      districtId: 'oasis_market',
      facilityTypeId: FACILITY_TYPE.CARAVAN_MARKET,
      customName: '沙行商隊市集',
      customDescription: '哈奇率領的駱駝商隊交易所，販售耐熱裝備與香料。'
    },
    {
      instanceId: 'sios_infirmary',
      townId: TOWN_ID.SIOS_OASIS,
      districtId: 'oasis_center',
      facilityTypeId: FACILITY_TYPE.INFIRMARY,
      customName: '風沙醫護帳',
      customDescription: '提供中暑救治、風沙防護與沙漠草藥調配。'
    },
    {
      instanceId: 'sios_tavern',
      townId: TOWN_ID.SIOS_OASIS,
      districtId: 'oasis_market',
      facilityTypeId: FACILITY_TYPE.TAVERN,
      customName: '魔物烤肉酒肆',
      customDescription: '化獸人熱門聚會處，提供沙漠情報與沙行委託。'
    }
  ]
};

export const QiluyaFortressTown: TownMasterSheet = {
  id: TOWN_ID.QILUYA_FORTRESS,
  stringKey: 'qiluya_fortress',
  name: '森之城寨祈魯雅',
  description: '大密林核心巨木群上構築的古老城寨，半精靈與高原人巡林隊的前線要塞。',
  districts: [
    { key: 'fortress_top', name: '城寨上層', description: '巨木頂層哨塔與游俠警備司令部。' },
    { key: 'fortress_lower', name: '林蔭下層', description: '精靈木工鍛造所與草藥鍊金工房。' }
  ],
  facilities: [
    {
      instanceId: 'qiluya_outpost',
      townId: TOWN_ID.QILUYA_FORTRESS,
      districtId: 'fortress_top',
      facilityTypeId: FACILITY_TYPE.FORTRESS_OUTPOST,
      customName: '古木城寨哨所',
      customDescription: '瑟琳與庫爾特駐防之林海防禦前哨。'
    },
    {
      instanceId: 'qiluya_wood_forge',
      townId: TOWN_ID.QILUYA_FORTRESS,
      districtId: 'fortress_lower',
      facilityTypeId: FACILITY_TYPE.WOOD_FORGE,
      customName: '巨木鍛造所',
      customDescription: '結合古代精靈木工與金屬精煉的輕量裝備工坊。'
    },
    {
      instanceId: 'qiluya_alchemy',
      townId: TOWN_ID.QILUYA_FORTRESS,
      districtId: 'fortress_lower',
      facilityTypeId: FACILITY_TYPE.ITEM_SHOP,
      customName: '密林草藥鍊金房',
      customDescription: '專售高純度解毒劑與密林隱身粉。'
    },
    {
      instanceId: 'qiluya_training_ground',
      townId: TOWN_ID.QILUYA_FORTRESS,
      districtId: 'fortress_top',
      facilityTypeId: FACILITY_TYPE.TRAINING_GROUND,
      customName: '密林獵手訓練所',
      customDescription: '傳授精準狙擊與藤蔓設伏戰術。'
    }
  ]
};

export const ALL_TOWNS: TownMasterSheet[] = [
  AnkalaCityTown,
  SiosOasisTown,
  QiluyaFortressTown
];
