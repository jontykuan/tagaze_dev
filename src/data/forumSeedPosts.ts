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
  /** 是否為系統發起之章節後續走向討論帖（供 Muse 回帖預測／提案並計入徽記與首次聲望獎勵） */
  isStoryDiscussion?: boolean;
  /** 標籤（供討論蒐集管線篩選） */
  tags?: string[];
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
    requiredAnyCompletedActIds: ['act_10030_03a', 'act_10030_03b'],
    tags: ['見聞拼圖', '第一章選邊']
  },
  {
    id: 'post_story_discuss_prologue',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][序章] 聖都初醒與酒館殘席：你怎麼看這座城市的暗流？',
    content:
      '致已完成序章的冒險者：你在聖都微光中失憶甦醒、領取備用裝備、完成初次公會委託，並在酒館見到休整中的舊識殘席。請依你目前親歷的線索回覆本帖，推演或提案後續走向——你認為失憶之前發生了什麼？聖都表面秩序之下最值得優先追查哪條線索？每名冒險者於本帖首次有效回帖（至少 8 字）可獲 +5 聲望並計入論壇共創徽記；所有觀點皆會彙整供世界編年審閱。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_10000_06'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '序章', '共創蒐集']
  },
  {
    id: 'post_story_discuss_oasis',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][綠洲線] 商路重開與綠洲偏移：沙漠異象背後藏著什麼？',
    content:
      '致已完成希歐司綠洲線的冒險者：哈奇商隊已獲救、商路重新開通，但綠洲偏移的異象與上城貴族宅邸的冷遇態度仍留下諸多疑問。歡迎回覆本帖分享你的推論或劇情提案：你認為沙漠水源偏移是自然異變還是人為干預？綠洲與聖都之間接下來可能爆發什麼摩擦或合作？首次有效回帖（至少 8 字）可獲 +5 聲望並計入共創徽記。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_10010_06'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '綠洲線', '共創蒐集']
  },
  {
    id: 'post_story_discuss_forest',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][森林線] 迷霧森林與祈魯雅城寨：林間暗流會引向何方？',
    content:
      '致已完成迷霧森林線的冒險者：經歷佐咪疑雲、希魯魯牽線、佛卡舊憶與祈魯雅城寨的風波後，森林線暫告一段落，但林間深處與舊時代的糾葛並未完全解開。歡迎回覆本帖預測或提案後續發展：你期待城寨與聖都之間如何演變？哪一位森林相關角色的過往最值得在後續章節補完？首次有效回帖（至少 8 字）可獲 +5 聲望並計入共創徽記。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_10020_07'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '森林線', '共創蒐集']
  },
  {
    id: 'post_story_discuss_ch1_branch',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][第一章選邊] 抉擇之後：兩路情報交會與後續章節推演',
    content:
      '致已完成第一章陣營抉擇的冒險者：無論你選擇響應召喚或將密信呈報多多羅，兩路冒險者在聖都與暗渠中都已各自觸及不同面向的線索。歡迎於本帖交換你的立場觀察、推理未解伏筆，並提案下一階段章節該如何收束或展開衝突。首次有效回帖（至少 8 字）可獲 +5 聲望並計入共創徽記；採納之共創提案將於後續修訂公告致謝。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_10030_03a', 'act_10030_03b'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '第一章選邊', '共創蒐集']
  },
  {
    id: 'post_story_discuss_ch2_end',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][第二章收束] 藥水拼圖完成之後：誰在利用這座聖都？',
    content:
      '致已完成第二章（幕 2-5）的冒險者：兩路情報合流後，支援藥水、暗示魔能與二王子異狀已擺上檯面，但下藥的最初動機與聖都之外的局勢仍未明朗。歡迎回覆本帖分享你的推理與第三階段區域擴充提案：你將證據交給了誰？你預測這份選擇在後續綠洲、森林與北境篇會引發什麼連鎖反應？首次有效回帖（至少 8 字）可獲 +5 聲望並計入共創徽記。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_20000_05'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '第二章收束', '共創蒐集']
  },
  {
    id: 'post_story_discuss_ch3_p1',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][區域擴充上] 綠洲改道、古祭壇汙染與降靈術：三大異象指向何處？',
    content:
      '致已完成區域擴充上篇（幕 3-1 至 3-4）的冒險者：綠洲上游遭人為改道截流、祈魯雅古祭壇汙染外溢、獸化人聚落以降靈術壓制魔物狂暴——三地線索看似各自獨立卻隱約彼此牽連。歡迎回覆本帖推演或提案：改道水源究竟打算啟動什麼？接下來深入沙漠遺跡與地下暗河時，你期待看到哪些勢力互動？首次有效回帖（至少 8 字）可獲 +5 聲望並計入共創徽記。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_30000_04'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '區域擴充', '共創蒐集']
  },
  {
    id: 'post_story_discuss_ch3_p2',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][地下宮殿與暗河] 後殿決戰與假血脈懸案：北境雪原會揭開什麼？',
    content:
      '致已完成地下宮殿與暗河篇（幕 3-5 至 3-8）的冒險者：至高爐毀損與暗河汙染因果鏈已明、女巫一族追蹤汙染的痕跡現身、假斯提爾權臣結構瓦解而商人金主遁入地下，假血脈的真實身分亦仍懸而未決。歡迎回覆本帖推演或提案：你如何處置假血脈？面對即將開啟的北境城鎮與高階魔法學堂，你期待女巫傳聞與裂縫線如何發展？首次有效回帖（至少 8 字）可獲 +5 聲望並計入共創徽記。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_30000_08'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '地下宮殿', '暗河', '共創蒐集']
  },
  {
    id: 'post_story_discuss_north',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][北境篇] 匿名封印者與商道假襲擊：藏在兩邊背後的第三方是誰？',
    content:
      '致已完成北境篇（幕 4-1 至 4-3）的冒險者：北境高階魔法學堂與契約之法同源、匿名委託人正默默清理裂縫汙染，而商道假襲擊的互斥證據已指向兩邊之外的第三方操弄。歡迎回覆本帖推理或提案：你認為暗中清理裂縫的匿名委託人是誰？進入第三章後，你期待兩路勢力如何識破第三方的嫁禍與陷阱？首次有效回帖（至少 8 字）可獲 +5 聲望並計入共創徽記。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_40000_03'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '北境篇', '共創蒐集']
  },
  {
    id: 'post_story_discuss_finale',
    boardId: 'main_story',
    authorId: 'char_guild_chronicler',
    authorName: '公會書記官‧編年處',
    title: '[後續走向討論][終章與轉生] 裂縫彼端的魔神與二周目：你選擇留守本世還是啟動轉生？',
    content:
      '致已走完北境終章（幕 7-3）的冒險者：新契約秩序已立、次元裂縫與平行時空魔神的真相也已揭曉，接下來將邁向對抗魔神的長遠之戰。歡迎回覆本帖分享你的終局選擇（留守本世或啟動轉生重選另一面）、對下一階段魔神封印篇的構想，以及你最希望補完的角色故事。首次有效回帖（至少 8 字）可獲 +5 聲望並計入共創徽記。',
    postType: 'general',
    pushCount: 0,
    booCount: 0,
    reputationRequired: 0,
    isLocked: false,
    requiredAnyCompletedActIds: ['act_70000_03'],
    isStoryDiscussion: true,
    tags: ['後續走向討論', '終章', '轉生', '共創蒐集']
  }
];

