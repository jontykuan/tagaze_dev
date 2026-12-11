/// <reference path="../../../worker-configuration.d.ts" />
import { describe, it, expect, beforeEach } from 'vitest';
import { createRequire } from 'node:module';
// node:sqlite（Node 24 內建）不能用靜態 import：本倉 vitest 2.1.9 的
// Vite 解析器會把 `node:sqlite` 當套件路徑解析而失敗；改以執行期
// require 載入，繞過靜態解析，執行期仍走 Node 內建模組。
// createRequire 不吃 import.meta（tsc 以 CommonJS 為目標會報錯），
// 改以 package.json 絕對路徑當解析基準（require 內建模組不需解析基準）。
const require = createRequire(process.cwd() + '/package.json');
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';
import { D1Store } from './d1Store';
import type { StoredCharacter } from './fileDb';

/**
 * D1Store 測試隔離做法：不用開發用的本地 D1（.wrangler/state 內的
 * SQLite 檔），改用 node:sqlite 的 :memory: 資料庫，上面套同一份
 * migration SQL（0001 + 0002），再以最小轉接器冒充 D1Database。
 * 測試全程不碰 .wrangler、data/store.json 與任何 Cloudflare 資源。
 * node:sqlite 與 D1 同為 SQLite 方言，SQL 語法（含 ON CONFLICT upsert、
 * COLLATE NOCASE）在同一引擎上驗證。
 */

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

const MIGRATIONS = [
  // 0001 精簡版：只建 User / Character 兩張本步用到的表（欄位與 0001 一致）。
  `CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "deviceUuid" TEXT,
    "email" TEXT,
    "clerkUserId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
  CREATE TABLE "Character" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "playerName" TEXT NOT NULL,
    "gender" TEXT NOT NULL DEFAULT 'neutral',
    "race" TEXT,
    "background" TEXT,
    "isInitialized" BOOLEAN NOT NULL DEFAULT false,
    "level" INTEGER NOT NULL DEFAULT 1,
    "exp" INTEGER NOT NULL DEFAULT 0,
    "silver" INTEGER NOT NULL DEFAULT 500,
    "reputation" INTEGER NOT NULL DEFAULT 0,
    "ancientGold" INTEGER NOT NULL DEFAULT 0,
    "str" INTEGER NOT NULL DEFAULT 5,
    "agi" INTEGER NOT NULL DEFAULT 5,
    "vit" INTEGER NOT NULL DEFAULT 5,
    "int" INTEGER NOT NULL DEFAULT 5,
    "dex" INTEGER NOT NULL DEFAULT 5,
    "luk" INTEGER NOT NULL DEFAULT 5,
    "spr" INTEGER NOT NULL DEFAULT 5,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Character_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
  );
  CREATE UNIQUE INDEX "Character_userId_key" ON "Character"("userId");`,
  // 0002 全文：與 src/server/prisma/migrations/0002_step4.sql 一致。
  `ALTER TABLE "User" ADD COLUMN "passwordHash" TEXT NOT NULL DEFAULT '';
  ALTER TABLE "Character" ADD COLUMN "extraJson" TEXT NOT NULL DEFAULT '{}';
  DROP INDEX "Character_userId_key";
  CREATE INDEX "Character_userId_idx" ON "Character"("userId");`,
  // 0003 精簡版：只建第 5 步用到的表／欄位（欄位與 0001 + 0003 一致）。
  `CREATE TABLE "ForumPost" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "authorId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL DEFAULT '',
    "mainBoard" TEXT NOT NULL,
    "subBoard" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "postType" TEXT NOT NULL,
    "reputationMin" INTEGER NOT NULL DEFAULT 0,
    "reputationBounty" INTEGER NOT NULL DEFAULT 0,
    "pushCount" INTEGER NOT NULL DEFAULT 0,
    "booCount" INTEGER NOT NULL DEFAULT 0,
    "auctionItemId" TEXT,
    "auctionItemName" TEXT,
    "startingBid" INTEGER,
    "buyoutPrice" INTEGER,
    "currentHighestBid" INTEGER,
    "highestBidderId" TEXT,
    "highestBidderName" TEXT,
    "isLocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE "ForumReply" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "postId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL DEFAULT '',
    "content" TEXT NOT NULL,
    "bidAmount" INTEGER,
    "escrowLocked" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "channel" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "senderName" TEXT NOT NULL DEFAULT '',
    "text" TEXT NOT NULL,
    "sentAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE "StoredMail" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "rewardSilver" INTEGER NOT NULL DEFAULT 0,
    "rewardItemId" TEXT,
    "rewardItemQty" INTEGER,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isClaimed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE "Party" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "leaderId" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'recruiting',
    "captainDominantBias" TEXT NOT NULL DEFAULT 'CAUTIOUS',
    "ruleJson" TEXT NOT NULL,
    "membersJson" TEXT NOT NULL,
    "pendingApplicantsJson" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
  );
  CREATE TABLE "MissionSession" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partyId" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "currentTick" INTEGER NOT NULL DEFAULT 0,
    "maxTicks" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "poolTokensJson" TEXT NOT NULL DEFAULT '[]',
    "logsJson" TEXT NOT NULL DEFAULT '[]',
    "settlementMarkersJson" TEXT,
    "restUntil" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastTickAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE "CharacterActProgress" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "actId" TEXT NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "completedAt" DATETIME
  );
  CREATE UNIQUE INDEX "CharacterActProgress_characterId_actId_key" ON "CharacterActProgress"("characterId", "actId");
  CREATE TABLE "CharacterSkill" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "level" INTEGER NOT NULL DEFAULT 1
  );
  CREATE TABLE "UserMail" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "characterId" TEXT NOT NULL,
    "mailId" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "isClaimed" BOOLEAN NOT NULL DEFAULT false,
    "claimedAt" DATETIME
  );`
];

