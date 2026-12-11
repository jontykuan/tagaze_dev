import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { forumRoutes } from './forum';
import { fileDb, StoredPost, StoredCharacter } from '../db/fileDb';
import { gameDataRepo } from '../db/repository';

describe('NPC Auction Settle and Mail Pickup Pipeline', () => {
  let server: any;

  beforeEach(async () => {
    fileDb.reset();
    server = Fastify();
    await server.register(forumRoutes);
  });

  it('allows winner of NPC auction to settle, receive mail, and claim item into inventory', async () => {
    // 1. Setup bidder character
    const bidder: StoredCharacter = {
      id: 'char_test_bidder',
      userId: 'user_tester_1',
      name: '測試買家',
      silver: 1000,
      escrowSilver: 0,
      skills: {},
      inventory: [],
      equippedItems: []
    } as any;
    fileDb.saveCharacter(bidder);

    // 2. Setup NPC auction post
    const npcPost: StoredPost = {
      id: 'post_npc_auc_test',
      boardId: 'auction_bids',
      authorId: 'char_foca',
      authorName: '佛卡',
      title: '[拍賣] 精鍛野戰短劍 (起標 300 銀幣)',
      content: '佛卡鍛造的精良短劍',
      postType: 'auction',
      pushCount: 0,
      booCount: 0,
      reputationRequired: 0,
      auctionItemId: 'WP01101',
      auctionItemName: '精鍛野戰短劍',
      startingBid: 300,
      currentHighestBid: 300,
      isLocked: false,
      createdAt: new Date().toISOString()
    };
    fileDb.createPost(npcPost);

    // 3. Bid on auction: first bid 320
    const bidRes1 = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_npc_auc_test/bid',
      payload: {
        bidderId: 'char_test_bidder',
        bidderName: '測試買家',
        bidAmount: 320
      }
    });
    expect(bidRes1.statusCode).toBe(200);

    const bAfter1 = fileDb.getCharacterById('char_test_bidder')!;
    expect(bAfter1.silver).toBe(680);
    expect(bAfter1.escrowSilver).toBe(320);

    // 4. Same bidder raises bid to 350 (should deduct 30 more, not 350)
    const bidRes2 = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_npc_auc_test/bid',
      payload: {
        bidderId: 'char_test_bidder',
        bidderName: '測試買家',
        bidAmount: 350
      }
    });
    expect(bidRes2.statusCode).toBe(200);

    const bAfter2 = fileDb.getCharacterById('char_test_bidder')!;
    expect(bAfter2.silver).toBe(650);
    expect(bAfter2.escrowSilver).toBe(350);

    // 5. Unauthorized character attempts to settle NPC post -> 403
    const strangerSettle = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_npc_auc_test/settle',
      payload: {
        sellerId: 'char_stranger'
      }
    });
    expect(strangerSettle.statusCode).toBe(403);

    // 6. Winner settles NPC auction
    const winnerSettle = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_npc_auc_test/settle',
      payload: {
        sellerId: 'char_test_bidder'
      }
    });
    expect(winnerSettle.statusCode).toBe(200);
    const settleData = JSON.parse(winnerSettle.payload);
    expect(settleData.success).toBe(true);
    expect(settleData.winnerId).toBe('char_test_bidder');
    expect(settleData.finalAmount).toBe(350);

    // Escrow is released
    const bAfterSettle = fileDb.getCharacterById('char_test_bidder')!;
    expect(bAfterSettle.escrowSilver).toBe(0);

    // 7. Check mails via repository bridge
    const mails = await gameDataRepo.getMailsForCharacter('char_test_bidder');
    const auctionMail = mails.find(m => m.mail.attachedItemId === 'WP01101' || m.mail.subject?.includes('拍賣得標憑證'));
    expect(auctionMail).toBeDefined();
    expect(auctionMail!.isClaimed).toBe(false);

    // 8. Claim mail reward
    const claimRes = await gameDataRepo.claimMailReward('char_test_bidder', auctionMail!.id);
    expect(claimRes.success).toBe(true);
    expect(claimRes.items).toContain('WP01101');

    // Item is in inventory
    const inv = await gameDataRepo.getCharacterInventory('char_test_bidder');
    expect(inv.some(i => i.itemId === 'WP01101')).toBe(true);
  });
});
