export type ForumSidebarCategory = 'bulletin' | 'recruitment' | 'trade' | 'discussion' | 'system' | string;
import type { CurrencyWallet } from '../economy/types';

export interface ForumReply {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorTitle?: string;
  content: string;
  createdAt: string;
}

export interface ForumPost {
  id: string;
  authorId: string;
  authorName: string;
  authorTitle?: string;
  title: string;
  content: string;
  board: ForumSidebarCategory;
  tags: string[];
  replyReputationCost: number;
  replyCount: number;
  viewCount: number;
  supportCount: number;
  createdAt: string;
  lastInteractedAt: string; // Used for "最新動態" sort
  reportCount: number;
  reporters: string[];
  isWarningFlagged: boolean;
  warningNoticeText?: string;
}

export interface ReplyResult {
  updatedPost: ForumPost;
  reply: ForumReply;
  updatedReplierWallet: CurrencyWallet;
}
