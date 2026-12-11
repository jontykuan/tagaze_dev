import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { forumRoutes } from './forum';
import { fileDb } from '../db/fileDb';

describe('Slice 02 & 03: Auction Escrow, Buyout & Settlement Specification', () => {
  let server: any;

  beforeEach(() => {
    fileDb.reset();
    server = Fastify({ logger: false });
    server.register(forumRoutes);

    // Setup seller and buyer characters
    fileDb.saveCharacter({
      id: 'char_seller',
      userId: 'user_seller',
      playerName: '賣家阿福',
      flags: {},
      silver: 100
    } as any);

    fileDb.saveCharacter({
      id: 'char_buyer',
      userId: 'user_buyer',
      playerName: '買家小李',
      flags: {},
      silver: 2000
    } as any);
  });

  it('should support instant buyout, deduct buyer silver, send item mail, and pay seller', async () => {
    // 1. Create auction post with buyoutPrice 800
    const createRes = await server.inject({
      method: 'POST',
      url: '/api/forum/posts',
      payload: {
        boardId: 'auction_bids',
        authorId: 'char_seller',
        authorName: '賣家阿福',
        title: '[拍賣] 精鍛短劍 (可直購)',
        content: '急售換銀幣！',
        postType: 'auction',
        startingBid: 300,
        buyoutPrice: 800,
        auctionItemId: 'weapon_iron_sword',
        auctionItemName: '精鍛野戰短劍'
      }
    });
    expect(createRes.statusCode).toBe(200);
    const post = JSON.parse(createRes.body).post;
    expect(post.buyoutPrice).toBe(800);

    // 2. Buyer triggers buyout
    const buyoutRes = await server.inject({
      method: 'POST',
      url: `/api/forum/posts/${post.id}/buyout`,
      payload: {
        buyerId: 'char_buyer',
        buyerName: '買家小李'
      }
    });
    expect(buyoutRes.statusCode).toBe(200);
    const buyoutResult = JSON.parse(buyoutRes.body);
    expect(buyoutResult.success).toBe(true);

    // 3. Verify buyer silver deducted (2000 - 800 = 1200)
    const updatedBuyer = fileDb.getCharacterById('char_buyer')!;
    expect(updatedBuyer.silver).toBe(1200);

    // 4. Verify seller received silver (100 + 800 = 900)
    const updatedSeller = fileDb.getCharacterById('char_seller')!;
    expect(updatedSeller.silver).toBe(900);

    // 5. Verify mail sent to buyer with weapon attachment
    const buyerMails = fileDb.getMailsForCharacter('char_buyer');
    expect(buyerMails.length).toBeGreaterThan(0);
    const itemMail = buyerMails.find(m => m.rewardItemId === 'weapon_iron_sword');
    expect(itemMail).toBeDefined();
    expect(itemMail?.title).toContain('拍賣得標');
  });
  it('should reject bids with non-existent bidderId with HTTP 404', async () => {
    // 1. Create auction
    const createRes = await server.inject({
      method: 'POST',
      url: '/api/forum/posts',
      payload: {
        boardId: 'auction_bids',
        authorId: 'char_seller',
        authorName: '賣家阿福',
        title: '[拍賣] 測試防幽靈出價',
        content: '拍賣中',
        postType: 'auction',
        startingBid: 100
      }
    });
    const post = JSON.parse(createRes.body).post;

    // 2. Ghost bid
    const bidRes = await server.inject({
      method: 'POST',
      url: `/api/forum/posts/${post.id}/bid`,
      payload: {
        bidderId: 'ghost_non_existent',
        bidderName: '幽靈',
        bidAmount: 500
      }
    });
    expect(bidRes.statusCode).toBe(404);
  });

  it('should deduct item from seller inventory upon auction creation', async () => {
    fileDb.saveCharacter({
      id: 'char_has_item',
      userId: 'user_item',
      playerName: '持有者',
      silver: 100,
      inventory: ['WP01001', 'AR01001']
    } as any);

    const res = await server.inject({
      method: 'POST',
      url: '/api/forum/posts',
      payload: {
        boardId: 'auction_bids',
        authorId: 'char_has_item',
        authorName: '持有者',
        title: '[拍賣] 實體裝備上架',
        content: '正常賣出',
        postType: 'auction',
        startingBid: 200,
        auctionItemId: 'WP01001'
      }
    });
    expect(res.statusCode).toBe(200);

    const updated = fileDb.getCharacterById('char_has_item')!;
    expect(updated.inventory).toEqual(['AR01001']);
  });
});