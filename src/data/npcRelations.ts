/**
 * Track 1: NPC Relationship Graph Master Data (CHAR(7) Static World Meta)
 * Single Source of Truth for NPC-to-NPC Canonical Ties (Kinship, Spouse, Party, Faction, Mentorship)
 */

export type NpcRelationType =
  | 'KINSHIP'           // 親緣 / 血緣
  | 'SPOUSE'            // 配偶
  | 'SERVITUDE'         // 主僕 / 執事隨侍
  | 'AFFILIATION'       // 組織所屬 / 幫派同夥
  | 'COMPANION_PARTY'   // 冒險小隊同伴
  | 'FACILITY_PARTNER'  // 設施同僚 / 商業搭檔
  | 'MENTORSHIP';       // 技藝指導 / 傳承導師

export interface NpcRelationEdge {
  sourceId: string;       // CHAR(7) NPxxxxV / CHxxxxV
  targetId: string;       // CHAR(7)
  relationType: NpcRelationType;
  bidirectional: boolean;
  correlationWeight: number; // 固有靜態權重 (8 ~ 50)
  contextNote: string;    // 經典 MMORPG 語意描述
}

export const SEEDED_NPC_RELATIONS: NpcRelationEdge[] = [
  // 1. 裝備店與城郊生活圈 (Equipment & Outskirts Circle)
  {
    sourceId: 'NP50110', // 加加萊
    targetId: 'NP50090', // 佐咪
    relationType: 'SPOUSE',
    bidirectional: true,
    correlationWeight: 50,
    contextNote: '加加萊與佐咪為夫妻，共同經營裝備店'
  },
  {
    sourceId: 'NP50110', // 加加萊
    targetId: 'NP50010', // 希魯魯
    relationType: 'KINSHIP',
    bidirectional: true,
    correlationWeight: 23,
    contextNote: '加加萊與希魯魯為兄妹，關照醫護所安全'
  },
  {
    sourceId: 'NP50110', // 加加萊
    targetId: 'NP50050', // 佛卡
    relationType: 'FACILITY_PARTNER',
    bidirectional: true,
    correlationWeight: 15,
    contextNote: '防具圖紙調度與鍛造素材合作'
  },
  {
    sourceId: 'NP50090', // 佐咪
    targetId: 'NP50050', // 佛卡
    relationType: 'FACILITY_PARTNER',
    bidirectional: true,
    correlationWeight: 15,
    contextNote: '武器打造、素材供應與裝備收購合作'
  },
  {
    sourceId: 'NP50010', // 希魯魯
    targetId: 'NP50020', // 貝加
    relationType: 'FACILITY_PARTNER',
    bidirectional: true,
    correlationWeight: 13,
    contextNote: '城郊應急醫護所醫師與護理長同僚'
  },

  // 2. 上城貴族與暗渠黑市圈 (Nobility & Underworld Gang Circle)
  {
    sourceId: 'NP50100', // 沙奈‧巴巴利
    targetId: 'NP50140', // 傑米恩
    relationType: 'SERVITUDE',
    bidirectional: false,
    correlationWeight: 25,
    contextNote: '沙奈大小姐為主人，傑米恩為專屬執事'
  },
  {
    sourceId: 'NP50120', // 柯門塔 (克門答)
    targetId: 'NP50150', // 昆比
    relationType: 'AFFILIATION',
    bidirectional: true,
    correlationWeight: 17,
    contextNote: '皮皮幫地下暗渠首領與街頭扒手'
  },
  {
    sourceId: 'NP50050', // 佛卡
    targetId: 'NP50120', // 柯門塔 (克門答)
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 26,
    contextNote: '昔日攻略組同伴 (巨鎚前衛與游擊短刀)；《鍛藝突破》克門答以油淬紙條助佛卡打破鍛造瓶頸'
  },

  // 3. 公會酒館與冒險同伴圈 (Guild Tavern & Companion Party Circle)
  {
    sourceId: 'NP50040', // 多多羅
    targetId: 'NP50030', // 巴尼
    relationType: 'FACILITY_PARTNER',
    bidirectional: true,
    correlationWeight: 16,
    contextNote: '公會長與物資調度負責人同僚'
  },
  {
    sourceId: 'CH10010', // 波波米勒
    targetId: 'CH10020', // 安達姆
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 15,
    contextNote: '昔日冒險小隊游擊與狂劍搭檔'
  },
  {
    sourceId: 'CH10010', // 波波米勒
    targetId: 'CH10030', // 帕孚拉底
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 15,
    contextNote: '昔日冒險小隊游擊與戰地救護搭檔'
  },
  {
    sourceId: 'CH10010', // 波波米勒
    targetId: 'CH10040', // 亞德菈
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 12,
    contextNote: '昔日冒險小隊游擊與後衛射手'
  },
  {
    sourceId: 'CH10010', // 波波米勒
    targetId: 'CH10050', // 蓋勒烏札
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 15,
    contextNote: '昔日冒險小隊前鋒與游擊搭檔 (蓋勒烏札斷後失蹤)'
  },
  {
    sourceId: 'CH10020', // 安達姆
    targetId: 'CH10030', // 帕孚拉底
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 15,
    contextNote: '昔日冒險小隊狂劍與兔猻互保同伴'
  },
  {
    sourceId: 'CH10020', // 安達姆
    targetId: 'CH10040', // 亞德菈
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 12,
    contextNote: '昔日冒險小隊狂劍與射手'
  },
  {
    sourceId: 'CH10020', // 安達姆
    targetId: 'CH10050', // 蓋勒烏札
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 15,
    contextNote: '昔日冒險小隊同伴 (尋找失蹤斷後隊長)'
  },
  {
    sourceId: 'CH10030', // 帕孚拉底
    targetId: 'CH10040', // 亞德菈
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 12,
    contextNote: '昔日冒險小隊救護與射手'
  },
  {
    sourceId: 'CH10030', // 帕孚拉底
    targetId: 'CH10050', // 蓋勒烏札
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 15,
    contextNote: '昔日冒險小隊同伴 (蓋勒烏札護送兔猻脫險)'
  },
  {
    sourceId: 'CH10040', // 亞德菈
    targetId: 'CH10050', // 蓋勒烏札
    relationType: 'COMPANION_PARTY',
    bidirectional: true,
    correlationWeight: 12,
    contextNote: '昔日冒險小隊同伴 (後方掩護與前鋒斷後)'
  },

  // 4. 聖所與導師圈 (Sanctuary & Mentorship Circle)
  {
    sourceId: 'NP50130', // 穆姆
    targetId: 'NP50020', // 貝加
    relationType: 'FACILITY_PARTNER',
    bidirectional: true,
    correlationWeight: 9,
    contextNote: '聖所修女與醫護所護理長 (解酒藥劑與急救合作)'
  },
  {
    sourceId: 'NP50060', // 樂美
    targetId: 'NP50080', // 凱德拉
    relationType: 'MENTORSHIP',
    bidirectional: true,
    correlationWeight: 8,
    contextNote: '訓練場戰術總教官與盲眼魔法導師'
  }
];

/**
 * 查詢兩名 NPC 間之固有關係邊
 */
export function findNpcRelation(npcIdA: string, npcIdB: string): NpcRelationEdge | undefined {
  return SEEDED_NPC_RELATIONS.find(r =>
    (r.sourceId === npcIdA && r.targetId === npcIdB) ||
    (r.bidirectional && r.sourceId === npcIdB && r.targetId === npcIdA)
  );
}

/**
 * 取得指定 NPC 的所有關聯邊
 */
export function getNpcRelations(npcId: string): NpcRelationEdge[] {
  return SEEDED_NPC_RELATIONS.filter(r =>
    r.sourceId === npcId || (r.bidirectional && r.targetId === npcId)
  );
}

/**
 * 取得與指定 NPC 具備直接關聯之所有角色 ID 列表
 */
export function getRelatedNpcIds(npcId: string): string[] {
  const ids = new Set<string>();
  for (const r of SEEDED_NPC_RELATIONS) {
    if (r.sourceId === npcId) ids.add(r.targetId);
    else if (r.bidirectional && r.targetId === npcId) ids.add(r.sourceId);
  }
  return [...ids];
}
