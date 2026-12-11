export interface TradePostMetadata {
  isTradeListing: boolean;
  isAuction: boolean;
  itemName?: string;
  itemId?: string;
  priceSilver?: number;
  quantity?: number;
  currentHighBid?: number;
  highBidderId?: string;
  highBidderName?: string;
  expiresAt?: string;
  isSettled?: boolean;
}

export interface BidResult {
  success: boolean;
  error?: string;
  outbidPlayer?: {
    characterId: string;
    refundAmount: number;
  };
  newExpiresAt?: string;
  isSnipingExtended?: boolean;
}

export interface AuctionSettlementResult {
  isSettled: boolean;
  winnerId?: string;
  sellerId: string;
  itemId?: string;
  winningBid: number;
  netSilverToSeller: number;
  taxDeducted: number;
}

export class AuctionEngine {
  /**
   * Parses structured BBS tags in forum trade/auction posts.
   * e.g. `[出售: 鐵製長劍] [一口價: 500 銀幣] [數量: 1]`
   * e.g. `[競標: 精靈短弓] [起標價: 300 銀幣] [截止時間: 2026-08-20T00:00:00Z]`
   */
  public static parseMetadata(content: string): TradePostMetadata {
    const isTrade = content.includes('[出售:') || content.includes('[求購:');
    const isAuction = content.includes('[競標:');

    if (!isTrade && !isAuction) {
      return { isTradeListing: false, isAuction: false };
    }

    const itemMatch = content.match(/\[(出售|求購|競標):\s*([^\]]+)\]/);
    const priceMatch = content.match(/\[(一口價|起標價|價格):\s*(\d+)\s*銀幣?\]/);
    const qtyMatch = content.match(/\[數量:\s*(\d+)\]/);
    const expiryMatch = content.match(/\[截止時間:\s*([^\]]+)\]/);

    const itemName = itemMatch ? itemMatch[2].trim() : undefined;
    const priceSilver = priceMatch ? parseInt(priceMatch[2], 10) : undefined;
    const quantity = qtyMatch ? parseInt(qtyMatch[1], 10) : 1;
    const expiresAt = expiryMatch ? expiryMatch[1].trim() : undefined;

    return {
      isTradeListing: isTrade,
      isAuction,
      itemName,
      priceSilver,
      quantity,
      currentHighBid: isAuction ? priceSilver : undefined,
      expiresAt
    };
  }

  /**
   * Evaluates an incoming auction bid, checking validity, generating outbid refund targets,
   * and applying the anti-sniping 60-second extension if bid within the final 60 seconds.
   */
  public static evaluateBid(
    meta: TradePostMetadata,
    bidderId: string,
    bidderName: string,
    bidAmount: number,
    currentTime: Date = new Date()
  ): BidResult {
    if (!meta.isAuction) {
      return { success: false, error: '此文章非拍賣競標帖' };
    }

    if (meta.isSettled) {
      return { success: false, error: '本場拍賣已結標清算' };
    }

    if (meta.expiresAt && currentTime.getTime() > new Date(meta.expiresAt).getTime()) {
      return { success: false, error: '拍賣時間已截止' };
    }

    const minRequired = (meta.currentHighBid || 0) + (meta.highBidderId ? 10 : 0);
    if (bidAmount < minRequired) {
      return {
        success: false,
        error: `出價過低：最低出價需為 ${minRequired} 銀幣 (當前最高: ${meta.currentHighBid || 0})`
      };
    }

    // Previous high bidder refund preparation
    let outbidPlayer: { characterId: string; refundAmount: number } | undefined;
    if (meta.highBidderId && meta.currentHighBid) {
      outbidPlayer = {
        characterId: meta.highBidderId,
        refundAmount: meta.currentHighBid
      };
    }

    // Anti-Sniping (Soft Close) Check: If within 60s of expiry, extend by 60s
    let newExpiresAt = meta.expiresAt;
    let isSnipingExtended = false;

    if (meta.expiresAt) {
      const remainingMs = new Date(meta.expiresAt).getTime() - currentTime.getTime();
      if (remainingMs > 0 && remainingMs <= 60000) {
        const extendedDate = new Date(new Date(meta.expiresAt).getTime() + 60000);
        newExpiresAt = extendedDate.toISOString();
        isSnipingExtended = true;
      }
    }

    // Mutate state
    meta.currentHighBid = bidAmount;
    meta.highBidderId = bidderId;
    meta.highBidderName = bidderName;
    if (newExpiresAt) meta.expiresAt = newExpiresAt;

    return {
      success: true,
      outbidPlayer,
      newExpiresAt,
      isSnipingExtended
    };
  }

  /**
   * Settles an expired auction: deducts 3% tax and returns mail delivery payloads.
   */
  public static settleAuction(
    meta: TradePostMetadata,
    sellerId: string,
    currentTime: Date = new Date()
  ): AuctionSettlementResult {
    if (!meta.isAuction) {
      throw new Error('Non-auction post cannot be settled');
    }

    const winningBid = meta.currentHighBid || 0;
    const taxDeducted = Math.floor(winningBid * 0.03); // 3% fee
    const netSilverToSeller = winningBid - taxDeducted;

    meta.isSettled = true;

    return {
      isSettled: true,
      winnerId: meta.highBidderId,
      sellerId,
      itemId: meta.itemId,
      winningBid,
      netSilverToSeller,
      taxDeducted
    };
  }
}
