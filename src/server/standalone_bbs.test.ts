import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { forumRoutes } from './routes/forum';
import { fileDb } from './db/fileDb';
import { server as mainServer } from './index';

describe('MnB Gauntlet: Standalone BBS & Dual-Frontend Integration', () => {
  let server: any;

  beforeEach(() => {
    fileDb.reset();
    server = Fastify({ logger: false });
    server.register(forumRoutes);

    // Setup characters
    fileDb.saveCharacter({
      id: 'char_normal',
      userId: 'user_1',
      playerName: '普通冒險者',
      flags: {},
      silver: 1000,
      escrowSilver: 0
    } as any);

    fileDb.saveCharacter({
      id: 'char_stir_spy',
      userId: 'user_2',
      playerName: '反抗軍信使',
      flags: { stir_secret_unlocked: true },
      silver: 1000,
      escrowSilver: 0
    } as any);
  });

  describe('Slice 01: 11 Canon Boards & Sub-boards Model', () => {
    it('should return exactly 10 public boards with sub-boards for unauthenticated guest', async () => {
      const res = await server.inject({
        method: 'GET',
        url: '/api/forum/boards'
      });
      expect(res.statusCode).toBe(200);
      const data = JSON.parse(res.body);
      expect(data.boards.length).toBe(10);

      const boardIds = data.boards.map((b: any) => b.id);
      expect(boardIds).toContain('announcements');
      expect(boardIds).toContain('base_commissions');
      expect(boardIds).toContain('party_commissions');
      expect(boardIds).toContain('commission_config');
      expect(boardIds).not.toContain('stir_underground');

      // Check sub-boards for announcements
      const annBoard = data.boards.find((b: any) => b.id === 'announcements');
      expect(annBoard.subBoards).toBeDefined();
      expect(annBoard.subBoards.map((s: any) => s.name)).toEqual(['系統公告', '異常回報', '許願池']);

      // Check sub-boards for base_commissions
      const baseBoard = data.boards.find((b: any) => b.id === 'base_commissions');
      expect(baseBoard.subBoards).toBeDefined();
      expect(baseBoard.subBoards.map((s: any) => s.name)).toEqual(['聖都安迦羅', '希歐司綠洲', '森之城寨祈魯雅']);
    });

    it('should unveil stir_underground board when character has stir_secret_unlocked', async () => {
      const prevKeys = process.env.VALID_AGENT_KEYS;
      process.env.VALID_AGENT_KEYS = 'test_bbs_stir_key';
      try {
        const spy = fileDb.getCharacterById('char_stir_spy')!;
        spy.userId = 'agent_user_test_bbs_stir_key';
        fileDb.saveCharacter(spy);
        const res = await server.inject({
          method: 'GET',
          url: '/api/forum/boards',
          headers: { Authorization: 'Bearer test_bbs_stir_key' }
        });
        expect(res.statusCode).toBe(200);
        const data = JSON.parse(res.body);
        expect(data.boards.length).toBe(11);
        const stirBoard = data.boards.find((b: any) => b.id === 'stir_underground');
        expect(stirBoard).toBeDefined();
        expect(stirBoard.name).toBe('斯提爾');
      } finally {
        if (prevKeys === undefined) delete process.env.VALID_AGENT_KEYS;
        else process.env.VALID_AGENT_KEYS = prevKeys;
      }
    });

    it('should filter posts by subBoardId when requested', async () => {
      // 1. Create post with subBoardId ankala_city
      await server.inject({
        method: 'POST',
        url: '/api/forum/posts',
        payload: {
          boardId: 'base_commissions',
          subBoardId: 'ankala_city',
          authorId: 'char_normal',
          authorName: '普通冒險者',
          title: '[聖都] 下城區巡邏心得',
          content: '今日街道平靜。'
        }
      });

      // 2. Create post with subBoardId sios_oasis
      await server.inject({
        method: 'POST',
        url: '/api/forum/posts',
        payload: {
          boardId: 'base_commissions',
          subBoardId: 'sios_oasis',
          authorId: 'char_normal',
          authorName: '普通冒險者',
          title: '[綠洲] 喀喀里希湖水情',
          content: '湖畔聚落水位正常。'
        }
      });

      // 3. Query all posts under base_commissions
      const allRes = await server.inject({
        method: 'GET',
        url: '/api/forum/boards/base_commissions/posts'
      });
      const allPosts = JSON.parse(allRes.body).posts;
      expect(allPosts.length).toBe(2);

      // 4. Query only sios_oasis sub-board
      const filteredRes = await server.inject({
        method: 'GET',
        url: '/api/forum/boards/base_commissions/posts?subBoardId=sios_oasis'
      });
      const filteredPosts = JSON.parse(filteredRes.body).posts;
      expect(filteredPosts.length).toBe(1);
      expect(filteredPosts[0].title).toBe('[綠洲] 喀喀里希湖水情');
    });
  });

  describe('Slice 02: Mail-Based Refund Boundary on Auction Outbid', () => {
    it('should send refund mail to previous bidder and clear escrowSilver without wallet mutation', async () => {
      // 1. Create auction post
      const createRes = await server.inject({
        method: 'POST',
        url: '/api/forum/posts',
        payload: {
          boardId: 'auction_bids',
          authorId: 'char_normal',
          authorName: '普通冒險者',
          title: '[拍賣] 測試短劍',
          content: '起標 300 銀幣',
          postType: 'auction',
          startingBid: 300
        }
      });
      const post = JSON.parse(createRes.body).post;

      // 2. Setup Bidder 1 & Bidder 2
      fileDb.saveCharacter({
        id: 'char_bidder_1',
        userId: 'u1',
        playerName: '買家一號',
        silver: 1000,
        escrowSilver: 0
      } as any);

      fileDb.saveCharacter({
        id: 'char_bidder_2',
        userId: 'u2',
        playerName: '買家二號',
        silver: 1000,
        escrowSilver: 0
      } as any);

      // 3. Bidder 1 bids 400 silver
      await server.inject({
        method: 'POST',
        url: `/api/forum/posts/${post.id}/bid`,
        payload: {
          bidderId: 'char_bidder_1',
          bidderName: '買家一號',
          bidAmount: 400
        }
      });

      const b1AfterBid = fileDb.getCharacterById('char_bidder_1')!;
      expect(b1AfterBid.silver).toBe(600);
      expect(b1AfterBid.escrowSilver).toBe(400);

      // 4. Bidder 2 outbids with 600 silver
      const outbidRes = await server.inject({
        method: 'POST',
        url: `/api/forum/posts/${post.id}/bid`,
        payload: {
          bidderId: 'char_bidder_2',
          bidderName: '買家二號',
          bidAmount: 600
        }
      });
      expect(outbidRes.statusCode).toBe(200);

      // 5. Verify Bidder 1 wallet is NOT directly mutated (silver stays 600)
      const b1AfterOutbid = fileDb.getCharacterById('char_bidder_1')!;
      expect(b1AfterOutbid.silver).toBe(600);
      expect(b1AfterOutbid.escrowSilver).toBe(0);

      // 6. Verify Bidder 1 received system refund mail with 400 silver
      const mails = fileDb.getMailsForCharacter('char_bidder_1');
      expect(mails.length).toBe(1);
      expect(mails[0].title).toBe('[拍賣所退款] 競標出價已退還');
      expect(mails[0].rewardSilver).toBe(400);
    });
  });

  describe('Slice 03: Standalone Web BBS HTTP Route', () => {
    it('should serve bbs.html on GET /bbs with 200 and text/html', async () => {
      const res = await mainServer.inject({
        method: 'GET',
        url: '/bbs'
      });
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toContain('text/html');
      expect(res.body).toContain('[TAGAZE BBS 冒險者公會看板系統]');
    });

    it('should serve bbs.html on GET /forum alias with 200', async () => {
      const res = await mainServer.inject({
        method: 'GET',
        url: '/forum'
      });
      expect(res.statusCode).toBe(200);
      expect(res.headers['content-type']).toContain('text/html');
      expect(res.body).toContain('[TAGAZE BBS 冒險者公會看板系統]');
    });
  });
});
