import { describe, it, expect } from 'vitest';
import { LocalDevDataRepository } from '../domain/environment/localAdapter';

describe('BBS Guide Post Alignment Specification', () => {
  it('BBS guide post aligns to 4 positions and contains no center or midfielder', async () => {
    const repo = new LocalDevDataRepository();
    const guides = await repo.getForumPosts('guides');
    const post = guides.find(p => p.id === 'p2');
    expect(post).toBeDefined();
    expect(post?.title).toContain('4 大崗位');
    expect(post?.title).not.toContain('5 大崗位');
    expect(post?.body).toContain('前鋒');
    expect(post?.body).not.toContain('中鋒');

    const snapshot = await repo.getCharacterSnapshot('char_default');
    expect(snapshot.jobRole).not.toBe('midfielder');
    expect(snapshot.jobRole).not.toBe('center');
  });
});
