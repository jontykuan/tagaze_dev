import type { ForumPost, ForumReply, ReplyResult } from './types';
import type { ForumSidebarCategory } from './types';
import type { CurrencyWallet } from '../economy/types';

export function createForumPost(
  authorId: string,
  authorName: string,
  authorTitle: string,
  title: string,
  content: string,
  board: ForumSidebarCategory,
  tags: string[] = [],
  replyReputationCost: number = 0
): ForumPost {
  const now = new Date().toISOString();
  return {
    id: `post_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    authorId,
    authorName,
    authorTitle,
    title,
    content,
    board,
    tags,
    replyReputationCost: Math.max(0, replyReputationCost),
    replyCount: 0,
    viewCount: 0,
    supportCount: 0,
    createdAt: now,
    lastInteractedAt: now,
    reportCount: 0,
    reporters: [],
    isWarningFlagged: false
  };
}

export function replyToPost(
  post: ForumPost,
  replierId: string,
  replierName: string,
  content: string,
  replierWallet: CurrencyWallet,
  replierTitle?: string
): ReplyResult {
  const cost = post.replyReputationCost;

  if (replierWallet.reputation < cost) {
    throw new Error(
      `聲望點數不足！回覆本帖需消耗 ${cost} 點聲望，當前擁有 ${replierWallet.reputation} 點。`
    );
  }

  const now = new Date().toISOString();

  const reply: ForumReply = {
    id: `reply_${Date.now()}`,
    postId: post.id,
    authorId: replierId,
    authorName: replierName,
    authorTitle: replierTitle,
    content,
    createdAt: now
  };

  const updatedPost: ForumPost = {
    ...post,
    replyCount: post.replyCount + 1,
    lastInteractedAt: now
  };

  const updatedReplierWallet: CurrencyWallet = {
    ...replierWallet,
    reputation: replierWallet.reputation - cost
  };

  return {
    updatedPost,
    reply,
    updatedReplierWallet
  };
}

export function searchForumPosts(
  posts: ForumPost[],
  currentBoard: ForumSidebarCategory,
  query: string
): ForumPost[] {
  if (!query || query.trim() === '') {
    return posts.filter((p) => p.board === currentBoard);
  }

  const trimmedQuery = query.trim();

  // Global search syntax: "global:關鍵字"
  if (trimmedQuery.startsWith('global:')) {
    const keyword = trimmedQuery.replace('global:', '').trim().toLowerCase();
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(keyword) ||
        p.content.toLowerCase().includes(keyword) ||
        p.tags.some((t) => t.toLowerCase().includes(keyword))
    );
  }

  // Tag search syntax: "tag:標籤"
  if (trimmedQuery.startsWith('tag:')) {
    const tag = trimmedQuery.replace('tag:', '').trim().toLowerCase();
    return posts.filter((p) => p.tags.some((t) => t.toLowerCase().includes(tag)));
  }

  // Default: Board-internal search
  const keyword = trimmedQuery.toLowerCase();
  return posts.filter(
    (p) =>
      p.board === currentBoard &&
      (p.title.toLowerCase().includes(keyword) ||
        p.content.toLowerCase().includes(keyword) ||
        p.tags.some((t) => t.toLowerCase().includes(keyword)))
  );
}

export function reportPost(post: ForumPost, reporterId: string): ForumPost {
  if (post.reporters.includes(reporterId)) {
    return post; // Already reported by this user
  }

  const updatedReporters = [...post.reporters, reporterId];
  const updatedCount = updatedReporters.length;
  const isWarning = updatedCount >= 3;

  return {
    ...post,
    reportCount: updatedCount,
    reporters: updatedReporters,
    isWarningFlagged: isWarning,
    warningNoticeText: isWarning ? '內容受檢舉，由公會職員審閱中。' : undefined
  };
}

export interface ForumBoardDefinition {
  id: ForumSidebarCategory;
  name: string;
  isSecret?: boolean;
}

export const ALL_FORUM_BOARDS: ForumBoardDefinition[] = [
  { id: 'guild_announcements', name: '公會公告' },
  { id: 'task_discussions', name: '任務心得' },
  { id: 'trade_posts', name: '市集交易' },
  { id: 'guides', name: '新人講習' },
  { id: 'restoration_board', name: '城邦復興' },
  { id: 'stir', name: '斯提爾', isSecret: true }
];

export function getVisibleForumBoards(hasStirSecretKey: boolean = false): ForumBoardDefinition[] {
  return ALL_FORUM_BOARDS.filter(b => !b.isSecret || (b.id === 'stir' && hasStirSecretKey));
}

export const SEEDED_FORUM_POSTS: ForumPost[] = [
  {
    id: 'post_stir_manifesto',
    authorId: 'agent_stir_01',
    authorName: '密探‧灰羽',
    authorTitle: '斯提爾復國同盟',
    title: '【置頂】告祖國同胞書',
    content: '致所有流落於聖都的斯提爾子民：\n魔導工業的火種從未熄滅。聖都的洗腦封印終將瓦解，當你重獲此密匙之日，即為復國利刃出鞘之時。\n請保持靜默，等待進一步聯絡指令。',
    board: 'stir',
    tags: ['斯提爾', '重要公告', '復國'],
    replyReputationCost: 0,
    replyCount: 0,
    viewCount: 1,
    supportCount: 0,
    createdAt: new Date().toISOString(),
    lastInteractedAt: new Date().toISOString(),
    reportCount: 0,
    reporters: [],
    isWarningFlagged: false
  }
];

