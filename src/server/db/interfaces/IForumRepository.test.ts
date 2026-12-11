import { describe, it, expect } from 'vitest';
import { IForumRepository, PostSummary, FORUM_SEAM_KEY } from './IForumRepository';

describe('Slice 03: IForumRepository Interface (Specifier)', () => {
  it('enforces contract for querying, retrieving, and creating posts', async () => {
    expect(FORUM_SEAM_KEY).toBe('FORUM_REPOSITORY');

    class InMemoryForumRepo implements IForumRepository {
      private posts: PostSummary[] = [];

      async getBoardPosts(boardId: string, options?: { limit?: number }): Promise<PostSummary[]> {
        const matched = this.posts.filter((p) => p.boardId === boardId);
        return options?.limit ? matched.slice(0, options.limit) : matched;
      }

      async getPostById(postId: string): Promise<PostSummary | null> {
        return this.posts.find((p) => p.id === postId) || null;
      }

      async createPost(data: Omit<PostSummary, 'id' | 'createdAt'>): Promise<PostSummary> {
        const post: PostSummary = {
          ...data,
          id: `p_${this.posts.length + 1}`,
          createdAt: new Date().toISOString()
        };
        this.posts.push(post);
        return post;
      }
    }

    const repo: IForumRepository = new InMemoryForumRepo();

    const created = await repo.createPost({
      boardId: 'announcements',
      authorId: 'CH00001',
      authorName: 'Admin',
      title: '[NOTICE] Maintenance'
    });

    expect(created.id).toBe('p_1');

    const posts = await repo.getBoardPosts('announcements', { limit: 10 });
    expect(posts).toHaveLength(1);
    expect(posts[0].title).toBe('[NOTICE] Maintenance');

    const fetched = await repo.getPostById('p_1');
    expect(fetched?.authorId).toBe('CH00001');

    const notFound = await repo.getPostById('p_nonexistent');
    expect(notFound).toBeNull();
  });
});
