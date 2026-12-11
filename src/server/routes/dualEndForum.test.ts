import { describe, it, expect, beforeEach } from 'vitest';
import { server } from '../index';
import { fileDb } from '../db/fileDb';
import { resetSsoTicketStore } from '../../domain/auth/ssoTicketService';

describe('Dual-End Forum Cross-End Consistency Suite', () => {
  beforeEach(() => {
    fileDb.reset();
    resetSsoTicketStore();
  });

  it('verifies that a post created via Web BBS is queryable via Game Forum Board API', async () => {
    const user = fileDb.createUser('bbs_author@tagaze.internal', 'pwd');
    const char = {
      id: 'char_dual_1',
      userId: user.id,
      playerName: '遊俠疾風',
      race: 'human' as const,
      gender: 'male' as const,
      level: 5,
      exp: 100,
      silver: 500,
      stats: { str: 10, dex: 15, agi: 14, int: 8, vit: 10, spr: 8, luk: 10 },
      learnedSkills: [],
      equippedSkills: [],
      inventory: [],
      pouchSlots: ['', ''] as [string, string]
    };
    fileDb.saveCharacter(char as any);

    // 1. Web BBS creates a post
    const postRes = await server.inject({
      method: 'POST',
      url: '/api/forum/posts',
      payload: {
        boardId: 'announcements',
        authorId: char.id,
        authorName: char.playerName,
        title: '[情報] 迷霧荒野資源點回報',
        content: '在南側巨石邊緣發現露天銅礦脈，需自備採掘鎬。',
        postType: 'general'
      }
    });

    expect(postRes.statusCode).toBe(200);
    const postData = JSON.parse(postRes.payload);
    expect(postData.success).toBe(true);
    expect(postData.post.id).toBeDefined();

    // 2. Game client queries the board
    const queryRes = await server.inject({
      method: 'GET',
      url: '/api/forum/boards/announcements/posts'
    });

    expect(queryRes.statusCode).toBe(200);
    const queryData = JSON.parse(queryRes.payload);
    const matched = queryData.posts.find((p: any) => p.id === postData.post.id);
    expect(matched).toBeDefined();
    expect(matched.authorName).toBe('遊俠疾風');
    expect(matched.title).toBe('[情報] 迷霧荒野資源點回報');
  });

  it('verifies like/push and reply consistency across dual ends', async () => {
    const user = fileDb.createUser('bbs_tester@tagaze.internal', 'pwd');
    const char = {
      id: 'char_dual_2',
      userId: user.id,
      playerName: '重裝泰坦',
      race: 'dwarf' as const,
      gender: 'male' as const,
      level: 10,
      exp: 500,
      silver: 1000,
      stats: { str: 18, dex: 8, agi: 6, int: 8, vit: 18, spr: 10, luk: 8 },
      learnedSkills: [],
      equippedSkills: [],
      inventory: [],
      pouchSlots: ['', ''] as [string, string]
    };
    fileDb.saveCharacter(char as any);

    // Create post
    const postRes = await server.inject({
      method: 'POST',
      url: '/api/forum/posts',
      payload: {
        boardId: 'announcements',
        authorId: char.id,
        authorName: char.playerName,
        title: '[攻略] 防禦裝備鍛造評估',
        content: '重裝甲在正面衝突時效益最佳。',
        postType: 'guide'
      }
    });
    const postId = JSON.parse(postRes.payload).post.id;

    // Push post from game client
    const pushRes = await server.inject({
      method: 'POST',
      url: `/api/forum/posts/${postId}/vote`,
      payload: { type: 'push' }
    });
    expect(pushRes.statusCode).toBe(200);
    const pushData = JSON.parse(pushRes.payload);
    expect(pushData.pushCount).toBeGreaterThan(0);

    // Reply to post from web BBS
    const replyRes = await server.inject({
      method: 'POST',
      url: `/api/forum/posts/${postId}/reply`,
      payload: {
        authorId: char.id,
        authorName: char.playerName,
        content: '感謝分享，已經備齊鐵礦石。'
      }
    });
    expect(replyRes.statusCode).toBe(200);
    const replyData = JSON.parse(replyRes.payload);
    expect(replyData.success).toBe(true);

    // Verify detail
    const detailRes = await server.inject({
      method: 'GET',
      url: `/api/forum/posts/${postId}`
    });
    expect(detailRes.statusCode).toBe(200);
    const detailData = JSON.parse(detailRes.payload);
    expect(detailData.post.pushCount).toBe(pushData.pushCount);
    expect(detailData.replies.length).toBe(1);
    expect(detailData.replies[0].content).toBe('感謝分享，已經備齊鐵礦石。');
  });

  it('verifies auction escrow bid consistency across dual ends', async () => {
    const userA = fileDb.createUser('seller@tagaze.internal', 'pwd');
    const seller = {
      id: 'char_seller',
      userId: userA.id,
      playerName: '武器匠老漢',
      race: 'dwarf' as const,
      gender: 'male' as const,
      level: 12,
      exp: 1000,
      silver: 100,
      stats: { str: 15, dex: 10, agi: 8, int: 8, vit: 15, spr: 8, luk: 8 },
      learnedSkills: [],
      equippedSkills: [],
      inventory: [],
      pouchSlots: ['', ''] as [string, string]
    };
    fileDb.saveCharacter(seller as any);

    const userB = fileDb.createUser('bidder@tagaze.internal', 'pwd');
    const bidder = {
      id: 'char_bidder',
      userId: userB.id,
      playerName: '精靈射手蘭斯',
      race: 'elf' as const,
      gender: 'male' as const,
      level: 8,
      exp: 400,
      silver: 800,
      stats: { str: 8, dex: 18, agi: 14, int: 10, vit: 8, spr: 10, luk: 12 },
      learnedSkills: [],
      equippedSkills: [],
      inventory: [],
      pouchSlots: ['', ''] as [string, string]
    };
    fileDb.saveCharacter(bidder as any);

    // Create auction thread
    const postRes = await server.inject({
      method: 'POST',
      url: '/api/forum/posts',
      payload: {
        boardId: 'auction_bids',
        authorId: seller.id,
        authorName: seller.playerName,
        title: '[拍賣] 精鍛野戰短劍',
        content: '起標價 300 銀幣，鋒利度絕佳。',
        postType: 'auction',
        startingBid: 300,
        auctionItemName: '精鍛野戰短劍'
      }
    });
    const postId = JSON.parse(postRes.payload).post.id;

    // Bid from bidder
    const bidRes = await server.inject({
      method: 'POST',
      url: `/api/forum/posts/${postId}/bid`,
      payload: {
        bidderId: bidder.id,
        bidderName: bidder.playerName,
        bidAmount: 350
      }
    });

    expect(bidRes.statusCode).toBe(200);
    const bidData = JSON.parse(bidRes.payload);
    expect(bidData.success).toBe(true);

    // Check bidder silver deducted
    const updatedBidder = fileDb.getCharacterById(bidder.id);
    expect(updatedBidder?.silver).toBe(800 - 350);

    // Verify detail reflects highest bid
    const detailRes = await server.inject({
      method: 'GET',
      url: `/api/forum/posts/${postId}`
    });
    const detailData = JSON.parse(detailRes.payload);
    expect(detailData.post.currentHighestBid).toBe(350);
    expect(detailData.post.highestBidderId).toBe(bidder.id);
  });
});
