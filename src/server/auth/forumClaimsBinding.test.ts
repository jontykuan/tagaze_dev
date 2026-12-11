import { describe, it, expect } from 'vitest';
import { extractForumAuthor, VerifiedForumAuthor } from './forumClaimsBinding';

describe('Slice 05: Forum Identity Claims Extractor (Specifier)', () => {
  it('extracts verified author from authenticated session and strictly ignores forged body', () => {
    const req = {
      user: {
        userId: 'usr_123',
        activeCharacterCode: 'CH00001',
        playerName: 'VanguardHero'
      },
      body: {
        authorId: 'CH09999',
        authorName: 'FakeHacker',
        title: 'Spam',
        content: 'Malicious Content'
      }
    };

    const author: VerifiedForumAuthor = extractForumAuthor(req);

    expect(author.authorId).toBe('CH00001');
    expect(author.authorName).toBe('VanguardHero');
    expect(author.authorId).not.toBe(req.body.authorId);
  });

  it('throws UNAUTHORIZED_FORUM_AUTHOR if user session is missing or has no active character', () => {
    expect(() => extractForumAuthor({})).toThrow('UNAUTHORIZED_FORUM_AUTHOR');
    expect(() => extractForumAuthor({ user: { userId: 'usr_123' } })).toThrow('UNAUTHORIZED_FORUM_AUTHOR');
  });
});
