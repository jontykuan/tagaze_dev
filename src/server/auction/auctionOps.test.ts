/// <reference path="../../../worker-configuration.d.ts" />
import { describe, it, expect, beforeEach } from 'vitest';
import { createRequire } from 'node:module';
// 與 d1Store.test.ts 相同做法：node:sqlite :memory: + 最小轉接器冒充
// D1Database，不碰開發用的本地 D1 與 data/store.json。
const require = createRequire(process.cwd() + '/package.json');
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';
import { D1Store } from '../db/d1Store';
import type { StoredCharacter } from '../db/fileDb';
import { placeBid, settleAuction, buyoutAuction } from './auctionOps';

function createFakeD1(sqlite: DatabaseSyncType): D1Database {
  const fake = {
    prepare(query: string) {
      const stmt = sqlite.prepare(query);
      let params: unknown[] = [];
      const bound = {
        bind(...values: unknown[]) {
          params = values;
          return bound;
        },
        async run() {
          const info = stmt.run(...(params as never[]));
          return { success: true, meta: { changes: info.changes } };
        },
        async all<T>() {
          return { results: stmt.all(...(params as never[])) as T[] };
        },
        async first<T>() {
          const row = stmt.get(...(params as never[])) as T | undefined;
          return row ?? null;
        }
      };
      return bound;
    }
  };
  return fake as unknown as D1Database;
}

const DDL = `
CREATE TABLE "User" (
  "id" TEXT NOT NULL PRIMARY KEY, "email" TEXT,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "Character" (
  "id" TEXT NOT NULL PRIMARY KEY, "userId" TEXT NOT NULL,
  "playerName" TEXT NOT NULL, "gender" TEXT NOT NULL DEFAULT 'neutral',
  "race" TEXT, "background" TEXT, "isInitialized" BOOLEAN NOT NULL DEFAULT false,
  "level" INTEGER NOT NULL DEFAULT 1, "exp" INTEGER NOT NULL DEFAULT 0,
  "silver" INTEGER NOT NULL DEFAULT 500, "reputation" INTEGER NOT NULL DEFAULT 0,
  "ancientGold" INTEGER NOT NULL DEFAULT 0,
  "str" INTEGER NOT NULL DEFAULT 5, "agi" INTEGER NOT NULL DEFAULT 5,
  "vit" INTEGER NOT NULL DEFAULT 5, "int" INTEGER NOT NULL DEFAULT 5,
  "dex" INTEGER NOT NULL DEFAULT 5, "luk" INTEGER NOT NULL DEFAULT 5,
  "spr" INTEGER NOT NULL DEFAULT 5,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL, "extraJson" TEXT NOT NULL DEFAULT '{}',
  "snapshotVisible" BOOLEAN NOT NULL DEFAULT true,
  "rebirthCount" INTEGER NOT NULL DEFAULT 0,
  "rebirthQuestUnlocked" BOOLEAN NOT NULL DEFAULT false
);
CREATE TABLE "ForumPost" (
  "id" TEXT NOT NULL PRIMARY KEY, "authorId" TEXT NOT NULL,
  "authorName" TEXT NOT NULL DEFAULT '', "mainBoard" TEXT NOT NULL,
  "subBoard" TEXT NOT NULL, "title" TEXT NOT NULL, "content" TEXT NOT NULL,
  "postType" TEXT NOT NULL, "reputationMin" INTEGER NOT NULL DEFAULT 0,
  "reputationBounty" INTEGER NOT NULL DEFAULT 0,
  "pushCount" INTEGER NOT NULL DEFAULT 0, "booCount" INTEGER NOT NULL DEFAULT 0,
  "auctionItemId" TEXT, "auctionItemName" TEXT, "startingBid" INTEGER,
  "buyoutPrice" INTEGER, "currentHighestBid" INTEGER,
  "highestBidderId" TEXT, "highestBidderName" TEXT,
  "isLocked" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "ForumReply" (
  "id" TEXT NOT NULL PRIMARY KEY, "postId" TEXT NOT NULL,
  "authorId" TEXT NOT NULL, "authorName" TEXT NOT NULL DEFAULT '',
  "content" TEXT NOT NULL, "bidAmount" INTEGER,
  "escrowLocked" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE "StoredMail" (
  "id" TEXT NOT NULL PRIMARY KEY, "characterId" TEXT NOT NULL,
  "title" TEXT NOT NULL, "content" TEXT NOT NULL,
  "rewardSilver" INTEGER NOT NULL DEFAULT 0, "rewardItemId" TEXT,
  "rewardItemQty" INTEGER, "isRead" BOOLEAN NOT NULL DEFAULT false,
  "isClaimed" BOOLEAN NOT NULL DEFAULT false,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);`;