const SEED_POST_GATE_MAP = new Map<string, string[]>(
  SHARED_FORUM_SEED_POSTS
    .filter((p) => Array.isArray(p.requiredAnyCompletedActIds) && p.requiredAnyCompletedActIds.length > 0)
    .map((p) => [p.id, p.requiredAnyCompletedActIds!])
);

const STORY_DISCUSSION_POST_SET = new Set<string>(
  SHARED_FORUM_SEED_POSTS.filter((p) => p.isStoryDiscussion).map((p) => p.id)
);

export const STORY_DISCUSSION_POST_IDS: readonly string[] = Array.from(STORY_DISCUSSION_POST_SET);

/**
 * 檢查指定貼文是否為系統發起之章節後續走向討論帖
 */
export function isSystemStoryDiscussionPost(postId: string): boolean {
  return STORY_DISCUSSION_POST_SET.has(postId);
}

/**
 * 依角色已完成章節，回傳已解鎖可見之系統劇情討論帖 ID 清單（絕不洩漏未解鎖章節）
 */
export function getUnlockedStoryDiscussionPostIds(completedActs: readonly string[]): string[] {
  return SHARED_FORUM_SEED_POSTS
    .filter((p) => p.isStoryDiscussion && canViewSeededPost(p.id, completedActs))
    .map((p) => p.id);
}

/**
 * 檢查讀者是否達標可檢視特定種子貼文（防未選邊開局劇透；K 2026-12-28 裁定：主人同樣依配對角色進度放行，不得繞過）
 */
export function canViewSeededPost(
  postId: string,
  completedActs: readonly string[]
): boolean {
  const reqAny = SEED_POST_GATE_MAP.get(postId);
  if (!reqAny || reqAny.length === 0) return true;
  return reqAny.some((actId) => completedActs.includes(actId));
}
