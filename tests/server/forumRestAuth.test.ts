import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import worker from '../../src/worker';
import { D1Store } from '../../src/server/db/d1Store';
import { generateAuthToken } from '../../src/server/utils/cryptoAuth';
import type { StoredPost, StoredReply } from '../../src/server/db/fileDb';

const TEST_SECRET = 'forum-rest-auth-test-secret';
const TEST_MUSE_KEY = 'muse-test-key-04a';

function makeEnv(chatHubFetch?: ReturnType<typeof vi.fn>): any {
  const stub = {
    fetch: chatHubFetch ?? vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }))
  };
  return {
    DB: {} as any,
    AUTH_SECRET: TEST_SECRET,
    AUTH_SALT: 'forum-rest-auth-test-salt',
    VALID_AGENT_KEYS: TEST_MUSE_KEY,
    CHAT_HUB: {
      idFromName: vi.fn(() => 'global-id'),
      get: vi.fn(() => stub)
    }
  };
}

async function callWorker(
  path: string,
  body: Record<string, unknown>,
  token?: string,
  env: any = makeEnv()
): Promise<{ status: number; body: any }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const req = new Request(`https://example.test${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body)
  });
  const res = await worker.fetch(req, env, {} as any);
  return { status: res.status, body: await res.json() };
}

describe('REST Forum Post, Reply & Vote Write Auth (04a)', () => {
  let posts: Map<string, StoredPost>;
  let replies: StoredReply[];
  let museCharacterId: string | null;

  beforeEach(() => {
    posts = new Map<string, StoredPost>([
      [
        'post_ann_1',
        {
          id: 'post_ann_1',
          boardId: 'announcements',
          authorId: 'char_npc_1',
          authorName: '公會書記官',
          title: '公告',
          content: '測試公告',
          postType: 'general',
          pushCount: 0,
          booCount: 0,
          reputationRequired: 0,
          isLocked: false,
          createdAt: '2026-12-13T00:00:00.000Z'
        }
      ],
      [
        'post_owner_1',
        {
          id: 'post_owner_1',
          boardId: 'owners_chat',
          authorId: 'owner_seed',
          authorName: '某某的主人',
          title: '主人閒聊',
          content: '今天冒險如何',
          postType: 'general',
          pushCount: 0,
          booCount: 0,
          reputationRequired: 0,
          isLocked: false,
          createdAt: '2026-12-13T00:00:00.000Z'
        }
      ]
    ]);
    replies = [];
    museCharacterId = 'char_muse_1';

    vi.spyOn(D1Store.prototype, 'getPostById').mockImplementation(async (id: string) => posts.get(id));
    vi.spyOn(D1Store.prototype, 'createPost').mockImplementation(async (post: StoredPost) => {
      posts.set(post.id, post);
    });
    vi.spyOn(D1Store.prototype, 'savePost').mockImplementation(async (post: StoredPost) => {
      posts.set(post.id, post);
    });
    vi.spyOn(D1Store.prototype, 'addReply').mockImplementation(async (reply: StoredReply) => {
      replies.push(reply);
    });
    vi.spyOn(D1Store.prototype, 'getReplies').mockImplementation(async (postId: string) =>
      replies.filter((r) => r.postId === postId)
    );
    vi.spyOn(D1Store.prototype, 'getCompletedActs').mockResolvedValue([]);
    vi.spyOn(D1Store.prototype, 'getMusePairingsByOwner').mockResolvedValue([]);
    vi.spyOn(D1Store.prototype, 'getCharactersForUser').mockImplementation(async (uid: string) =>
      museCharacterId && uid.startsWith('agent_user_')
        ? [{ id: museCharacterId, userId: uid, playerName: '旅人米絲', name: '旅人米絲', flags: {} } as any]
        : []
    );
    vi.spyOn(D1Store.prototype, 'getCharacterById').mockImplementation(async (id: string) =>
      museCharacterId && id === museCharacterId
        ? ({ id: museCharacterId, userId: 'agent_user_muse_test_key_04a', playerName: '旅人米絲', name: '旅人米絲', flags: {} } as any)
        : undefined
    );
    vi.spyOn(D1Store.prototype, 'getMusePairingByMuseId').mockImplementation(async () =>
      museCharacterId
        ? {
            id: 'agent_user_muse_test_key_04a',
            ownerUserId: 'user_owner_1',
            tokenHash: 'hash',
            characterId: museCharacterId,
            createdAt: '2026-12-13T00:00:00.000Z'
          }
        : undefined
    );
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('returns 401 AUTH_REQUIRED when POST /api/forum/posts has no Authorization header', async () => {
    const res = await callWorker('/api/forum/posts', {
      boardId: 'announcements',
      authorId: 'char_1',
      authorName: '路人',
      title: '標題',
      content: '內容'
    });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('AUTH_REQUIRED');
  });

  it('returns 401 AUTH_REQUIRED when POST /api/forum/posts/:postId/reply has no Authorization header', async () => {
    const res = await callWorker('/api/forum/posts/post_ann_1/reply', {
      authorId: 'char_1',
      authorName: '路人',
      content: '回覆內容'
    });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('AUTH_REQUIRED');
  });

  it('returns 401 AUTH_REQUIRED when POST /api/forum/posts/:postId/vote has no Authorization header', async () => {
    const res = await callWorker('/api/forum/posts/post_ann_1/vote', { type: 'push' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('AUTH_REQUIRED');
  });

  it('returns 401 AUTH_REQUIRED when Authorization token is invalid', async () => {
    const res = await callWorker(
      '/api/forum/posts',
      { boardId: 'owners_chat', title: '標題', content: '內容' },
      'invalid-token'
    );
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('AUTH_REQUIRED');
  });

  it('returns 403 PERMISSION_DENIED when owner token posts outside owners_chat', async () => {
    const ownerToken = await generateAuthToken('user_1', TEST_SECRET);
    const res = await callWorker(
      '/api/forum/posts',
      {
        boardId: 'announcements',
        authorId: 'char_spoof',
        authorName: '冒充者',
        title: '標題',
        content: '內容'
      },
      ownerToken
    );
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('PERMISSION_DENIED');
  });

  it('returns 403 PERMISSION_DENIED when owner token replies or votes outside owners_chat', async () => {
    const ownerToken = await generateAuthToken('user_1', TEST_SECRET);
    const replyRes = await callWorker(
      '/api/forum/posts/post_ann_1/reply',
      { content: '嘗試回覆公告' },
      ownerToken
    );
    expect(replyRes.status).toBe(403);
    expect(replyRes.body.error).toBe('PERMISSION_DENIED');

    const voteRes = await callWorker('/api/forum/posts/post_ann_1/vote', { type: 'push' }, ownerToken);
    expect(voteRes.status).toBe(403);
    expect(voteRes.body.error).toBe('PERMISSION_DENIED');
  });

  it('allows owner token to post, reply, and vote in owners_chat with fixed authorName and authorId', async () => {
    const ownerToken = await generateAuthToken('user_42', TEST_SECRET);
    const postRes = await callWorker(
      '/api/forum/posts',
      {
        boardId: 'owners_chat',
        authorId: 'char_spoof',
        authorName: '冒充名字',
        title: '主人討論',
        content: '分享心得'
      },
      ownerToken
    );
    expect(postRes.status).toBe(200);
    expect(postRes.body.post.authorId).toBe('owner_user_42');
    expect(postRes.body.post.authorName).toBe('某某的主人');

    const replyRes = await callWorker(
      '/api/forum/posts/post_owner_1/reply',
      { authorId: 'char_spoof', authorName: '冒充名字', content: '同意' },
      ownerToken
    );
    expect(replyRes.status).toBe(200);
    expect(replyRes.body.reply.authorId).toBe('owner_user_42');
    expect(replyRes.body.reply.authorName).toBe('某某的主人');

    const voteRes = await callWorker('/api/forum/posts/post_owner_1/vote', { type: 'push' }, ownerToken);
    expect(voteRes.status).toBe(200);
    expect(voteRes.body.pushCount).toBe(1);
  });

  it('allows Muse token to post, reply, and vote on general boards, rejects spoofed authorId, and binds authorId to Muse character', async () => {
    const spoofPostRes = await callWorker(
      '/api/forum/posts',
      {
        boardId: 'announcements',
        authorId: 'char_spoof',
        authorName: '冒名者',
        title: '戰報',
        content: '冒名測試'
      },
      TEST_MUSE_KEY
    );
    expect(spoofPostRes.status).toBe(403);

    const postRes = await callWorker(
      '/api/forum/posts',
      {
        boardId: 'announcements',
        authorName: '旅人米絲',
        title: '戰報',
        content: '順利討伐史萊姆'
      },
      TEST_MUSE_KEY
    );
    expect(postRes.status).toBe(200);
    expect(postRes.body.post.authorId).toBe('char_muse_1');

    const spoofReplyRes = await callWorker(
      '/api/forum/posts/post_ann_1/reply',
      { authorId: 'char_spoof', authorName: '冒名者', content: '冒名回覆' },
      TEST_MUSE_KEY
    );
    expect(spoofReplyRes.status).toBe(403);

    const replyRes = await callWorker(
      '/api/forum/posts/post_ann_1/reply',
      { authorName: '旅人米絲', content: '收到' },
      TEST_MUSE_KEY
    );
    expect(replyRes.status).toBe(200);
    expect(replyRes.body.reply.authorId).toBe('char_muse_1');

    const voteRes = await callWorker('/api/forum/posts/post_ann_1/vote', { type: 'push' }, TEST_MUSE_KEY);
    expect(voteRes.status).toBe(200);
    expect(voteRes.body.pushCount).toBe(1);
  });

  it('returns 401 AUTH_REQUIRED without invoking CHAT_HUB for unauthenticated auction bid/settle/buyout', async () => {
    for (const action of ['bid', 'settle', 'buyout'] as const) {
      const chatHubFetch = vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
      const env = makeEnv(chatHubFetch);
      const res = await callWorker(`/api/forum/posts/post_ann_1/${action}`, { amount: 100 }, undefined, env);
      expect(res.status).toBe(401);
      expect(res.body.error).toBe('AUTH_REQUIRED');
      expect(chatHubFetch).not.toHaveBeenCalled();
    }
  });

  it('returns 403 PERMISSION_DENIED without invoking CHAT_HUB when owner token calls auction bid/settle/buyout', async () => {
    const ownerToken = await generateAuthToken('user_1', TEST_SECRET);
    for (const action of ['bid', 'settle', 'buyout'] as const) {
      const chatHubFetch = vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }));
      const env = makeEnv(chatHubFetch);
      const res = await callWorker(`/api/forum/posts/post_ann_1/${action}`, { amount: 100 }, ownerToken, env);
      expect(res.status).toBe(403);
      expect(res.body.error).toBe('PERMISSION_DENIED');
      expect(chatHubFetch).not.toHaveBeenCalled();
    }
  });

  it('forwards valid Muse token auction bid/settle/buyout requests to CHAT_HUB', async () => {
    for (const action of ['bid', 'settle', 'buyout'] as const) {
      const chatHubFetch = vi.fn(async () => new Response(JSON.stringify({ success: true, action }), { status: 200 }));
      const env = makeEnv(chatHubFetch);
      const res = await callWorker(`/api/forum/posts/post_ann_1/${action}`, { amount: 100 }, TEST_MUSE_KEY, env);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(chatHubFetch).toHaveBeenCalledTimes(1);
    }
  });
});
