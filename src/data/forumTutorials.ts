export interface StoredPostSeed {
  id: string;
  boardId: string;
  title: string;
  authorId: string;
  authorName: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  postType: 'guide' | 'general' | 'auction' | 'recruit';
  pushes: number;
}

export const OFFICIAL_TUTORIAL_POSTS: StoredPostSeed[] = [
  {
    id: 'post_guide_charter',
    boardId: 'announcements',
    title: '[教學] 安迦羅冒險者公約與開荒指南',
    authorId: 'NP05004',
    authorName: '多多羅',
    content: '歡迎來到聖都安迦羅。冒險者公會提醒：在城鎮內嚴禁私鬥；完成委託可獲取銀幣與聲望；若在荒野負傷請立即回醫護所求助希魯魯。',
    createdAt: '2026-09-01T00:00:00.000Z',
    updatedAt: '2026-09-01T00:00:00.000Z',
    postType: 'guide',
    pushes: 99
  },
  {
    id: 'post_guide_gear_skills',
    boardId: 'announcements',
    title: '[教學] 裝備與技能說明',
    authorId: 'NP05006',
    authorName: '佛卡',
    content: '裝備共有13格部位（頭上、頭中、頭下、上身、下身、內著、足部、主手、副手、耳環、項鍊、飾品L、飾品R）。技能可透過序章與支線劇情選項習得並配置戰術條件，善用鍛造強化與附件鑲嵌！',
    createdAt: '2026-09-01T00:01:00.000Z',
    updatedAt: '2026-09-01T00:01:00.000Z',
    postType: 'guide',
    pushes: 88
  },
  {
    id: 'post_guide_dispatch_rules',
    boardId: 'announcements',
    title: '[教學] 組隊委託進行需知',
    authorId: 'NP05001',
    authorName: '巴尼',
    content: '[出發快照與城鎮無鎖鐵律]：委託出發瞬間，公會將記錄出發快照並獨立推進副本。委託期間，城鎮角色本體完全無鎖，冒險者可自由換裝、在拍賣行競標、買賣道具與研習技能，完全不干擾也不影響已出發的那次委託。',
    createdAt: '2026-09-01T00:02:00.000Z',
    updatedAt: '2026-09-01T00:02:00.000Z',
    postType: 'guide',
    pushes: 120
  }
];
