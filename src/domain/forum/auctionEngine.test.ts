import { describe, it, expect } from 'vitest';
import { AuctionEngine } from './auctionEngine';

describe('AuctionEngine BBS Trade & Escrow Tests', () => {
  it('should accurately parse structured BBS trade tags', () => {
    const postContent = '大家好，我在第 2 區挖到了多餘的裝備：\n[出售: 鐵製長劍+1] [一口價: 500 銀幣] [數量: 2]';
    const meta = AuctionEngine.parseMetadata(postContent);

    expect(meta.isTradeListing).toBe(true);
    expect(meta.isAuction).toBe(false);
    expect(meta.itemName).toBe('鐵製長劍+1');
    expect(meta.priceSilver).toBe(500);
    expect(meta.quantity).toBe(2);
  });

  it('should accurately parse BBS auction bidding tags', () => {
    const postContent = '拍賣稀有古代遺物：\n[競標: 遠古守護之戒] [起標價: 1000 銀幣] [截止時間: 2026-08-20T12:00:00.000Z]';
    const meta = AuctionEngine.parseMetadata(postContent);

    expect(meta.isAuction).toBe(true);
    expect(meta.itemName).toBe('遠古守護之戒');
    expect(meta.priceSilver).toBe(1000);
    expect(meta.currentHighBid).toBe(1000);
    expect(meta.expiresAt).toBe('2026-08-20T12:00:00.000Z');
  });

  it('should manage bids, outbid refunds, and anti-sniping soft close', () => {
    const postContent = '[競標: 秘銀法杖] [起標價: 500 銀幣] [截止時間: 2026-08-20T12:00:00.000Z]';
    const meta = AuctionEngine.parseMetadata(postContent);

    const baseTime = new Date('2026-08-20T11:50:00.000Z'); // 10 mins before expiry

    // 1. Bidder A places initial bid 500
    const bidA = AuctionEngine.evaluateBid(meta, 'bidder_a', '玩家A', 500, baseTime);
    expect(bidA.success).toBe(true);
    expect(bidA.outbidPlayer).toBeUndefined();
    expect(meta.highBidderId).toBe('bidder_a');

    // 2. Bidder B outbids with 600 -> should refund Bidder A 500
    const bidB = AuctionEngine.evaluateBid(meta, 'bidder_b', '玩家B', 600, baseTime);
    expect(bidB.success).toBe(true);
    expect(bidB.outbidPlayer).toBeDefined();
    expect(bidB.outbidPlayer?.characterId).toBe('bidder_a');
    expect(bidB.outbidPlayer?.refundAmount).toBe(500);
    expect(meta.highBidderId).toBe('bidder_b');
    expect(meta.currentHighBid).toBe(600);

    // 3. Anti-sniping: Bidder C places bid in the final 30 seconds (11:59:35)
    const snipeTime = new Date('2026-08-20T11:59:35.000Z');
    const bidC = AuctionEngine.evaluateBid(meta, 'bidder_c', '玩家C', 700, snipeTime);
    expect(bidC.success).toBe(true);
    expect(bidC.isSnipingExtended).toBe(true);
    // Expiry should extend by 1 minute (12:01:00)
    expect(new Date(bidC.newExpiresAt!).toISOString()).toBe('2026-08-20T12:01:00.000Z');
    expect(bidC.outbidPlayer?.characterId).toBe('bidder_b');
    expect(bidC.outbidPlayer?.refundAmount).toBe(600);
  });

  it('should settle finished auction with 3% fee calculation', () => {
    const postContent = '[競標: 龍鱗之盾] [起標價: 1000 銀幣]';
    const meta = AuctionEngine.parseMetadata(postContent);
    meta.currentHighBid = 2000;
    meta.highBidderId = 'winner_char';

    const settlement = AuctionEngine.settleAuction(meta, 'seller_char');
    expect(settlement.isSettled).toBe(true);
    expect(settlement.winnerId).toBe('winner_char');
    expect(settlement.winningBid).toBe(2000);
    expect(settlement.taxDeducted).toBe(60); // 3% of 2000 = 60
    expect(settlement.netSilverToSeller).toBe(1940);
  });
});
