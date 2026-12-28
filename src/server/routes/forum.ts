import type { FastifyPluginAsync } from 'fastify';
import { fileDb, StoredPost, StoredReply } from '../db/fileDb';
import { canViewSeededPost } from '../../data/forumSeedPosts';
import { verifyAuthToken } from '../utils/cryptoAuth';

export const BOARDS = [
  {
    id: 'announcements',
    name: '官方公告',
    isUnderground: false,
    subBoards: [
      { id: 'sys_announcement', name: '系統公告' },
      { id: 'bug_report', name: '異常回報' },
      { id: 'wish_pool', name: '許願池' }
    ]
  },
  { id: 'main_story', name: '任務劇情', isUnderground: false },
  { id: 'skill_analysis', name: '技能解析', isUnderground: false },
  { id: 'commission_config', name: '委託配置', isUnderground: false },
  {
    id: 'base_commissions',
    name: '據點委託',
    isUnderground: false,
    subBoards: [
      { id: 'ankala_city', name: '聖都安迦羅' },
      { id: 'sios_oasis', name: '希歐司綠洲' },
      { id: 'qiluya_fortress', name: '森之城寨祈魯雅' }
    ]
  },
  { id: 'gear_items', name: '裝備道具', isUnderground: false },
  { id: 'character_lore', name: '人物角色', isUnderground: false },
  {
    id: 'party_commissions',
    name: '組隊委託',
    isUnderground: false,
    subBoards: [
      { id: 'recruit', name: '隊伍招募' },
      { id: 'incidents', name: '隨機事件' }
    ]
  },
  { id: 'clan_recruit', name: '氏族招募', isUnderground: false },
  { id: 'auction_bids', name: '拍賣競標', isUnderground: false },
  { id: 'stir_underground', name: '斯提爾', isUnderground: true }
];

