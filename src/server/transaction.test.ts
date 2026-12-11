import { describe, it, expect, beforeEach } from 'vitest';
import { db, resetDatabase } from './db/inMemoryDb';
import { TransactionManager } from './db/transactionManager';
import { createCharacter } from '../domain/character/character';

describe('TransactionManager Concurrency & Anti-Duplication Tests', () => {
  beforeEach(() => {
    resetDatabase();
  });

  it('should atomically transfer silver between characters', async () => {
    const charA = createCharacter('玩家甲', 'human', 'noble');
    charA.id = 'char_a';
    charA.silver = 1000;

    const charB = createCharacter('玩家乙', 'half_elf', 'commoner');
    charB.id = 'char_b';
    charB.silver = 200;

    db.characters.set('char_a', charA);
    db.characters.set('char_b', charB);

    const res = await TransactionManager.transferSilverAndItems('char_a', 'char_b', 300);
    expect(res.success).toBe(true);
    expect(charA.silver).toBe(700);
    expect(charB.silver).toBe(500);
  });

  it('should block double-spend when simultaneous transfers exceed balance', async () => {
    const charA = createCharacter('買家A', 'human', 'noble');
    charA.id = 'char_a';
    charA.silver = 500; // Only has 500

    const charB = createCharacter('賣家B', 'human', 'commoner');
    charB.id = 'char_b';
    charB.silver = 0;

    db.characters.set('char_a', charA);
    db.characters.set('char_b', charB);

    // Attempt 5 simultaneous 300-silver transfers (only 1 can succeed since 300 * 2 = 600 > 500)
    const promises = Array.from({ length: 5 }).map(() =>
      TransactionManager.transferSilverAndItems('char_a', 'char_b', 300)
    );

    const results = await Promise.all(promises);
    const successfulCount = results.filter((r) => r.success).length;

    expect(successfulCount).toBe(1);
    expect(charA.silver).toBe(200);
    expect(charB.silver).toBe(300);
  });

  it('should prevent double-claiming mail attachments under high concurrent requests', async () => {
    const char = createCharacter('領獎者', 'human', 'noble');
    char.id = 'char_c';
    char.silver = 100;

    db.characters.set('char_c', char);

    db.mails.set('char_c', [
      {
        id: 'mail_reward_01',
        characterId: 'char_c',
        title: '每日登入獎勵',
        content: '附贈 500 銀幣',
        rewardSilver: 500,
        isRead: true,
        isClaimed: false,
        createdAt: new Date().toISOString()
      }
    ]);

    // Fire 10 concurrent claim requests for the exact same mail ID
    const promises = Array.from({ length: 10 }).map(() =>
      TransactionManager.claimMailRewardAtomic('char_c', 'mail_reward_01')
    );

    const results = await Promise.all(promises);
    const successCount = results.filter((r) => r.success).length;
    const failCount = results.filter((r) => !r.success).length;

    expect(successCount).toBe(1);
    expect(failCount).toBe(9);
    // Silver should only be credited ONCE: 100 + 500 = 600
    expect(char.silver).toBe(600);
  });

  it('should correctly lock escrow and refund on outbid', async () => {
    const bidderA = createCharacter('投標者A', 'human', 'noble');
    bidderA.id = 'bidder_a';
    bidderA.silver = 1000;

    db.characters.set('bidder_a', bidderA);

    // 1. Lock 400 silver in escrow
    const lockRes = await TransactionManager.lockEscrowBid('bidder_a', 'post_sword', 400);
    expect(lockRes.success).toBe(true);
    expect(bidderA.silver).toBe(600);

    // 2. Outbid occurs -> Refund 400 silver
    const refundRes = await TransactionManager.refundEscrowBid('bidder_a', 400);
    expect(refundRes.success).toBe(true);
    expect(bidderA.silver).toBe(1000);
  });
});
