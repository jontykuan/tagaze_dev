export const FORUM_SEAM_KEY = 'FORUM_REPOSITORY';

export interface PostSummary {
  id: string;
  boardId: string;
  authorId: string;
  authorName: string;
  title: string;
  createdAt: string;
  replyCount?: number;
}

export interface IForumRepository {
  getBoardPosts(boardId: string, options?: { limit?: number; offset?: number }): Promise<PostSummary[]>;
  getPostById(postId: string): Promise<PostSummary | null>;
  createPost(data: Omit<PostSummary, 'id' | 'createdAt'>): Promise<PostSummary>;
}