export const forumRoutes: FastifyPluginAsync = async (server) => {
  const resolveFastifyViewer = async (request: any): Promise<{ isOwner: boolean; hasStirKey: boolean; completedActs: string[] }> => {
    const authHeader = String(request.headers?.authorization ?? '');
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return { isOwner: false, hasStirKey: false, completedActs: [] };
    }
    const validAgentKeys = (process.env.VALID_AGENT_KEYS ?? '').split(',').map((k) => k.trim()).filter(Boolean);
    if (validAgentKeys.includes(token)) {
      const museId = `agent_user_${token}`;
      const chars = Object.values(fileDb.data.characters).filter((c) => c.userId === museId);
      const ch = chars[0];
      const hasStirKey = Boolean(ch?.flags?.stir_secret_unlocked || ch?.flags?.pigeon_hideout_unlocked);
      const completedActs = Array.isArray((ch as any)?.completedActs) ? (ch as any).completedActs : [];
      return { isOwner: false, hasStirKey, completedActs };
    }
    const secret = process.env.AUTH_SECRET;
    if (secret) {
      const verified = await verifyAuthToken(token, secret).catch(() => null);
      if (verified?.userId) {
        const chars = Object.values(fileDb.data.characters).filter((c) => c.userId === verified.userId);
        const hasStirKey = chars.some((c) => Boolean(c?.flags?.stir_secret_unlocked || c?.flags?.pigeon_hideout_unlocked));
        const actSet = new Set<string>();
        for (const c of chars) {
          if (Array.isArray((c as any)?.completedActs)) {
            for (const actId of (c as any).completedActs) actSet.add(actId);
          }
        }
        return { isOwner: true, hasStirKey, completedActs: Array.from(actSet) };
      }
    }
    return { isOwner: false, hasStirKey: false, completedActs: [] };
  };

  // 1. GET /api/forum/boards (and friendly aliases)
  const getBoardsHandler = async (request: any, _reply: any) => {
    const viewer = await resolveFastifyViewer(request);
    const availableBoards = BOARDS.filter((b) => !b.isUnderground || viewer.hasStirKey);
    return {
      boards: availableBoards,
      hint: '請使用 GET /api/forum/boards/:boardId/posts 查看特定看板的文章列表。'
    };
  };

  server.get('/api/forum/boards', getBoardsHandler);
  server.get('/api/forum/topics', getBoardsHandler);
  server.get('/api/bbs', getBoardsHandler);
  server.get('/api/bbs/topics', getBoardsHandler);

  // 2. GET /api/forum/boards/:boardId/posts
  server.get<{
    Params: { boardId: string };
    Querystring: { characterId?: string; subBoardId?: string };
  }>('/api/forum/boards/:boardId/posts', async (request, reply) => {
    const { boardId } = request.params;
    const { subBoardId } = request.query;
    const viewer = await resolveFastifyViewer(request);

    if (boardId === 'stir_underground' && !viewer.hasStirKey) {
      reply.status(404);
      return {
        error: 'Not Found',
        message: 'Board not found'
      };
    }

    const posts = fileDb
      .getPostsByBoard(boardId, subBoardId)
      .filter((p) => canViewSeededPost(p.id, viewer.completedActs));
    return { posts };
  });

  // 3. GET /api/forum/posts/:postId
  server.get<{ Params: { postId: string }; Querystring: { characterId?: string } }>('/api/forum/posts/:postId', async (request, reply) => {
    const { postId } = request.params;
    const post = fileDb.getPostById(postId);
    const viewer = await resolveFastifyViewer(request);

    if (
      !post ||
      (post.boardId === 'stir_underground' && !viewer.hasStirKey) ||
      !canViewSeededPost(post.id, viewer.completedActs)
    ) {
      reply.status(404);
      return { error: 'Not Found', message: '文章不存在。' };
    }

    const replies = fileDb.getReplies(postId);
    return { post, replies };
  });

  // 4. POST /api/forum/posts
  server.post<{
    Body: {
      boardId: string;
      subBoardId?: string;
      authorId: string;
      authorName: string;
      title: string;
      content: string;
      postType?: StoredPost['postType'];
      reputationRequired?: number;
      auctionItemId?: string;
      auctionItemName?: string;
      startingBid?: number;
      buyoutPrice?: number;
    };
  }>('/api/forum/posts', async (request, reply) => {
    const body = request.body;

    if (!body.title || !body.content || !body.boardId) {
      reply.status(400);
      return { error: 'Bad Request', message: '標題、內容與板塊不可為空。' };
    }

    if (body.boardId === 'stir_underground') {
      const char = fileDb.getCharacterById(body.authorId);
      const hasStirKey = !!(char?.flags?.stir_secret_unlocked || char?.flags?.pigeon_hideout_unlocked);
      if (!hasStirKey) {
        reply.status(403);
        return { error: 'Forbidden', message: '無權在此地下機密板發文。' };
      }
    }

    if (body.postType === 'auction') {
      const seller = fileDb.getCharacterById(body.authorId);
      if (seller && Array.isArray(seller.inventory) && seller.inventory.length > 0 && body.auctionItemId) {
        const itemIdx = seller.inventory.findIndex((it: any) =>
          typeof it === 'string' ? it === body.auctionItemId : (it?.id === body.auctionItemId || it?.itemId === body.auctionItemId)
        );
        if (itemIdx === -1) {
          reply.status(400);
          return { error: 'Bad Request', message: '賣家未持有該拍賣物品，無法發起拍賣標單。' };
        }
        seller.inventory.splice(itemIdx, 1);
        fileDb.saveCharacter(seller);
      }
    }

    const newPost: StoredPost = {
      id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      boardId: body.boardId,
      subBoardId: body.subBoardId,
      authorId: body.authorId,
      authorName: body.authorName,
      title: body.title,
      content: body.content,
      postType: body.postType || 'general',
      pushCount: 0,
      booCount: 0,
      reputationRequired: body.reputationRequired || 0,
      auctionItemId: body.auctionItemId,
      auctionItemName: body.auctionItemName,
      startingBid: body.startingBid,
      buyoutPrice: body.buyoutPrice ? Number(body.buyoutPrice) : undefined,
      currentHighestBid: body.startingBid,
      highestBidderId: undefined,
      highestBidderName: undefined,
      isLocked: false,
      createdAt: new Date().toISOString()
    };

    fileDb.createPost(newPost);
    return { success: true, post: newPost };
  });

  // 5. POST /api/forum/posts/:postId/reply
  server.post<{
    Params: { postId: string };
    Body: {
      authorId: string;
      authorName: string;
      content: string;
    };
  }>('/api/forum/posts/:postId/reply', async (request, reply) => {
    const { postId } = request.params;
    const { authorId, authorName, content } = request.body;

    const post = fileDb.getPostById(postId);
    const authorChar = authorId ? fileDb.getCharacterById(authorId) : undefined;
    const authorCompletedActs: string[] = Array.isArray((authorChar as any)?.completedActs) ? (authorChar as any).completedActs : [];
    const authorHasStirKey = Boolean(authorChar?.flags?.stir_secret_unlocked || authorChar?.flags?.pigeon_hideout_unlocked);
    if (
      !post ||
      (post.boardId === 'stir_underground' && !authorHasStirKey) ||
      !canViewSeededPost(post.id, authorCompletedActs)
    ) {
      reply.status(404);
      return { error: 'Not Found', message: '文章不存在。' };
    }

    if (post.isLocked) {
      reply.status(400);
      return { error: 'Bad Request', message: '文章已被結案鎖定，無法回覆。' };
    }

    const newReply: StoredReply = {
      id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      postId,
      authorId,
      authorName,
      content,
      escrowLocked: false,
      createdAt: new Date().toISOString()
    };

    fileDb.addReply(newReply);
    return { success: true, reply: newReply };
  });

  // 6. POST /api/forum/posts/:postId/bid (Auction Escrow)
  server.post<{
    Params: { postId: string };
    Body: {
      bidderId: string;
      bidderName: string;
      bidAmount: number;
    };
  }>('/api/forum/posts/:postId/bid', async (request, reply) => {
    const { postId } = request.params;
    const { bidderId, bidderName, bidAmount } = request.body;

    const post = fileDb.getPostById(postId);
    if (!post || post.postType !== 'auction') {
      reply.status(400);
      return { error: 'Bad Request', message: '非有效的拍賣標單。' };
    }

    if (post.isLocked) {
      reply.status(400);
      return { error: 'Bad Request', message: '此拍賣已結標或已鎖定。' };
    }

    if (post.authorId === bidderId) {
      reply.status(400);
      return { error: 'Bad Request', message: '賣家不能競標自己的物品。' };
    }

    const currentBid = post.currentHighestBid || post.startingBid || 0;
    if (bidAmount <= currentBid) {
      reply.status(400);
      return { error: 'Bad Request', message: `出價必須嚴格大於目前最高標價 (${currentBid} 銀幣)。` };
    }

    // 檢查出價者存在性與錢包
    const bidder = fileDb.getCharacterById(bidderId);
    if (!bidder) {
      reply.status(404);
      return { error: 'Not Found', message: '競標角色不存在。' };
    }
    if (bidder) {
      const currentSilver = bidder.silver || 0;
      if (currentSilver < bidAmount) {
        reply.status(400);
        return { error: 'Insufficient Funds', message: `銀幣不足！身上僅有 ${currentSilver} 銀幣，無法出價 ${bidAmount} 銀幣。` };
      }

      // 退還或折抵出價者託管的銀幣
      if (post.highestBidderId) {
        if (post.highestBidderId !== bidderId) {
          // 不同出價者：退還上一位出價者託管的銀幣 (以系統信件退還，避免錢包並行衝突)
          const prevBidder = fileDb.getCharacterById(post.highestBidderId);
          const refundAmount = post.currentHighestBid || 0;
          if (prevBidder && refundAmount > 0) {
            prevBidder.escrowSilver = Math.max(0, (prevBidder.escrowSilver || 0) - refundAmount);
            fileDb.saveCharacter(prevBidder);

            fileDb.sendMail({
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
          // 扣除並凍結新出價者的銀幣
          bidder.silver = currentSilver - bidAmount;
          bidder.escrowSilver = (bidder.escrowSilver || 0) + bidAmount;
          fileDb.saveCharacter(bidder);
        } else {
          // 同一位出價者加標：退還先前託管的銀幣回其錢包後再扣除新標價
          const prevBid = post.currentHighestBid || 0;
          const additionalSilver = bidAmount - prevBid;
          if ((bidder.silver || 0) < additionalSilver) {
            reply.status(400);
            return { error: 'Insufficient Funds', message: `銀幣不足！加標需追加 ${additionalSilver} 銀幣，身上僅有 ${bidder.silver || 0} 銀幣。` };
          }
          bidder.silver = (bidder.silver || 0) - additionalSilver;
          bidder.escrowSilver = (bidder.escrowSilver || 0) + additionalSilver;
          fileDb.saveCharacter(bidder);
        }
      } else {
        // 首次出價
        bidder.silver = currentSilver - bidAmount;
        bidder.escrowSilver = (bidder.escrowSilver || 0) + bidAmount;
        fileDb.saveCharacter(bidder);
      }
    }

    // 更新拍賣狀態
    post.currentHighestBid = bidAmount;
    post.highestBidderId = bidderId;
    post.highestBidderName = bidderName;

    const newReply: StoredReply = {
      id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      postId,
      authorId: bidderId,
      authorName: bidderName,
      content: `[競標出價] 出價 ${bidAmount} 銀幣 (銀幣已託管鎖定)`,
      bidAmount,
      escrowLocked: true,
      createdAt: new Date().toISOString()
    };

    fileDb.addReply(newReply);
    fileDb.save();

    return {
      success: true,
      currentHighestBid: bidAmount,
      highestBidderName: bidderName,
      reply: newReply
    };
  });

  // 7. POST /api/forum/posts/:postId/settle (Conclude Auction & Send In-Game Mail)
  server.post<{
    Params: { postId: string };
    Body: {
      sellerId: string;
    };
  }>('/api/forum/posts/:postId/settle', async (request, reply) => {
    const { postId } = request.params;
    const { sellerId } = request.body;

    const post = fileDb.getPostById(postId);
    if (!post || post.postType !== 'auction') {
      reply.status(400);
      return { error: 'Bad Request', message: '無效的拍賣標單。' };
    }

    const isNpcSeller = !fileDb.getCharacterById(post.authorId) || post.authorId === 'char_foca' || post.authorId.startsWith('NP');
    const isSeller = post.authorId === sellerId;
    const isWinner = Boolean(post.highestBidderId && post.highestBidderId === sellerId);

    if (!isSeller && !(isNpcSeller && isWinner)) {
      reply.status(403);
      return { error: 'Forbidden', message: '只有賣家本人或得標者(NPC拍賣)可以執行結標。' };
    }

    if (post.isLocked) {
      reply.status(400);
      return { error: 'Bad Request', message: '該拍賣已結標。' };
    }

    if (!post.highestBidderId) {
      // 流標
      post.isLocked = true;
      fileDb.save();
      return { success: true, message: '[拍賣所] 標單過期，本件流標。' };
    }

    const finalAmount = post.currentHighestBid || post.startingBid || 0;
    const winnerId = post.highestBidderId;
    const winnerName = post.highestBidderName || '得標玩家';

    // 1. 結算賣家銀幣
    const seller = fileDb.getCharacterById(sellerId);
    if (seller) {
      seller.silver = (seller.silver || 0) + finalAmount;
      fileDb.saveCharacter(seller);
    }

    // 2. 解除買家託管標記
    const winner = fileDb.getCharacterById(winnerId);
    if (winner) {
      winner.escrowSilver = Math.max(0, (winner.escrowSilver || 0) - finalAmount);
      fileDb.saveCharacter(winner);
    }

    // 3. 發送得標遊戲信件並附贈物品
    fileDb.sendMail({
      id: `mail_auction_${Date.now()}`,
      characterId: winnerId,
      title: `[拍賣所] 拍賣得標憑證`,
      content: `恭喜您在拍賣所以 ${finalAmount} 銀幣贏得競標！${post.auctionItemName || post.title} 隨信寄達，請查收。`,
      rewardSilver: 0,
      rewardItemId: post.auctionItemId || 'WP01101',
      rewardItemQty: 1,
      isRead: false,
      isClaimed: false,
      createdAt: new Date().toISOString()
    });

    // 4. 鎖定標單並增加系統結標紀錄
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

    fileDb.addReply(settleReply);
    fileDb.save();

    return {
      success: true,
      winnerId,
      winnerName,
      finalAmount,
      isNpcSeller,
      message: isNpcSeller
        ? `[拍賣所] 結標成功！恭喜以 ${finalAmount} 銀幣得標，物品已寄達您的信箱。`
        : `結標成功！已將 ${finalAmount} 銀幣轉入賣家錢包，物品已寄達得標者信箱。`
    };
  });

  // 7.5 POST /api/forum/posts/:postId/buyout (Instant Buyout)
  server.post<{
    Params: { postId: string };
    Body: { buyerId: string; buyerName?: string };
  }>('/api/forum/posts/:postId/buyout', async (request, reply) => {
    const { postId } = request.params;
    const { buyerId, buyerName = '神秘買家' } = request.body || {};

    const post = fileDb.getPostById(postId);
    if (!post) {
      reply.status(404);
      return { error: 'Not Found', message: '拍賣標單不存在。' };
    }

    if (post.isLocked) {
      reply.status(400);
      return { error: 'Bad Request', message: '該拍賣已結標或已直購。' };
    }

    if (!post.buyoutPrice || post.buyoutPrice <= 0) {
      reply.status(400);
      return { error: 'Bad Request', message: '此拍賣未設置一口價，請參與一般競標。' };
    }

    const buyoutAmount = post.buyoutPrice;
    const buyer = fileDb.getCharacterById(buyerId);
    if (!buyer || (buyer.silver || 0) < buyoutAmount) {
      reply.status(400);
      return { error: 'Insufficient Funds', message: `銀幣不足以支付一口價 ${buyoutAmount} 銀幣。` };
    }

    // 1. 若先前有最高出價者，退還其託管銀幣 (以系統信件退還)
    if (post.highestBidderId) {
      const prevBidder = fileDb.getCharacterById(post.highestBidderId);
      const refund = post.currentHighestBid || 0;
      if (prevBidder && refund > 0) {
        prevBidder.escrowSilver = Math.max(0, (prevBidder.escrowSilver || 0) - refund);
        fileDb.saveCharacter(prevBidder);

        fileDb.sendMail({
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

    // 2. 扣除買家銀幣
    buyer.silver = (buyer.silver || 0) - buyoutAmount;
    fileDb.saveCharacter(buyer);

    // 3. 結算給賣家銀幣
    const seller = fileDb.getCharacterById(post.authorId);
    if (seller) {
      seller.silver = (seller.silver || 0) + buyoutAmount;
      fileDb.saveCharacter(seller);
    }

    // 4. 發送郵件附件給買家
    fileDb.sendMail({
      id: `mail_buyout_${Date.now()}`,
      characterId: buyerId,
      title: `[拍賣所] 拍賣得標憑證`,
      content: `恭喜您在拍賣所以 ${buyoutAmount} 銀幣直購成功！${post.auctionItemName || post.title} 隨信寄達，請查收。`,
      rewardSilver: 0,
      rewardItemId: post.auctionItemId || 'WP01101',
      rewardItemQty: 1,
      isRead: false,
      isClaimed: false,
      createdAt: new Date().toISOString()
    });

    // 5. 鎖定標單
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
    fileDb.addReply(buyoutReply);
    fileDb.save();

    return {
      success: true,
      buyoutAmount,
      winnerId: buyerId,
      winnerName: buyerName,
      message: `[拍賣所] 一口價直購成功，扣除 ${buyoutAmount} 銀幣，物品已隨信寄達。`
    };
  });

  // 8. POST /api/forum/posts/:postId/vote (Push / Boo)
  server.post<{
    Params: { postId: string };
    Body: { type: 'push' | 'boo' };
  }>('/api/forum/posts/:postId/vote', async (request, reply) => {
    const { postId } = request.params;
    const { type } = request.body;

    const post = fileDb.getPostById(postId);
    const viewer = await resolveFastifyViewer(request);
    if (
      !post ||
      (post.boardId === 'stir_underground' && !viewer.hasStirKey) ||
      !canViewSeededPost(post.id, viewer.completedActs)
    ) {
      reply.status(404);
      return { error: 'Not Found', message: '文章不存在。' };
    }

    if (type === 'push') {
      post.pushCount = (post.pushCount || 0) + 1;
    } else if (type === 'boo') {
      post.booCount = (post.booCount || 0) + 1;
    }

    fileDb.save();

    return {
      success: true,
      pushCount: post.pushCount,
      booCount: post.booCount
    };
  });
};
