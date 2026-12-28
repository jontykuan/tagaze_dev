import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import worker from '../../src/worker';
import { D1Store } from '../../src/server/db/d1Store';
import type { StoredCharacter, StoredPost } from '../../src/server/db/fileDb';

const TEST_SECRET = 'auction-listing-circulation-secret';
const TEST_MUSE_KEY = 'muse-test-key-11b';

function makeEnv(): any {
  return {
    DB: {} as any,
    AUTH_SECRET: TEST_SECRET,
    AUTH_SALT: 'auction-listing-circulation-salt',
    VALID_AGENT_KEYS: TEST_MUSE_KEY,
  };
}

async function postForum(body: Record<string, unknown>): Promise<{ status: number; body: any }> {
  const req = new Request('https://example.test/api/forum/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${TEST_MUSE_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const res = await worker.fetch(req, makeEnv(), {} as any);
  return { status: res.status, body: await res.json() };
}

describe('Auction Listing Circulation Checkpoint (11b)', () => {
  let seller: StoredCharacter;
  let posts: StoredPost[];
  let saveCharacterSpy: ReturnType<typeof vi.spyOn>;
  let createPostSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    seller = {
      id: 'char_seller_11b',
      name: '拍賣測試冒險者',
      inventory: ['CS99001', 'WP01001'],
    } as unknown as StoredCharacter;
    posts = [];

    vi.spyOn(D1Store.prototype, 'getMusePairingByMuseId').mockResolvedValue({
      id: 'agent_user_muse_11b',
      ownerUserId: 'user_owner_11b',
      tokenHash: 'hash',
      characterId: seller.id,
      createdAt: '2026-12-13T00:00:00.000Z',
    });
    vi.spyOn(D1Store.prototype, 'getCharacterById').mockImplementation(async (id: string) =>
      id === seller.id ? seller : undefined
    );
    vi.spyOn(D1Store.prototype, 'getCompletedActs').mockResolvedValue([]);
    vi.spyOn(D1Store.prototype, 'getCharactersForUser').mockResolvedValue([seller]);
    saveCharacterSpy = vi.spyOn(D1Store.prototype, 'saveCharacter').mockResolvedValue(undefined);
    createPostSpy = vi.spyOn(D1Store.prototype, 'createPost').mockImplementation(async (post: StoredPost) => {
      posts.push(post);
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rejects non-auctionable CS99001 with 403 ITEM_CIRCULATION_FORBIDDEN and preserves inventory', async () => {
    const res = await postForum({
      boardId: 'trade_auction',
      postType: 'auction',
      title: '拍賣海寧根之淚',
      content: '測試上架非流通物品',
      auctionItemId: 'CS99001',
      startingBid: 100,
    });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('ITEM_CIRCULATION_FORBIDDEN');
    expect(seller.inventory).toEqual(['CS99001', 'WP01001']);
    expect(saveCharacterSpy).not.toHaveBeenCalled();
    expect(createPostSpy).not.toHaveBeenCalled();
  });

  it('allows auctionable WP01001 (auctionable undefined defaults to true) and deducts from inventory', async () => {
    const res = await postForum({
      boardId: 'trade_auction',
      postType: 'auction',
      title: '拍賣新兵短劍',
      content: '測試上架可流通裝備',
      auctionItemId: 'WP01001',
      startingBid: 50,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(seller.inventory).toEqual(['CS99001']);
    expect(saveCharacterSpy).toHaveBeenCalledTimes(1);
    expect(createPostSpy).toHaveBeenCalledTimes(1);
  });
});
