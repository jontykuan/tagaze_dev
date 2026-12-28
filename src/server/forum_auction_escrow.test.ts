import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { forumRoutes } from './routes/forum';
import { fileDb } from './db/fileDb';

describe('BBS Forum, Stir Key Guard & Auction Escrow Test Suite', () => {
  let server: any;

  beforeEach(() => {
    fileDb.reset();
    server = Fastify({ logger: false });
    server.register(forumRoutes);

    // Explicitly setup test characters
    fileDb.saveCharacter({
      id: 'char_tester_1',
      userId: 'user_tester_1',
      playerName: '艾爾文',
      flags: { stir_secret_unlocked: true },
      silver: 1000
    } as any);

    fileDb.saveCharacter({
      id: 'char_tester_2',
      userId: 'user_tester_2',
      playerName: '布蘭德',
      flags: {},
      silver: 1000
    } as any);

    fileDb.saveCharacter({
      id: 'char_tester_3',
      userId: 'user_tester_3',
      playerName: '席琳娜',
      flags: {},
      silver: 1000
    } as any);

    fileDb.saveCharacter({
      id: 'char_tester_4',
      userId: 'user_tester_4',
      playerName: '達爾文',
      flags: {},
      silver: 1000
    } as any);
  });

  it('1. blocks characters without Stir Key from reading Stir Underground board', async () => {
    // Tester 2 does not have Stir key
    const res = await server.inject({
      method: 'GET',
      url: '/api/forum/boards/stir_underground/posts?characterId=char_tester_2'
    });

    expect(res.statusCode).toBe(404);
    const body = JSON.parse(res.body);
    expect(body.error).toBe('Not Found');
  });

  it('2. allows characters with Stir Key to read Stir Underground board', async () => {
    // Tester 1 has Stir key unlocked (authenticated via Bearer token per cover26)
    const prevKeys = process.env.VALID_AGENT_KEYS;
    process.env.VALID_AGENT_KEYS = 'test_escrow_stir_key';
    try {
      const c1 = fileDb.getCharacterById('char_tester_1')!;
      c1.userId = 'agent_user_test_escrow_stir_key';
      fileDb.saveCharacter(c1);
      const res = await server.inject({
        method: 'GET',
        url: '/api/forum/boards/stir_underground/posts',
        headers: { Authorization: 'Bearer test_escrow_stir_key' }
      });

      expect(res.statusCode).toBe(200);
      const body = JSON.parse(res.body);
      expect(body.posts.length).toBeGreaterThan(0);
      expect(body.posts[0].title).toContain('機密');
    } finally {
      if (prevKeys === undefined) delete process.env.VALID_AGENT_KEYS;
      else process.env.VALID_AGENT_KEYS = prevKeys;
    }
  });

  it('3. rejects auction bid if bidder has insufficient silver', async () => {
    fileDb.saveCharacter({
      id: 'char_tester_3',
      userId: 'user_tester_3',
      playerName: '席琳娜',
      flags: {},
      silver: 100
    } as any);

    const res = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_auction_1/bid',
      payload: {
        bidderId: 'char_tester_3',
        bidderName: '席琳娜',
        bidAmount: 500
      }
    });

    expect(res.statusCode).toBe(400);
    const body = JSON.parse(res.body);
    expect(body.error).toBe('Insufficient Funds');
  });

  it('4. escrows silver upon valid bid and refunds previous bidder when outbid', async () => {
    // Tester 3 bids 400 silver (start 300)
    fileDb.saveCharacter({
      id: 'char_tester_3',
      userId: 'user_tester_3',
      playerName: '席琳娜',
      flags: {},
      silver: 1000
    } as any);

    const res1 = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_auction_1/bid',
      payload: {
        bidderId: 'char_tester_3',
        bidderName: '席琳娜',
        bidAmount: 400
      }
    });
    expect(res1.statusCode).toBe(200);

    // Tester 3 silver is frozen (1000 - 400 = 600)
    const updatedChar3 = fileDb.getCharacterById('char_tester_3')!;
    expect(updatedChar3.silver).toBe(600);
    expect(updatedChar3.escrowSilver).toBe(400);

    // Tester 4 outbids with 500 silver
    const char4 = fileDb.getCharacterById('char_tester_4')!;
    char4.silver = 1200;
    fileDb.saveCharacter(char4);

    const res2 = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_auction_1/bid',
      payload: {
        bidderId: 'char_tester_4',
        bidderName: '達爾文',
        bidAmount: 500
      }
    });
    expect(res2.statusCode).toBe(200);

    // Tester 4 silver is frozen (1200 - 500 = 700)
    const updatedChar4 = fileDb.getCharacterById('char_tester_4')!;
    expect(updatedChar4.silver).toBe(700);
    expect(updatedChar4.escrowSilver).toBe(500);

    // Tester 3 escrow is cleared and refunded via system mail! (Section 10.3 Mail Refund Invariant)
    const refundedChar3 = fileDb.getCharacterById('char_tester_3')!;
    expect(refundedChar3.silver).toBe(600); // Wallet unchanged to prevent concurrent overwrite
    expect(refundedChar3.escrowSilver).toBe(0);

    const mails = fileDb.getMailsForCharacter('char_tester_3');
    expect(mails.length).toBeGreaterThan(0);
    const refundMail = mails.find((m) => m.title.includes('退款'));
    expect(refundMail).toBeDefined();
    expect(refundMail?.rewardSilver).toBe(400);
  });

  it('5. concludes auction: transfers silver to seller and dispatches item mail to winner', async () => {
    fileDb.createPost({
      id: 'post_auction_settle',
      boardId: 'auction_bids',
      authorId: 'char_tester_2',
      authorName: '布蘭德',
      title: '[拍賣] 測試野戰短劍',
      content: '測試專用',
      postType: 'auction',
      pushCount: 0,
      booCount: 0,
      reputationRequired: 0,
      auctionItemId: 'weapon_iron_sword',
      auctionItemName: '精鍛野戰短劍',
      startingBid: 300,
      currentHighestBid: 300,
      isLocked: false,
      createdAt: new Date().toISOString()
    });

    // Set up bid: Tester 4 bids 600
    const char4 = fileDb.getCharacterById('char_tester_4')!;
    char4.silver = 1000;
    fileDb.saveCharacter(char4);

    await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_auction_settle/bid',
      payload: {
        bidderId: 'char_tester_4',
        bidderName: '達爾文',
        bidAmount: 600
      }
    });

    const sellerBefore = fileDb.getCharacterById('char_tester_2')!;
    const sellerSilverBefore = sellerBefore.silver || 0;

    // Seller (char_tester_2) settles auction
    const res = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_auction_settle/settle',
      payload: {
        sellerId: 'char_tester_2'
      }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.success).toBe(true);
    expect(body.finalAmount).toBe(600);

    // Seller received 600 silver
    const sellerAfter = fileDb.getCharacterById('char_tester_2')!;
    expect(sellerAfter.silver).toBe(sellerSilverBefore + 600);

    // Winner (Tester 4) received mail with item
    const mails = fileDb.getMailsForCharacter('char_tester_4');
    expect(mails.length).toBeGreaterThan(0);
    expect(mails[0].title).toContain('拍賣得標');
    expect(mails[0].rewardItemId).toBe('weapon_iron_sword');
  });
});