describe('D1Store', () => {
  let store: D1Store;

  beforeEach(() => {
    const sqlite = new DatabaseSync(':memory:');
    for (const sql of MIGRATIONS) sqlite.exec(sql);
    store = new D1Store(createFakeD1(sqlite));
  });

  it('creates a user and finds it by email case-insensitively', async () => {
    const user = await store.createUser('Tester@Tagaze.internal', 'hashed-pw');
    expect(user.id).toMatch(/^user_/);
    expect(user.characterIds).toEqual([]);

    const found = await store.findUserByEmail('tester@tagaze.internal');
    expect(found?.id).toBe(user.id);
    expect(found?.passwordHash).toBe('hashed-pw');

    const byId = await store.getUserById(user.id);
    expect(byId?.email).toBe('Tester@Tagaze.internal');
  });

  it('round-trips a character: scalar columns plus extraJson', async () => {
    const user = await store.createUser('char@test.com', 'pw');
    const char = {
      id: 'char_d1_1',
      userId: user.id,
      name: '測試戰士',
      playerName: '測試戰士',
      gender: 'male',
      race: 'human',
      background: 'commoner',
      level: 5,
      exp: 120,
      silver: 777,
      reputation: 10,
      ancientGold: 2,
      attributes: { STR: 12, AGI: 10, VIT: 12, INT: 8, DEX: 10, LUK: 10, SPR: 10 },
      flags: {},
      createdAt: new Date().toISOString(),
      hashId: 'abc123',
      skills: { SK10102: 1, SK30102: 2 },
      skillThresholdMode: 'simple',
      skillThresholds: {},
      formulaSlots: [null, null, null],
      inventory: [{ itemId: 'potion_life_minor', quantity: 3 }],
      equippedItems: [],
      learnedSkills: [],
      equippedSkills: [],
      currentRegion: '聖都安迦羅',
      currentTownId: 1001,
      currentStoryActId: 'act_10000_00',
      currentStoryNodeIndex: 0,
      completedActs: ['act_10000_00'],
      title: '',
      escrowSilver: 0,
      combatStats: { maxHp: 100, maxMp: 50 }
    } as unknown as StoredCharacter;

    await store.saveCharacter(char);
    const retrieved = await store.getCharacterById('char_d1_1');
    expect(retrieved?.playerName).toBe('測試戰士');
    expect(retrieved?.name).toBe('測試戰士');
    expect(retrieved?.level).toBe(5);
    expect(retrieved?.silver).toBe(777);
    expect(retrieved?.attributes.STR).toBe(12);
    expect(retrieved?.skills).toEqual({ SK10102: 1, SK30102: 2 });
    expect(retrieved?.hashId).toBe('abc123');
    expect(retrieved?.inventory).toEqual([{ itemId: 'potion_life_minor', quantity: 3 }]);
    expect(retrieved?.currentTownId).toBe(1001);
    expect(retrieved?.completedActs).toEqual(['act_10000_00']);
    expect((retrieved as any)?.combatStats).toEqual({ maxHp: 100, maxMp: 50 });

    // characterIds 由 Character.userId 反查，不另存欄位。
    const owner = await store.getUserById(user.id);
    expect(owner?.characterIds).toEqual(['char_d1_1']);
    expect(await store.getCharactersForUser(user.id)).toHaveLength(1);
  });

  it('allows up to 3 characters per user (no unique index on userId)', async () => {
    const user = await store.createUser('multi@test.com', 'pw');
    for (let i = 1; i <= 3; i++) {
      await store.saveCharacter({
        id: `char_multi_${i}`,
        userId: user.id,
        name: `角色${i}`,
        level: 1,
        exp: 0,
        silver: 500,
        reputation: 0,
        ancientGold: 0,
        attributes: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
        flags: {},
        createdAt: new Date().toISOString(),
        skills: {}
      } as unknown as StoredCharacter);
    }
    expect(await store.getCharactersForUser(user.id)).toHaveLength(3);
  });

  it('saveCharacter upserts instead of duplicating', async () => {
    const user = await store.createUser('upsert@test.com', 'pw');
    const base = {
      id: 'char_upsert_1',
      userId: user.id,
      name: '覆寫者',
      level: 1,
      exp: 0,
      silver: 500,
      reputation: 0,
      ancientGold: 0,
      attributes: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
      flags: {},
      createdAt: new Date().toISOString(),
      skills: {}
    } as unknown as StoredCharacter;
    await store.saveCharacter(base);
    await store.saveCharacter({ ...base, level: 9, silver: 1234 });
    const all = await store.getAllCharacters();
    expect(all).toHaveLength(1);
    expect(all[0].level).toBe(9);
    expect(all[0].silver).toBe(1234);
  });

  it('deleteCharacter returns false for a missing character', async () => {
    expect(await store.deleteCharacter('char_nope')).toBe(false);
    const user = await store.createUser('del@test.com', 'pw');
    await store.saveCharacter({
      id: 'char_del_1',
      userId: user.id,
      name: '待刪者',
      level: 1,
      exp: 0,
      silver: 500,
      reputation: 0,
      ancientGold: 0,
      attributes: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
      flags: {},
      createdAt: new Date().toISOString(),
      skills: {}
    } as unknown as StoredCharacter);
    expect(await store.deleteCharacter('char_del_1')).toBe(true);
    expect(await store.getCharacterById('char_del_1')).toBeUndefined();
  });

  it('forum: seeds NPC posts on first read, round-trips posts and replies', async () => {
    const all = await store.getPostsByBoard('all');
    // 5 篇 NPC 歷史貼文 + 3 篇教學文；'all' 排除地下板（post_stir_1）。
    expect(all).toHaveLength(7);
    expect(all.some((p) => p.id === 'post_stir_1')).toBe(false);
    const stir = await store.getPostsByBoard('stir_underground');
    expect(stir.map((p) => p.id)).toEqual(['post_stir_1']);
    const auction = await store.getPostById('post_auction_1');
    expect(auction?.postType).toBe('auction');
    expect(auction?.currentHighestBid).toBe(300);
    expect(auction?.auctionItemId).toBe('WP01101');

    await store.createPost({
      id: 'post_test_1',
      boardId: 'announcements',
      authorId: 'char_x',
      authorName: '測試者',
      title: '測試標題',
      content: '測試內容',
      postType: 'general',
      pushCount: 0,
      booCount: 0,
      reputationRequired: 0,
      isLocked: false,
      createdAt: new Date().toISOString()
    } as never);
    const created = await store.getPostById('post_test_1');
    expect(created?.title).toBe('測試標題');
    await store.addReply({
      id: 'rep_test_1',
      postId: 'post_test_1',
      authorId: 'char_y',
      authorName: '回覆者',
      content: '回覆內容',
      escrowLocked: false,
      createdAt: new Date().toISOString()
    } as never);
    expect(await store.getReplies('post_test_1')).toHaveLength(1);
    expect((await store.getReplies('post_guide_1')).map((r) => r.id)).toEqual(['reply_1']);

    const voted = { ...(created as any), pushCount: 3 } as never;
    await store.savePost(voted);
    expect((await store.getPostById('post_test_1'))?.pushCount).toBe(3);
  });

  it('mail: sendMail newest-first, updateMail marks claimed', async () => {
    await store.sendMail({
      id: 'mail_1', characterId: 'char_m1', title: '第一封', content: 'a',
      rewardSilver: 100, isRead: false, isClaimed: false, createdAt: '2026-01-01T00:00:00.000Z'
    } as never);
    await store.sendMail({
      id: 'mail_2', characterId: 'char_m1', title: '第二封', content: 'b',
      rewardSilver: 0, isRead: false, isClaimed: false, createdAt: '2026-01-02T00:00:00.000Z'
    } as never);
    const mails = await store.getMailsForCharacter('char_m1');
    expect(mails.map((m) => m.id)).toEqual(['mail_2', 'mail_1']);
    await store.updateMail({ ...mails[0], isRead: true, isClaimed: true });
    const after = await store.getMailsForCharacter('char_m1');
    expect(after[0].isClaimed).toBe(true);
    expect(after[0].isRead).toBe(true);
  });

  it('chat: seeds the welcome message, round-trips posted messages', async () => {
    const seeded = await store.getChatMessages();
    expect(seeded).toHaveLength(1);
    expect(seeded[0].id).toBe('msg_init_1');
    await store.addChatMessage({
      id: 'msg_test_1', channelId: 'tavern_hall', senderId: 'char_c1',
      senderName: '測試者', content: '大家好', timestamp: new Date().toISOString()
    });
    const messages = await store.getChatMessages();
    expect(messages).toHaveLength(2);
    expect(messages[1].content).toBe('大家好');
    expect(messages[1].channelId).toBe('tavern_hall');
  });

  it('party and mission: round-trip through D1 rows', async () => {
    const party = {
      id: 'party_test_1',
      leaderId: 'char_p1',
      destination: '綠洲外圍',
      status: 'recruiting',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 8, requiredRoles: { vanguard: 1, scout: 1 } },
      members: [{ characterId: 'char_p1', name: '隊長', role: 'vanguard', isLeader: true, joinedAt: new Date().toISOString() }],
      pendingApplicants: [],
      createdAt: new Date().toISOString()
    } as never;
    await store.createParty(party);
    expect((await store.getPartyById('party_test_1'))?.destination).toBe('綠洲外圍');
    expect(await store.listRecruitingParties()).toHaveLength(1);
    await store.saveParty({ ...(party as any), status: 'in_mission' } as never);
    expect(await store.listRecruitingParties()).toHaveLength(0);

    await store.createMissionSession({
      id: 'mission_test_1', partyId: 'party_test_1', destination: '綠洲外圍',
      currentTick: 0, maxTicks: 8, status: 'in_progress',
      poolTokensJson: '[]', logsJson: '["[開始冒險]"]',
      createdAt: new Date().toISOString(), lastTickAt: new Date().toISOString()
    });
    const session = await store.getMissionSessionById('mission_test_1');
    expect(session?.status).toBe('in_progress');
    expect(session?.maxTicks).toBe(8);
    await store.saveMissionSession({ ...(session as any), currentTick: 1 } as never);
    expect((await store.getMissionSessionById('mission_test_1'))?.currentTick).toBe(1);
  });

  it('game-data state: act progress, learned skills, seed-mail state', async () => {
    expect(await store.getCompletedActs('char_g1')).toEqual([]);
    const completed = await store.markActCompleted('char_g1', 'act_10000_00');
    expect(completed).toEqual(['act_10000_00']);
    expect(await store.markActCompleted('char_g1', 'act_10000_00')).toEqual(['act_10000_00']);

    await store.addLearnedSkill('char_g1', 'SK10102');
    await store.addLearnedSkill('char_g1', 'SK10102');
    expect(await store.getLearnedSkills('char_g1')).toEqual(['SK10102']);

    const sent = await store.sendMailToCharacter('char_g1', 'ML00003');
    expect(sent?.mailId).toBe('ML00003');
    const again = await store.sendMailToCharacter('char_g1', 'ML00003');
    expect(again?.id).toBe(sent?.id);
    await store.markUserMailClaimed('char_g1', 'ML00003');
    expect((await store.getUserMails('char_g1'))[0].isClaimed).toBe(true);

    // 預設信首次領取時尚無 UserMail 列：markUserMailClaimed 須 upsert，
    // 否則 UPDATE 命中 0 列、重複領取仍會成功。
    await store.markUserMailClaimed('char_g1', 'ML00001');
    const ml00001 = (await store.getUserMails('char_g1')).find((m) => m.mailId === 'ML00001');
    expect(ml00001?.isClaimed).toBe(true);
  });
});
