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
    rank: 'F~C（隨劇情逐步解鎖高階）',
    status: '安定',
    weather: '微風',
    adventurers: 216,
    description: '安迦羅王國（Ank\'alos）的宏偉首都，官方自居對抗魔物侵襲的最後壁壘。',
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
    rank: 'E~C（水危機與商路據點）',
    status: '緊繃',
    weather: '烈日',
    adventurers: 58,
    description: '提美亞拉沙漠腹地喀喀里希湖畔的綠洲聚落，因水位持續異常而陷入水危機，由化獸人、沼人與哈奇商行交錯駐守。',
    districts: [
      { id: 'bazaar', name: '綠洲市集', description: '駱駝商隊、哈奇商行帳房與香料地攤' },
      { id: 'lakeside', name: '湖畔聚落', description: '沼人水上高腳木屋群與取水點' }
    ]
  },
  {
    id: 'TW01004',
    name: '森之城寨祈魯雅',
    rank: 'E~C（外圍開放、核心半封閉）',
    status: '警戒',
    weather: '林霧',
    adventurers: 45,
    description: '大密林巨木群構築的古老城寨：外圍由半精靈與高原人巡林隊駐守，核心區域仍由精靈長老瑟琳維持半封閉態度。',
    districts: [
      { id: 'canopy', name: '外圍樹冠哨塔', description: '半精靈與高原人巡林隊制高防線' },
      { id: 'root_hall', name: '核心巨根大殿', description: '精靈長老集會所（對外半封閉）' }
    ]
  },
  {
    id: 'TW01006',
    name: '地底暗河水道',
    rank: 'B~A（後續章節解鎖）',
    status: '未開放',
    weather: '陰冷',
    adventurers: 0,
    description: '貫穿聖都地底並連通沙漠綠洲的天然地下暗河（尚未堵死），隱藏綠洲改道真相與 B/A 級高階魔物威脅。',
    districts: [
      { id: 'sluice', name: '暗河分流閘口', description: '疑似人為改道截流之遺跡閘門' }
    ]
  },
  {
    id: 'TW01007',
    name: '沙漠地下宮殿遺跡',
    rank: 'B~A（後續章節解鎖）',
    status: '未開放',
    weather: '乾燥',
    adventurers: 0,
    description: '埋藏於提美亞拉沙漠遺跡入口下方的矮人古宮殿，矮人全族已滅絕，僅餘自動人偶守護古代鍛造工藝與至高爐遺跡。',
    districts: [
      { id: 'outer_vault', name: '宮殿外圍石廊', description: '自動人偶巡邏區與出土古鍛造遺物' }
    ]
  },
  {
    id: 'TW01008',
    name: '北境城鎮',
    rank: 'A~S（後續章節解鎖）',
    status: '未開放',
    weather: '寒風',
    adventurers: 0,
    description: '接壤北境裂縫的邊境城鎮（原舊稱北方要塞），高階層操作據點（高階魔法學堂、契約之法典籍、遺跡鑑定）。',
    districts: [
      { id: 'border_gate', name: '北境哨卡', description: '通往北境裂縫的高階據點與魔法學堂' }
    ]
  },
  {
    id: 'TW01009',
    name: '沼人聚落',
    rank: 'B~A（後續章節解鎖）',
    status: '未開放',
    weather: '潮濕',
    adventurers: 0,
    description: '暗河祖地與水淬鍛造傳承聚落（半封閉社群，需議會同意進入），由沼人大姊頭‧薩洛瑪主持，提供暗河通行、水淬祕法與汙染治療。',
    districts: [
      { id: 'council_dock', name: '暗河議會碼頭', description: '薩洛瑪議會廳、修船匠與聚落醫坊' }
    ]
  },
  {
    id: 'TW01010',
    name: '獸化人聚落',
    rank: 'C~B（後續章節解鎖）',
    status: '未開放',
    weather: '荒原風',
    adventurers: 0,
    description: '魔物同源與降靈術傳承聚落，由薩滿‧烏娜坐鎮，為全大陸唯一開放降靈術傳承的高階層據點。',
    districts: [
      { id: 'shaman_hearth', name: '薩滿祖火廣場', description: '烏娜降靈術傳承地與行商交易點' }
    ]
  }
];