function makeChar(id: string, silver: number): StoredCharacter {
  return {
    id, userId: 'user_1', name: id, playerName: id,
    gender: 'neutral', race: 'human', background: 'commoner',
    level: 1, exp: 0, silver, reputation: 0, ancientGold: 0,
    attributes: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
    skills: {}, createdAt: new Date().toISOString()
  } as unknown as StoredCharacter;
}

async function seedAuctionPost(store: D1Store, overrides: Record<string, unknown> = {}) {
  await store.createPost({
    id: 'post_auction_test', boardId: 'auction_bids', authorId: 'char_seller',
    authorName: '賣家', title: '[拍賣] 測試短劍', content: '測試',
    postType: 'auction', pushCount: 0, booCount: 0, reputationRequired: 0,
    auctionItemId: 'WP01101', auctionItemName: '測試短劍',
    startingBid: 300, currentHighestBid: 300, isLocked: false,
    createdAt: new Date().toISOString(),
    ...overrides
  } as never);
}

describe('auctionOps (ChatHub DO single-writer logic)', () => {
  let store: D1Store;

  beforeEach(async () => {
    const sqlite = new DatabaseSync(':memory:');
    sqlite.exec(DDL);
    store = new D1Store(createFakeD1(sqlite));
    await store.saveCharacter(makeChar('char_seller', 1000));
    await store.saveCharacter(makeChar('char_bidder1', 1000));
    await store.saveCharacter(makeChar('char_bidder2', 1000));
    await seedAuctionPost(store);
  });

  it('placeBid: deducts silver, locks escrow, updates highest bid', async () => {
    const res = await placeBid(store, 'post_auction_test', {
      bidderId: 'char_bidder1', bidderName: '出價者一', bidAmount: 400
    });
    expect(res.status).toBe(200);
    expect(res.body.currentHighestBid).toBe(400);
    const bidder = await store.getCharacterById('char_bidder1');
    expect(bidder?.silver).toBe(600);
    expect(bidder?.escrowSilver).toBe(400);
    const post = await store.getPostById('post_auction_test');
    expect(post?.highestBidderId).toBe('char_bidder1');
  });

  it('placeBid: rejects bids not strictly above current highest', async () => {
    const res = await placeBid(store, 'post_auction_test', {
      bidderId: 'char_bidder1', bidderName: '出價者一', bidAmount: 300
    });
    expect(res.status).toBe(400);
  });

  it('placeBid: rejects seller bidding on own item and insufficient funds', async () => {
    expect((await placeBid(store, 'post_auction_test', {
      bidderId: 'char_seller', bidderName: '賣家', bidAmount: 400
    })).status).toBe(400);
    expect((await placeBid(store, 'post_auction_test', {
      bidderId: 'char_bidder1', bidderName: '出價者一', bidAmount: 9999
    })).status).toBe(400);
  });

  it('placeBid: outbidding refunds previous bidder escrow and sends refund mail', async () => {
    await placeBid(store, 'post_auction_test', { bidderId: 'char_bidder1', bidderName: '一', bidAmount: 400 });
    const res = await placeBid(store, 'post_auction_test', { bidderId: 'char_bidder2', bidderName: '二', bidAmount: 500 });
    expect(res.status).toBe(200);
    const prev = await store.getCharacterById('char_bidder1');
    expect(prev?.escrowSilver).toBe(0);
    expect(prev?.silver).toBe(600); // 退款以信件 rewardSilver 形式寄達，不直接加回銀幣
    const mails = await store.getMailsForCharacter('char_bidder1');
    expect(mails.some((m) => m.title.includes('退款') && m.rewardSilver === 400)).toBe(true);
  });

  it('placeBid: raising own bid deducts only the additional silver', async () => {
    await placeBid(store, 'post_auction_test', { bidderId: 'char_bidder1', bidderName: '一', bidAmount: 400 });
    await placeBid(store, 'post_auction_test', { bidderId: 'char_bidder1', bidderName: '一', bidAmount: 600 });
    const bidder = await store.getCharacterById('char_bidder1');
    expect(bidder?.silver).toBe(400);
    expect(bidder?.escrowSilver).toBe(600);
  });

  it('settleAuction: no bidder means failed auction, post locked', async () => {
    const res = await settleAuction(store, 'post_auction_test', { sellerId: 'char_seller' });
    expect(res.status).toBe(200);
    expect((await store.getPostById('post_auction_test'))?.isLocked).toBe(true);
  });

  it('settleAuction: winner escrow released, seller paid, post locked', async () => {
    await placeBid(store, 'post_auction_test', { bidderId: 'char_bidder1', bidderName: '一', bidAmount: 400 });
    const res = await settleAuction(store, 'post_auction_test', { sellerId: 'char_seller' });
    expect(res.status).toBe(200);
    expect(res.body.finalAmount).toBe(400);
    expect((await store.getCharacterById('char_seller'))?.silver).toBe(1400);
    expect((await store.getCharacterById('char_bidder1'))?.escrowSilver).toBe(0);
    expect((await store.getPostById('post_auction_test'))?.isLocked).toBe(true);
  });

  it('settleAuction: NPC auction settled by winner does NOT pay the winner (400→450)', async () => {
    // NPC 賣家（作者 char_foca，無角色列）：出價 400→450 後由得標者結標。
    // 得標者 escrow 扣 450、銀幣不加回（1000-450=550）；NPC 無角色列，
    // 銀幣銷毀不入帳，與 buyoutAuction 的 NPC 語義一致。
    await seedAuctionPost(store, { id: 'post_npc_auction', authorId: 'char_foca', authorName: '佛卡' } as never);
    await placeBid(store, 'post_npc_auction', { bidderId: 'char_bidder1', bidderName: '一', bidAmount: 400 });
    await placeBid(store, 'post_npc_auction', { bidderId: 'char_bidder2', bidderName: '二', bidAmount: 450 });
    const res = await settleAuction(store, 'post_npc_auction', { sellerId: 'char_bidder2' });
    expect(res.status).toBe(200);
    expect(res.body.finalAmount).toBe(450);
    expect(res.body.isNpcSeller).toBe(true);
    const winner = await store.getCharacterById('char_bidder2');
    expect(winner?.silver).toBe(550);
    expect(winner?.escrowSilver).toBe(0);
    expect((await store.getPostById('post_npc_auction'))?.isLocked).toBe(true);
  });

  it('settleAuction: player seller still paid at the higher final amount (400→450)', async () => {
    await placeBid(store, 'post_auction_test', { bidderId: 'char_bidder1', bidderName: '一', bidAmount: 400 });
    await placeBid(store, 'post_auction_test', { bidderId: 'char_bidder2', bidderName: '二', bidAmount: 450 });
    const res = await settleAuction(store, 'post_auction_test', { sellerId: 'char_seller' });
    expect(res.status).toBe(200);
    expect(res.body.finalAmount).toBe(450);
    expect((await store.getCharacterById('char_seller'))?.silver).toBe(1450);
    expect((await store.getCharacterById('char_bidder2'))?.silver).toBe(550);
    expect((await store.getCharacterById('char_bidder2'))?.escrowSilver).toBe(0);
  });

  it('buyoutAuction: charges buyer, pays seller, locks post; second buyout fails', async () => {
    await seedAuctionPost(store, { id: 'post_buyout_test', buyoutPrice: 800 } as never);
    // createPost 寫入第二篇需先確保種子不干擾：直接用新 postId
    const res = await buyoutAuction(store, 'post_buyout_test', { buyerId: 'char_bidder1', buyerName: '一' });
    expect(res.status).toBe(200);
    expect(res.body.buyoutAmount).toBe(800);
    expect((await store.getCharacterById('char_bidder1'))?.silver).toBe(200);
    expect((await store.getCharacterById('char_seller'))?.silver).toBe(1800);
    expect((await buyoutAuction(store, 'post_buyout_test', { buyerId: 'char_bidder2', buyerName: '二' })).status).toBe(400);
  });

  it('buyoutAuction: rejects posts without a buyout price', async () => {
    const res = await buyoutAuction(store, 'post_auction_test', { buyerId: 'char_bidder1', buyerName: '一' });
    expect(res.status).toBe(400);
  });
});
