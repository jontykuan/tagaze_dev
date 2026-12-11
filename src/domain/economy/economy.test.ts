import { describe, it, expect } from 'vitest';
import {
  createWallet,
  sendSilverMail,
  createAuctionListing,
  placeBid,
  executeAuctionTrade
} from './economy';

describe('Economy, Reputation & Auction House (Issue 8)', () => {
  it('should initialize a wallet with silver, reputation, and gold currencies', () => {
    const wallet = createWallet(5000, 100, 0);
    expect(wallet.silver).toBe(5000);
    expect(wallet.reputation).toBe(100);
    expect(wallet.gold).toBe(0);
  });

  it('should enforce single mail cap (<= 10000 silver) and daily limit (<= 50000 silver/day)', () => {
    let senderWallet = createWallet(60000, 100, 0);
    let receiverWallet = createWallet(0, 0, 0);
    let tracker = { date: '2026-08-07', totalSilverSentToday: 45000 };

    // Attempting to send 15000 silver in a single mail (Exceeds single mail 10000 cap)
    expect(() =>
      sendSilverMail(senderWallet, receiverWallet, tracker, 15000)
    ).toThrowError(/Single mail silver amount cannot exceed 10,000 silver/);

    // Attempting to send 8000 silver when today's total is 45000 (45000 + 8000 = 53000 > 50000 limit)
    expect(() =>
      sendSilverMail(senderWallet, receiverWallet, tracker, 8000)
    ).toThrowError(/Daily outgoing silver limit of 50,000 silver reached/);

    // Valid mail transfer (5000 silver)
    const result = sendSilverMail(senderWallet, receiverWallet, tracker, 5000);
    expect(result.senderWallet.silver).toBe(55000);
    expect(result.tracker.totalSilverSentToday).toBe(50000);
    expect(result.mail.silverAmount).toBe(5000);
  });

  it('should allow listing items on the Forum Auction House (拍賣場) and placing bids', () => {
    const listing = createAuctionListing('char_seller', '高純度赤雪草 x 10', 800);
    expect(listing.title).toBe('高純度赤雪草 x 10');
    expect(listing.buyoutPrice).toBe(800);
    expect(listing.status).toBe('active');

    const updatedListing = placeBid(listing, 'char_bidder', 500);
    expect(updatedListing.currentBid).toBe(500);
    expect(updatedListing.highestBidderId).toBe('char_bidder');
  });

  it('should safely execute auction house trade upon buyout purchase', () => {
    const listing = createAuctionListing('char_seller', '鋼鐵護肩', 1200);
    let buyerWallet = createWallet(2000, 50, 0);
    let sellerWallet = createWallet(100, 50, 0);

    const tradeResult = executeAuctionTrade(listing, buyerWallet, sellerWallet);

    expect(tradeResult.buyerWallet.silver).toBe(800);
    expect(tradeResult.sellerWallet.silver).toBe(1300);
    expect(tradeResult.listing.status).toBe('sold');
  });
});
