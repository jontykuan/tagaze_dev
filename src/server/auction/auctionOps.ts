import type { D1Store } from '../db/d1Store';
import type { StoredReply } from '../db/fileDb';

/**
 * 拍賣操作（A 案第 6 步：ChatHub DO 單一寫入者）
 *
 * 本模組是 worker.ts routeForum 內 bid／settle／buyout 三段邏輯的逐字抽出：
 * 驗證順序、銀幣／託管增減、退款信、結標信、回應形狀皆與第 5 步移植版
 * 完全一致，唯一差別是回傳 {status, body} 而非直接回 Response，
 * 讓 ChatHub DO（序列化寫入）與單元測試都能呼叫同一份邏輯。
 * Worker 不再直接執行這三段，改把請求轉給 ChatHub DO（見 worker.ts）。
 * 例外：settleAuction 的收款方已修正為拍賣作者（post.authorId），
 * 不再是呼叫結標的 sellerId——NPC 拍賣由得標者結標時，舊寫法等於
 * 免費得標（見該函式內 [FIX 拍賣結標金流] 註解）。
 */

export interface AuctionResult {
  status: number;
  body: Record<string, unknown>;
}

function fail(status: number, error: string, message: string): AuctionResult {
  return { status, body: { error, message } };
}

/** 6. POST /api/forum/posts/:postId/bid（Auction Escrow） */
export async function placeBid(
  store: D1Store,
  postId: string,
  body: { bidderId?: string; bidderName?: string; bidAmount?: number }
): Promise<AuctionResult> {
  const { bidderId, bidderName, bidAmount } = body;
  const post = await store.getPostById(postId);
  if (!post || post.postType !== 'auction') {
    return fail(400, 'Bad Request', '非有效的拍賣標單。');
  }
  if (post.isLocked) {
    return fail(400, 'Bad Request', '此拍賣已結標或已鎖定。');
  }
  if (post.authorId === bidderId) {
    return fail(400, 'Bad Request', '賣家不能競標自己的物品。');
  }
  const currentBid = post.currentHighestBid || post.startingBid || 0;
  if ((bidAmount ?? 0) <= currentBid) {
    return fail(400, 'Bad Request', `出價必須嚴格大於目前最高標價 (${currentBid} 銀幣)。`);
  }
  const bidder = bidderId ? await store.getCharacterById(bidderId) : undefined;
  if (!bidder) {
    return fail(404, 'Not Found', '競標角色不存在。');
  }
  const amount = bidAmount as number;
  const currentSilver = bidder.silver || 0;
  if (currentSilver < amount) {
    return fail(400, 'Insufficient Funds', `銀幣不足！身上僅有 ${currentSilver} 銀幣，無法出價 ${amount} 銀幣。`);
  }
  if (post.highestBidderId) {
    if (post.highestBidderId !== bidderId) {
      const prevBidder = await store.getCharacterById(post.highestBidderId);
      const refundAmount = post.currentHighestBid || 0;
      if (prevBidder && refundAmount > 0) {
        prevBidder.escrowSilver = Math.max(0, (prevBidder.escrowSilver || 0) - refundAmount);
        await store.saveCharacter(prevBidder);
        await store.sendMail({
          id: `mail_refund_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          characterId: prevBidder.id,
          title: '[拍賣所退款] 競標出價已退還',
          content: `您在拍賣標單 [${post.auctionItemName || post.title}] 的出價已被更高標價超越。${refundAmount} 銀幣已隨信退還，請查收。`,
          rewardSilver: refundAmount,
          isRead: false,
          isClaimed: false,
          createdAt: new Date().toISOString()
        });
      }
      bidder.silver = currentSilver - amount;
      bidder.escrowSilver = (bidder.escrowSilver || 0) + amount;
      await store.saveCharacter(bidder);
    } else {
      const prevBid = post.currentHighestBid || 0;
      const additionalSilver = amount - prevBid;
      if ((bidder.silver || 0) < additionalSilver) {
        return fail(400, 'Insufficient Funds', `銀幣不足！加標需追加 ${additionalSilver} 銀幣，身上僅有 ${bidder.silver || 0} 銀幣。`);
      }
      bidder.silver = (bidder.silver || 0) - additionalSilver;
      bidder.escrowSilver = (bidder.escrowSilver || 0) + additionalSilver;
      await store.saveCharacter(bidder);
    }
  } else {
    bidder.silver = currentSilver - amount;
    bidder.escrowSilver = (bidder.escrowSilver || 0) + amount;
    await store.saveCharacter(bidder);
  }
  post.currentHighestBid = amount;
  post.highestBidderId = bidderId;
  post.highestBidderName = bidderName;
  const newReply: StoredReply = {
    id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    postId,
    authorId: bidderId as string,
    authorName: bidderName as string,
    content: `[競標出價] 出價 ${amount} 銀幣 (銀幣已託管鎖定)`,
    bidAmount: amount,
    escrowLocked: true,
    createdAt: new Date().toISOString()
  };
  await store.addReply(newReply);
  await store.savePost(post);
  return {
    status: 200,
    body: { success: true, currentHighestBid: amount, highestBidderName: bidderName, reply: newReply }
  };
}

/** 7. POST /api/forum/posts/:postId/settle（Conclude Auction & Send In-Game Mail） */
export async function settleAuction(
  store: D1Store,
  postId: string,
  body: { sellerId?: string }
): Promise<AuctionResult> {
  const sellerId = body.sellerId;
  const post = await store.getPostById(postId);
  if (!post || post.postType !== 'auction') {
    return fail(400, 'Bad Request', '無效的拍賣標單。');
  }
  const authorChar = await store.getCharacterById(post.authorId);
  const isNpcSeller = !authorChar || post.authorId === 'char_foca' || post.authorId.startsWith('NP');
  const isSeller = post.authorId === sellerId;
  const isWinner = Boolean(post.highestBidderId && post.highestBidderId === sellerId);
  if (!isSeller && !(isNpcSeller && isWinner)) {
    return fail(403, 'Forbidden', '只有賣家本人或得標者(NPC拍賣)可以執行結標。');
  }
  if (post.isLocked) {
    return fail(400, 'Bad Request', '該拍賣已結標。');
  }
  if (!post.highestBidderId) {
    post.isLocked = true;
    await store.savePost(post);
    if (post.auctionItemId) {
      await store.sendMail({
        id: `mail_auction_refund_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        characterId: post.authorId,
        title: '[拍賣所] 拍賣流標退件',
        content: `您的拍賣標單「${post.title}」無人出價流標，原託管道具已隨信退回，請透過信箱領取。`,
        rewardSilver: 0,
        rewardItemId: post.auctionItemId,
        rewardItemQty: 1,
        isRead: false,
        isClaimed: false,
        createdAt: new Date().toISOString()
      });
    }
    return {
      status: 200,
      body: {
        success: true,
        returnedItemId: post.auctionItemId ?? null,
        message: '[拍賣所] 標單過期，本件流標，託管道具已透過信箱退回賣家。'
      }
    };
  }
  const finalAmount = post.currentHighestBid || post.startingBid || 0;
  const winnerId = post.highestBidderId;
  const winnerName = post.highestBidderName || '得標玩家';
  // [FIX 拍賣結標金流] 收款方是拍賣作者（post.authorId），不是呼叫結標
  // 的 sellerId。NPC 拍賣由得標者結標時 sellerId 就是得標者本人，舊寫
  // 法會把 finalAmount 加回得標者自己銀幣（同時 escrow 扣同額），等於
  // 免費得標。玩家賣家結標時 authorId 即賣家本人，行為不變；NPC 賣家
  // 無角色列，不入帳（銀幣銷毀），與 buyoutAuction 的 NPC 語義一致。
  const seller = await store.getCharacterById(post.authorId);
  if (seller) {
    seller.silver = (seller.silver || 0) + finalAmount;
    await store.saveCharacter(seller);
  }
  const winner = await store.getCharacterById(winnerId);
  if (winner) {
    winner.escrowSilver = Math.max(0, (winner.escrowSilver || 0) - finalAmount);
    await store.saveCharacter(winner);
  }
  await store.sendMail({
    id: `mail_auction_${Date.now()}`,
    characterId: winnerId,
    title: '[拍賣所] 拍賣得標憑證',
    content: `恭喜您在拍賣所以 ${finalAmount} 銀幣贏得競標！${post.auctionItemName || post.title} 隨信寄達，請查收。`,
    rewardSilver: 0,
    rewardItemId: post.auctionItemId || 'WP01101',
    rewardItemQty: 1,
    isRead: false,
    isClaimed: false,
    createdAt: new Date().toISOString()
  });
  post.isLocked = true;
  const settleReply: StoredReply = {
    id: `rep_settle_${Date.now()}`,
    postId,
    authorId: 'system',
    authorName: '[公會拍賣所]',
    content: `[拍賣所] 本次競標由 [${winnerName}] 以 ${finalAmount} 銀幣得標！`,
    escrowLocked: false,
    createdAt: new Date().toISOString()
  };
  await store.addReply(settleReply);
  await store.savePost(post);
  return {
    status: 200,
    body: {
      success: true,
      winnerId,
      winnerName,
      finalAmount,
      isNpcSeller,
      message: isNpcSeller
        ? `[拍賣所] 結標成功！恭喜以 ${finalAmount} 銀幣得標，物品已寄達您的信箱。`
        : `結標成功！已將 ${finalAmount} 銀幣轉入賣家錢包，物品已寄達得標者信箱。`
    }
  };
}

/** 7.5 POST /api/forum/posts/:postId/buyout（Instant Buyout） */
export async function buyoutAuction(
  store: D1Store,
  postId: string,
  body: { buyerId?: string; buyerName?: string }
): Promise<AuctionResult> {
  const buyerId = body.buyerId;
  const buyerName = body.buyerName || '神秘買家';
  const post = await store.getPostById(postId);
  if (!post) {
    return fail(404, 'Not Found', '拍賣標單不存在。');
  }
  if (post.isLocked) {
    return fail(400, 'Bad Request', '該拍賣已結標或已直購。');
  }
  if (!post.buyoutPrice || post.buyoutPrice <= 0) {
    return fail(400, 'Bad Request', '此拍賣未設置一口價，請參與一般競標。');
  }
  const buyoutAmount = post.buyoutPrice;
  const buyer = buyerId ? await store.getCharacterById(buyerId) : undefined;
  if (!buyer || (buyer.silver || 0) < buyoutAmount) {
    return fail(400, 'Insufficient Funds', `銀幣不足以支付一口價 ${buyoutAmount} 銀幣。`);
  }
  if (post.highestBidderId) {
    const prevBidder = await store.getCharacterById(post.highestBidderId);
    const refund = post.currentHighestBid || 0;
    if (prevBidder && refund > 0) {
      prevBidder.escrowSilver = Math.max(0, (prevBidder.escrowSilver || 0) - refund);
      await store.saveCharacter(prevBidder);
      await store.sendMail({
        id: `mail_refund_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        characterId: prevBidder.id,
        title: '[拍賣所退款] 拍賣已直購結標',
        content: `拍賣標單 [${post.auctionItemName || post.title}] 已被買家一口價直購。您的出價 ${refund} 銀幣已隨信退還，請查收。`,
        rewardSilver: refund,
        isRead: false,
        isClaimed: false,
        createdAt: new Date().toISOString()
      });
    }
  }
  buyer.silver = (buyer.silver || 0) - buyoutAmount;
  await store.saveCharacter(buyer);
  const seller = await store.getCharacterById(post.authorId);
  if (seller) {
    seller.silver = (seller.silver || 0) + buyoutAmount;
    await store.saveCharacter(seller);
  }
  await store.sendMail({
    id: `mail_buyout_${Date.now()}`,
    characterId: buyerId as string,
    title: '[拍賣所] 拍賣得標憑證',
    content: `恭喜您在拍賣所以 ${buyoutAmount} 銀幣直購成功！${post.auctionItemName || post.title} 隨信寄達，請查收。`,
    rewardSilver: 0,
    rewardItemId: post.auctionItemId || 'WP01101',
    rewardItemQty: 1,
    isRead: false,
    isClaimed: false,
    createdAt: new Date().toISOString()
  });
  post.isLocked = true;
  post.currentHighestBid = buyoutAmount;
  post.highestBidderId = buyerId;
  post.highestBidderName = buyerName;
  const buyoutReply: StoredReply = {
    id: `rep_buyout_${Date.now()}`,
    postId,
    authorId: 'system',
    authorName: '[公會拍賣所]',
    content: `[拍賣所] [${buyerName}] 以 ${buyoutAmount} 銀幣直購！`,
    escrowLocked: false,
    createdAt: new Date().toISOString()
  };
  await store.addReply(buyoutReply);
  await store.savePost(post);
  return {
    status: 200,
    body: {
      success: true,
      buyoutAmount,
      winnerId: buyerId,
      winnerName: buyerName,
      message: `[拍賣所] 一口價直購成功，扣除 ${buyoutAmount} 銀幣，物品已隨信寄達。`
    }
  };
}
