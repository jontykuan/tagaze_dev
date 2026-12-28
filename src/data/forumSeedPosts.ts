/**
 * 雙 DB 共用論壇種子貼文（d1Store 與 fileDb 單一來源，防止漂移）
 *
 * - post_stir_1：克門答查藥自組地下組織＋斯提爾真／假／受控三層線索。
 * - post_puzzle_2_2：幕 2-2 藥水拼圖（斯提爾線泰納驗藥 × 王國線老斥侯認手法，雙線在論壇與 IRC 拼圖）。
 */

export interface SharedForumSeedPost {
  id: string;
  boardId: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  postType: 'general' | 'recruit' | 'guide' | 'auction';
  pushCount: number;
  booCount: number;
  reputationRequired: number;
  isLocked: boolean;
  /** 若設定，讀者在完成其中任一章節前完全不可見（防止未選邊開局劇透） */
  requiredAnyCompletedActIds?: string[];
}

export const SHARED_FORUM_SEED_POSTS: SharedForumSeedPost[] = [
  {
    id: 'post_stir_1',
    boardId: 'stir_underground',
    authorId: 'char_stir_messenger',
    authorName: '影之信使',
    title: '[機密] 暗渠調查筆記：克門答與藥水異狀',
    content:
      '據暗渠線人回報，克門答因追查聖都配發藥水異常而脫離舊部、自組地下組織。另查：斯提爾相關勢力似分三層——潛伏的真王子舊部、真偽莫辨的假血脈號召者，以及受王國權臣操控的殘存王家。注意聖都的深處。',
    postType: 'general',
    pushCount: 8,
    booCount: 0,
    reputationRequired: 100,
    isLocked: false
  },
  {
    id: 'post_puzzle_2_2',
    boardId: 'main_story',
    authorId: 'char_guild_clerk',
    authorName: '公會書記官',
    title: '[見聞拼圖] 支援藥水配方異狀與暗渠失竊手法通報',
    content:
      '近期兩路冒險者回報之線索出現奇異重疊：其一，道具店泰納婆婆檢驗外流支援藥水樣本時，發現藥方竟與當年王國支援物資配方同源、且含未知認知影響成分；其二，酒館老斥侯檢視暗渠物資失竊現場，認出開鎖與撤離手法與昔日斥候藍舌親傳如出一轍。兩邊線索互為拼圖，歡迎目擊冒險者於頻道與看板交換情報。',
    postType: 'general',
    pushCount: 6,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_10030_03a', 'act_10030_03b']
  }
];

const SEED_POST_GATE_MAP = new Map<string, string[]>(
  SHARED_FORUM_SEED_POSTS
    .filter((p) => Array.isArray(p.requiredAnyCompletedActIds) && p.requiredAnyCompletedActIds.length > 0)
    .map((p) => [p.id, p.requiredAnyCompletedActIds!])
);

/**
 * 檢查讀者是否達標可檢視特定種子貼文（防未選邊開局劇透）
 */
export function canViewSeededPost(
  postId: string,
  completedActs: readonly string[],
  isOwner = false
): boolean {
  if (isOwner) return true;
  const reqAny = SEED_POST_GATE_MAP.get(postId);
  if (!reqAny || reqAny.length === 0) return true;
  return reqAny.some((actId) => completedActs.includes(actId));
}
