import type { FacilityPrototype } from '../types';
import { FACILITY_TYPE } from '../constants';

export const FACILITY_PROTOTYPES: FacilityPrototype[] = [
  {
    typeId: FACILITY_TYPE.INFIRMARY,
    stringKey: 'infirmary',
    name: '醫護所',
    defaultDescription: '收治傷員、調製草藥與提供甦醒照護的醫療設施。',
    defaultAllowedActions: ['rest']
  },
  {
    typeId: FACILITY_TYPE.TAVERN,
    stringKey: 'tavern',
    name: '公會酒館',
    defaultDescription: '接取懸賞委託、組織隊伍委託並打聽最新情報。',
    defaultAllowedActions: ['recruit', 'trade']
  },
  {
    typeId: FACILITY_TYPE.BLACKSMITH,
    stringKey: 'blacksmith',
    name: '鍛造鋪',
    defaultDescription: '提供武器防具保養、修繕與素材精煉。',
    defaultAllowedActions: ['craft']
  },
  {
    typeId: FACILITY_TYPE.TRAINING_GROUND,
    stringKey: 'training_ground',
    name: '訓練場',
    defaultDescription: '進行戰術研習、技能傳授與陣型實戰演練。',
    defaultAllowedActions: ['train']
  },
  {
    typeId: FACILITY_TYPE.ITEM_SHOP,
    stringKey: 'alchemy',
    name: '道具店',
    defaultDescription: '販售消耗性藥水、探索道具與特殊鍊金素材。',
    defaultAllowedActions: ['trade']
  },
  {
    typeId: FACILITY_TYPE.EQUIP_SHOP,
    stringKey: 'weapon_armor_shop',
    name: '裝備店',
    defaultDescription: '夫妻經營的冒險者專用裝備店，販售各階防具與武器。',
    defaultAllowedActions: ['trade']
  },
  {
    typeId: FACILITY_TYPE.ESTATE,
    stringKey: 'estate',
    name: '領地宅邸',
    defaultDescription: '貴族世家宅邸，進行領地政務與特殊委託洽談。',
    defaultAllowedActions: ['recruit']
  },
  {
    typeId: FACILITY_TYPE.ASSEMBLY_GATE,
    stringKey: 'assembly_gate',
    name: '城門委託整隊處',
    defaultDescription: '冒險者隊伍集結委託與返程清點之門戶。',
    defaultAllowedActions: ['rest']
  },
  {
    typeId: FACILITY_TYPE.OASIS_WATER_HUB,
    stringKey: 'oasis_water_hub',
    name: '綠洲水源集會所',
    defaultDescription: '喀喀里希湖畔核心議事、取水休憩與漁獲整理處。',
    defaultAllowedActions: ['rest', 'trade']
  },
  {
    typeId: FACILITY_TYPE.CARAVAN_MARKET,
    stringKey: 'caravan_market',
    name: '沙行商隊市集',
    defaultDescription: '沙漠駱駝商隊集結處，販售耐熱披風、沙漠香料與礦石。',
    defaultAllowedActions: ['trade']
  },
  {
    typeId: FACILITY_TYPE.FORTRESS_OUTPOST,
    stringKey: 'fortress_outpost',
    name: '古木城寨哨所',
    defaultDescription: '巨木頂層哨塔，巡林游俠警備與密林防禦前哨。',
    defaultAllowedActions: ['recruit', 'train']
  },
  {
    typeId: FACILITY_TYPE.WOOD_FORGE,
    stringKey: 'wood_forge',
    name: '巨木鍛造所',
    defaultDescription: '融合精靈木工與古代金屬鍛打的密林工房。',
    defaultAllowedActions: ['craft']
  },
  {
    typeId: FACILITY_TYPE.SEWER_BLACK_MARKET,
    stringKey: 'sewer_black_market',
    name: '暗渠黑市據點',
    defaultDescription: '皮皮幫掌控的地下黑水台子，進行情報買賣與贓物黑市交易。',
    defaultAllowedActions: ['trade', 'train']
  }
];
