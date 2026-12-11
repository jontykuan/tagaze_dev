/**
 * Regions and Towns Master Seed Data
 */
export interface TownDistrictDefinition {
  id: string;
  name: string;
  description: string;
}

export interface MasterRegion {
  id: string;
  name: string;
  rank: string;
  status: string;
  weather: string;
  adventurers: number;
  description: string;
  districts?: TownDistrictDefinition[];
}

export const SEEDED_REGIONS: MasterRegion[] = [
  {
    id: 'TW01001',
    name: '聖都安迦羅',
    rank: 'E~S',
    status: '安定',
    weather: '微風',
    adventurers: 216,
    description: '安迦羅王國的宏偉首都，也是在對抗魔物侵襲浪潮中屹立不搖的巨大要塞。',
    districts: [
      { id: 'upper', name: '上城區', description: '聖所、貴族宅邸' },
      { id: 'lower', name: '下城區', description: '酒館、宿屋、裝備、道具、公會' },
      { id: 'outskirts', name: '城外', description: '南門哨口、奇異遺跡' }
    ]
  },
  {
    id: 'TW01002',
    name: '聖都安迦羅 - 下城區',
    rank: 'D~C',
    status: '喧鬧',
    weather: '陰天',
    adventurers: 142,
    description: '商販雲集、魚龍混雜的石板下城區，連接貴族宅邸與地下黑市。',
    districts: [
      { id: 'lower', name: '下城區', description: '酒館、宿屋、裝備、道具、公會' }
    ]
  },
  {
    id: 'TW01005',
    name: '聖都安迦羅 - 地下黑市',
    rank: 'Special',
    status: '隱密',
    weather: '潮濕',
    adventurers: 6,
    description: '隱藏在下城區排水管底部的秘密組織集會所。',
    districts: [
      { id: 'outskirts', name: '暗渠黑市', description: '皮皮幫地下聚集所' }
    ]
  },
  {
    id: 'TW01003',
    name: '希歐司綠洲',
    rank: 'E~B',
    status: '熱情',
    weather: '烈日',
    adventurers: 58,
    description: '安迦羅沙漠腹地喀喀里希湖畔的繁華綠洲，化獸人與沼人共生之商貿樞紐。',
    districts: [
      { id: 'bazaar', name: '綠洲市集', description: '駱駝商隊與香料地攤聚集地' },
      { id: 'lakeside', name: '湖畔聚落', description: '沼人水上高腳木屋群' }
    ]
  },
  {
    id: 'TW01004',
    name: '森之城寨祈魯雅',
    rank: 'E~A',
    status: '警戒',
    weather: '林霧',
    adventurers: 45,
    description: '大密林核心巨木群上構築的古老城寨，半精靈與高原人巡林隊前哨要塞。',
    districts: [
      { id: 'canopy', name: '樹冠哨塔', description: '巡林隊制高防線' },
      { id: 'root_hall', name: '巨根大殿', description: '長老集會所' }
    ]
  }
];

