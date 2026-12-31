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
import worker, { type Env } from '../../worker';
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
    "commissionId" TEXT,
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
    "commissionId" TEXT,
    "currentTick" INTEGER NOT NULL DEFAULT 0,
    "maxTicks" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'in_progress',
    "poolTokensJson" TEXT NOT NULL DEFAULT '[]',
    "logsJson" TEXT NOT NULL DEFAULT '[]',
    "settlementMarkersJson" TEXT,
    "memberSnapshotsJson" TEXT,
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
  );
  -- items_static（MasterItemRecord）精簡版：只留主鍵，流通旗標由 0005 補。
  CREATE TABLE "items_static" (
    "item_code" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "item_type" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 1,
    "base_silver_value" INTEGER NOT NULL DEFAULT 10,
    "max_stack_size" INTEGER NOT NULL DEFAULT 99
  );`,
  // 0005 精簡版：與 src/server/prisma/migrations/0005_step6.sql 一致
  //（另補 VotingEvent 建表：0001 精簡版未含，見 0001 全文）。
  `ALTER TABLE "Party" ADD COLUMN "governanceMode" TEXT NOT NULL DEFAULT 'party_vote';
  ALTER TABLE "Party" ADD COLUMN "maxMembers" INTEGER NOT NULL DEFAULT 8;
  ALTER TABLE "Party" ADD COLUMN "recruitmentMode" TEXT NOT NULL DEFAULT 'open';
  ALTER TABLE "Party" ADD COLUMN "isReady" BOOLEAN NOT NULL DEFAULT false;
  ALTER TABLE "Party" ADD COLUMN "divisionVersion" INTEGER NOT NULL DEFAULT 1;
  ALTER TABLE "Party" ADD COLUMN "lastMemberWaitStartedAt" TEXT;
  CREATE TABLE "PartyMessage" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partyId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  ALTER TABLE "PartyMessage" ADD COLUMN "kind" TEXT NOT NULL DEFAULT 'chat';
  ALTER TABLE "PartyMessage" ADD COLUMN "payloadJson" TEXT;
  CREATE TABLE "DivisionProposal" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "partyId" TEXT NOT NULL,
    "proposerCharacterId" TEXT NOT NULL,
    "proposerName" TEXT NOT NULL,
    "divisionJson" TEXT NOT NULL,
    "version" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  ALTER TABLE "DivisionProposal" ADD COLUMN "fitSummaryJson" TEXT;
  ALTER TABLE "Character" ADD COLUMN "snapshotVisible" BOOLEAN NOT NULL DEFAULT true;
  ALTER TABLE "Character" ADD COLUMN "rebirthCount" INTEGER NOT NULL DEFAULT 0;
  ALTER TABLE "Character" ADD COLUMN "rebirthQuestUnlocked" BOOLEAN NOT NULL DEFAULT false;
  ALTER TABLE "items_static" ADD COLUMN "auctionable" BOOLEAN NOT NULL DEFAULT true;
  ALTER TABLE "items_static" ADD COLUMN "mailable" BOOLEAN NOT NULL DEFAULT true;
  ALTER TABLE "items_static" ADD COLUMN "sellableToShop" BOOLEAN NOT NULL DEFAULT true;
  ALTER TABLE "items_static" ADD COLUMN "droppable" BOOLEAN NOT NULL DEFAULT true;
  ALTER TABLE "items_static" ADD COLUMN "storable" BOOLEAN NOT NULL DEFAULT true;
  ALTER TABLE "items_static" ADD COLUMN "boundOnAcquire" BOOLEAN NOT NULL DEFAULT false;
  ALTER TABLE "items_static" ADD COLUMN "acquisition" TEXT NOT NULL DEFAULT 'any';
  CREATE TABLE "VotingEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "missionSessionId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "optionsJson" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'voting',
    "captainDominantBias" TEXT,
    "resolvedOptionId" TEXT,
    "votedCharacterIdsJson" TEXT NOT NULL DEFAULT '[]',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" DATETIME NOT NULL
  );
  CREATE TABLE "CommissionReport" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "missionSessionId" TEXT NOT NULL,
    "partyId" TEXT NOT NULL,
    "destination" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "reportJson" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CommissionReport_missionSessionId_key" UNIQUE ("missionSessionId")
  );`,
  // 0009：SsoTicket（取代行程內 Map）。
  `CREATE TABLE "SsoTicket" (
    "ticket" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "characterId" TEXT NOT NULL,
    "expiresAt" TEXT NOT NULL
  );`
];

describe('D1Store', () => {
  let store: D1Store;
  let sqlite: DatabaseSyncType;

  beforeEach(() => {
    sqlite = new DatabaseSync(':memory:');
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
    // 5 篇 NPC 歷史貼文 + 3 篇教學文 + 1 篇幕 2-2 藥水拼圖 + 9 篇系統劇情討論帖；'all' 排除地下板（post_stir_1）。
    expect(all).toHaveLength(17);
    expect(all.some((p) => p.id === 'post_stir_1')).toBe(false);
    expect(all.some((p) => p.id === 'post_puzzle_2_2')).toBe(true);
    expect(all.some((p) => p.id === 'post_story_discuss_prologue')).toBe(true);
    expect(all.some((p) => p.id === 'post_story_discuss_ch2_end')).toBe(true);
    expect(all.some((p) => p.id === 'post_story_discuss_ch3_p1')).toBe(true);
    expect(all.some((p) => p.id === 'post_story_discuss_ch3_p2')).toBe(true);
    expect(all.some((p) => p.id === 'post_story_discuss_north')).toBe(true);
    expect(all.some((p) => p.id === 'post_story_discuss_finale')).toBe(true);
    const stir = await store.getPostsByBoard('stir_underground');
    expect(stir.map((p) => p.id)).toEqual(['post_stir_0', 'post_stir_1']);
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

    // 存量 DB 補齊：即使 post_guide_1 已存在，刪除 post_puzzle_2_2 後再次讀取應自動補回至 main_story
    await (store as any).db.prepare(`DELETE FROM "ForumPost" WHERE "id" = 'post_puzzle_2_2'`).run();
    const storyAfterBackfill = await store.getPostsByBoard('main_story');
    expect(storyAfterBackfill.some((p) => p.id === 'post_puzzle_2_2')).toBe(true);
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

    await store.createParty({
      id: 'party_comm_1',
      leaderId: 'char_p1',
      destination: '聖都外圍',
      commissionId: 'CM40201',
      status: 'recruiting',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 8, requiredRoles: { vanguard: 1, scout: 1 } },
      members: [{ characterId: 'char_p1', name: '隊長', role: 'vanguard', isLeader: true, joinedAt: new Date().toISOString() }],
      pendingApplicants: [],
      createdAt: new Date().toISOString()
    } as never);
    expect((await store.getPartyById('party_comm_1'))?.commissionId).toBe('CM40201');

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

  it('step6: party bias/governance/settings, ready flow, voting events, commission reports', async () => {
    const party = {
      id: 'party_step6_1',
      leaderId: 'char_p1',
      destination: '綠洲外圍',
      status: 'recruiting',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 8, requiredRoles: { vanguard: 1, scout: 1 } },
      members: [
        { characterId: 'char_p1', name: '隊長', role: 'vanguard', isLeader: true, joinedAt: new Date().toISOString() },
        { characterId: 'char_p2', name: '隊員', role: 'scout', isLeader: false, joinedAt: new Date().toISOString() }
      ],
      pendingApplicants: [],
      createdAt: new Date().toISOString()
    } as never;
    // 未指定時 bias 預設 CAUTIOUS、governance 預設 party_vote、
    // 上限 8、招募 open、未 ready、分工版本 1。
    await store.createParty(party);
    expect(await store.getPartyBias('party_step6_1')).toBe('CAUTIOUS');
    expect(await store.getPartyGovernanceMode('party_step6_1')).toBe('party_vote');
    expect(await store.getPartySettings('party_step6_1')).toEqual({
      maxMembers: 8, recruitmentMode: 'open', isReady: false, divisionVersion: 1,
      lastMemberWaitStartedAt: null
    });
    // 指定 AGGRESSIVE + captain_dictate + 上限 2 + 審核制後讀回一致。
    // 第二隊用不同成員，以便分別驗證兩隊的 ready 狀態。
    const party2 = {
      ...(party as any),
      id: 'party_step6_2',
      leaderId: 'char_p3',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 8, requiredRoles: { vanguard: 1, scout: 1 } },
      members: [
        { characterId: 'char_p3', name: '隊長二', role: 'vanguard', isLeader: true, joinedAt: new Date().toISOString() },
        { characterId: 'char_p4', name: '隊員二', role: 'scout', isLeader: false, joinedAt: new Date().toISOString() }
      ]
    } as never;
    await store.createParty(party2, {
      captainDominantBias: 'AGGRESSIVE', governanceMode: 'captain_dictate',
      maxMembers: 2, recruitmentMode: 'approval_required'
    });
    expect(await store.getPartyBias('party_step6_2')).toBe('AGGRESSIVE');
    expect(await store.getPartyGovernanceMode('party_step6_2')).toBe('captain_dictate');
    expect(await store.getPartySettings('party_step6_2')).toEqual({
      maxMembers: 2, recruitmentMode: 'approval_required', isReady: false, divisionVersion: 1,
      lastMemberWaitStartedAt: null
    });

    // ready：上限 8 的隊伍全員 ready 仍不滿員，isReady 保持 false，
    // 但個人 ready 可被找出（出戰鎖定的 ready 鎖）。
    // 版本號須帶對：帶錯版本不寫入。
    await expect(store.setMemberReady('party_step6_1', 'char_p1', 99)).rejects.toThrow(
      'Division version mismatch'
    );
    const r1 = await store.setMemberReady('party_step6_1', 'char_p1', 1);
    expect(r1.changed).toBe(true);
    expect(r1.isReady).toBe(false);
    await store.setMemberReady('party_step6_1', 'char_p2', 1);
    expect((await store.getPartySettings('party_step6_1')).isReady).toBe(false);
    expect(await store.findReadyPartyForCharacter('char_p1')).toEqual({ partyId: 'party_step6_1' });
    expect(await store.findReadyPartyForCharacter('char_nobody')).toBeUndefined();
    // 重複按準備完成為冪等，不重寫。
    expect((await store.setMemberReady('party_step6_1', 'char_p1', 1)).changed).toBe(false);
    // 上限 2 的隊伍：第一人 ready 時滿員且只剩一人未 ready，等待期起算；
    // 第二人 ready 後滿員＋全員 ready，isReady 寫成 true、等待期清除。
    await store.setMemberReady('party_step6_2', 'char_p3', 1);
    const settingsAfterOne = await store.getPartySettings('party_step6_2');
    expect(settingsAfterOne.isReady).toBe(false);
    expect(settingsAfterOne.lastMemberWaitStartedAt).not.toBeNull();
    expect((await store.listPartiesWithActiveWait()).map((p) => p.id)).toEqual(['party_step6_2']);
    const r2 = await store.setMemberReady('party_step6_2', 'char_p4', 1);
    expect(r2.isReady).toBe(true);
    expect(r2.lastMemberWaitStartedAt).toBeNull();
    expect((await store.getPartySettings('party_step6_2')).isReady).toBe(true);
    expect((await store.listReadyParties()).map((p) => p.id)).toEqual(['party_step6_2']);
    expect(await store.listPartiesWithActiveWait()).toEqual([]);
    // 整隊已 ready 時成員仍被視為鎖定（出發前快照已鎖定）。
    expect(await store.findReadyPartyForCharacter('char_p3')).toEqual({ partyId: 'party_step6_2' });
    // 非成員按準備完成應報錯。
    await expect(store.setMemberReady('party_step6_2', 'char_nobody', 1)).rejects.toThrow(
      'Character is not a member of this party'
    );

    await store.createMissionSession({
      id: 'mission_step6_1', partyId: 'party_step6_1', destination: '綠洲外圍',
      currentTick: 2, maxTicks: 8, status: 'in_progress',
      poolTokensJson: '[]', logsJson: '[]',
      createdAt: new Date().toISOString(), lastTickAt: new Date().toISOString()
    });
    const session = await store.getMissionSessionById('mission_step6_1');
    expect(session?.currentTick).toBe(2);
    // 進行中委託的成員可被找出；非成員找不到。
    expect(await store.findActiveMissionForCharacter('char_p2')).toEqual({
      missionId: 'mission_step6_1', partyId: 'party_step6_1'
    });
    expect(await store.findActiveMissionForCharacter('char_nobody')).toBeUndefined();

    const now = new Date().toISOString();
    await store.createVotingEventRow({
      id: 'evt_step6_1', missionSessionId: 'mission_step6_1', title: '沙暴', description: '沙暴將至',
      optionsJson: JSON.stringify([{ id: 'opt_a', text: '正面突破', voteCount: 0 }]),
      status: 'voting', captainDominantBias: 'CAUTIOUS', votedCharacterIdsJson: '[]',
      createdAt: now, expiresAt: new Date(Date.now() + 900000).toISOString()
    });
    const evt = await store.getVotingEventById('evt_step6_1');
    expect(evt?.status).toBe('voting');
    expect(evt?.captainDominantBias).toBe('CAUTIOUS');
    await store.saveVotingEvent({ ...(evt as any), status: 'resolved', resolvedOptionId: 'opt_a' } as never);
    expect((await store.getVotingEventById('evt_step6_1'))?.status).toBe('resolved');
    expect(await store.listVotingEventsForMission('mission_step6_1')).toHaveLength(1);

    await store.saveCommissionReport({
      id: 'report_mission_step6_1', missionSessionId: 'mission_step6_1',
      partyId: 'party_step6_1', destination: '綠洲外圍', status: 'completed',
      reportJson: JSON.stringify({ missionId: 'mission_step6_1', ticks: [] }), createdAt: now
    });
    const report = await store.getCommissionReportByMission('mission_step6_1');
    expect(report?.status).toBe('completed');
    expect(JSON.parse(report?.reportJson ?? '{}').missionId).toBe('mission_step6_1');
  });

  it('step6: character snapshot/rebirth flags round-trip with defaults', async () => {
    const user = await store.createUser('flags@test.com', 'pw');
    const base = {
      id: 'char_flags_1',
      userId: user.id,
      name: '旗標測試',
      playerName: '旗標測試',
      gender: 'female',
      race: 'human',
      background: 'commoner',
      level: 1,
      exp: 0,
      silver: 500,
      reputation: 0,
      ancientGold: 0,
      attributes: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
      skills: {},
      createdAt: new Date().toISOString()
    };
    // 未指定時沿用欄位預設：快照開啟、轉生 0 次、門檻未滿足。
    await store.saveCharacter(base as never);
    const saved = await store.getCharacterById('char_flags_1');
    expect(saved?.snapshotVisible).toBe(true);
    expect(saved?.rebirthCount).toBe(0);
    expect(saved?.rebirthQuestUnlocked).toBe(false);
    // 指定值後讀回一致。
    await store.saveCharacter({
      ...base,
      snapshotVisible: false,
      rebirthCount: 3,
      rebirthQuestUnlocked: true
    } as never);
    const updated = await store.getCharacterById('char_flags_1');
    expect(updated?.snapshotVisible).toBe(false);
    expect(updated?.rebirthCount).toBe(3);
    expect(updated?.rebirthQuestUnlocked).toBe(true);
  });

  it('step6: waiting room — division proposals, close-recruitment, wait timeout, messages', async () => {
    const party = {
      id: 'party_wait_1',
      leaderId: 'char_w1',
      destination: '綠洲外圍',
      status: 'recruiting',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 3, requiredRoles: { vanguard: 1, scout: 1 } },
      members: [
        { characterId: 'char_w1', name: '隊長', role: 'vanguard', isLeader: true, joinedAt: new Date().toISOString() },
        { characterId: 'char_w2', name: '隊員甲', role: 'scout', isLeader: false, joinedAt: new Date().toISOString() },
        { characterId: 'char_w3', name: '隊員乙', role: 'support', isLeader: false, joinedAt: new Date().toISOString() }
      ],
      pendingApplicants: [],
      createdAt: new Date().toISOString()
    } as never;
    await store.createParty(party, { maxMembers: 3, recruitmentMode: 'open' });

    // 隊內訊息：寫入後依舊到新列出。
    const msg = await store.createPartyMessage('party_wait_1', 'char_w1', '隊長', '大家好，先對一下分工。');
    expect(msg.partyId).toBe('party_wait_1');
    expect(msg.content).toBe('大家好，先對一下分工。');
    await store.createPartyMessage('party_wait_1', 'char_w2', '隊員甲', '我守後排。');
    const messages = await store.listPartyMessages('party_wait_1');
    expect(messages.map((m) => m.authorName)).toEqual(['隊長', '隊員甲']);

    // 分工提案：隊長提案即套用——崗位重排、版本＋1、舊 ready 失效。
    // 適配摘要（party scope）隨提案存為快照。
    const sampleFit = {
      scope: 'party',
      requirements: [
        { id: 'role:vanguard', label: '前鋒至少 1 名', coverage: 'covered', note: '已有 1 名，滿足' },
        { id: 'role:scout', label: '斥候至少 1 名', coverage: 'covered', note: '已有 1 名，滿足' }
      ],
      member: { characterId: 'char_w1', name: '隊長', role: 'scout', level: 1, fills: ['role:scout'] },
      members: [
        { characterId: 'char_w1', name: '隊長', role: 'scout', level: 1, fills: ['role:scout'] },
        { characterId: 'char_w2', name: '隊員甲', role: 'vanguard', level: 1, fills: ['role:vanguard'] },
        { characterId: 'char_w3', name: '隊員乙', role: 'support', level: 1, fills: [] }
      ]
    };
    await store.setMemberReady('party_wait_1', 'char_w1', 1);
    const { proposal, divisionVersion } = await store.applyDivisionProposal(
      'party_wait_1', 'char_w1', '隊長',
      [
        { characterId: 'char_w1', role: 'scout' },
        { characterId: 'char_w2', role: 'vanguard' },
        { characterId: 'char_w3', role: 'support' }
      ],
      sampleFit
    );
    expect(divisionVersion).toBe(2);
    expect(proposal.version).toBe(2);
    expect(JSON.parse(proposal.divisionJson)).toHaveLength(3);
    expect(JSON.parse(proposal.fitSummaryJson ?? '{}').requirements).toHaveLength(2);
    const afterProposal = await store.getPartyById('party_wait_1');
    expect(afterProposal?.members.find((m) => m.characterId === 'char_w1')?.role).toBe('scout');
    expect(afterProposal?.members.find((m) => m.characterId === 'char_w2')?.role).toBe('vanguard');
    // 提案前已 ready 的隊長，提案後 ready 失效（舊版本號不再算數）。
    expect(await store.findReadyPartyForCharacter('char_w1')).toBeUndefined();
    // 舊版本號按準備完成應報錯；新版本號才接受。
    await expect(store.setMemberReady('party_wait_1', 'char_w1', 1)).rejects.toThrow(
      'Division version mismatch'
    );
    await store.setMemberReady('party_wait_1', 'char_w1', 2);
    await store.setMemberReady('party_wait_1', 'char_w2', 2);
    // 滿員（3/3）且只剩一人未 ready：等待期起算。
    const waiting = await store.getPartySettings('party_wait_1');
    expect(waiting.lastMemberWaitStartedAt).not.toBeNull();
    // 未滿 15 分鐘不移出；滿 15 分鐘移出最後一人，ready 全部失效。
    expect(
      await store.checkLastMemberWaitTimeout('party_wait_1', new Date(Date.now() + 14 * 60 * 1000))
    ).toEqual({ timedOut: false });
    const timeout = await store.checkLastMemberWaitTimeout(
      'party_wait_1',
      new Date(Date.now() + 16 * 60 * 1000)
    );
    expect(timeout).toEqual({ timedOut: true, removedCharacterId: 'char_w3' });
    const afterTimeout = await store.getPartyById('party_wait_1');
    expect(afterTimeout?.members.map((m) => m.characterId)).toEqual(['char_w1', 'char_w2']);
    expect(await store.findReadyPartyForCharacter('char_w1')).toBeUndefined();
    expect((await store.getPartySettings('party_wait_1')).isReady).toBe(false);
    expect((await store.getPartySettings('party_wait_1')).lastMemberWaitStartedAt).toBeNull();
    // 提案紀錄仍在（新到舊）。
    const proposals = await store.listDivisionProposals('party_wait_1');
    expect(proposals).toHaveLength(1);
    expect(proposals[0].version).toBe(2);

    // 提前關閉招募：非隊長 403 意義的錯誤；隊長關閉後上限＝現有人數 2。
    await expect(store.closeRecruitment('party_wait_1', 'char_w2')).rejects.toThrow(
      'Only party leader can close recruitment'
    );
    const closed = await store.closeRecruitment('party_wait_1', 'char_w1');
    expect(closed.maxMembers).toBe(2);
    expect((await store.getPartySettings('party_wait_1')).maxMembers).toBe(2);
    expect(closed.party.rule.maxMembers).toBe(2);
    // 關閉後全員 ready 即可滿員 ready（兩人皆須重按：超時已清掉 ready）。
    await store.setMemberReady('party_wait_1', 'char_w1', 2);
    const closedReady = await store.setMemberReady('party_wait_1', 'char_w2', 2);
    expect(closedReady.isReady).toBe(true);

    // 分工覆蓋驗證：缺人或重複皆報錯。
    await expect(
      store.applyDivisionProposal('party_wait_1', 'char_w1', '隊長', [
        { characterId: 'char_w1', role: 'vanguard' }
      ])
    ).rejects.toThrow('Division must cover every member exactly once');

    // 隊長移除隊員（止血）：隊長本人不可移除、非成員不可移除；
    // 移除後分工有缺口，ready 全部失效。
    await expect(store.removeMember('party_wait_1', 'char_w1')).rejects.toThrow(
      'Cannot remove the party leader'
    );
    await expect(store.removeMember('party_wait_1', 'char_nobody')).rejects.toThrow(
      'Character is not a member of this party'
    );
    const removed = await store.removeMember('party_wait_1', 'char_w2');
    expect(removed.removedCharacterId).toBe('char_w2');
    const afterRemove = await store.getPartyById('party_wait_1');
    expect(afterRemove?.members.map((m) => m.characterId)).toEqual(['char_w1']);
    expect(await store.findReadyPartyForCharacter('char_w1')).toBeUndefined();

    // 構築提議訊息：kind=build_proposal，結構化內容帶目標成員。
    const buildMsg = await store.createPartyMessage('party_wait_1', 'char_w1', '隊長', '請把後排技能換成治療。', {
      kind: 'build_proposal',
      payload: { targetCharacterId: 'char_w1' }
    });
    expect(buildMsg.kind).toBe('build_proposal');
    expect(JSON.parse(buildMsg.payloadJson ?? '{}')).toEqual({ targetCharacterId: 'char_w1' });
    const allMessages = await store.listPartyMessages('party_wait_1');
    expect(allMessages.map((m) => m.kind)).toEqual(['chat', 'chat', 'build_proposal']);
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

  it('step7: listDueInProgressMissions 只列到期進行中委託；getActiveMissionSessionByPartyId 只找進行中者', async () => {
    const now = new Date();
    const iso = (d: Date) => d.toISOString();
    const old = new Date(now.getTime() - 20 * 60 * 1000).toISOString();
    const mkParty = (id: string) =>
      ({
        id,
        leaderId: 'char_p1',
        destination: '綠洲外圍',
        status: 'recruiting',
        rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 8, requiredRoles: { vanguard: 1, scout: 1 } },
        members: [{ characterId: 'char_p1', name: '隊長', role: 'vanguard', isLeader: true, joinedAt: iso(now) }],
        pendingApplicants: [],
        createdAt: iso(now)
      }) as never;
    for (const id of ['party_step7_due', 'party_step7_fresh', 'party_step7_done', 'party_step7_full']) {
      await store.createParty(mkParty(id));
    }
    const mkSession = (id: string, partyId: string, currentTick: number, status: string, lastTickAt: string) => ({
      id,
      partyId,
      destination: '綠洲外圍',
      currentTick,
      maxTicks: 8,
      status,
      poolTokensJson: '[]',
      logsJson: '[]',
      createdAt: iso(now),
      lastTickAt
    });
    // 到期（20 分鐘前）：只此一筆應被列出。
    await store.createMissionSession(mkSession('mission_step7_due', 'party_step7_due', 2, 'in_progress', old));
    // 未到期（剛 tick）：不列。
    await store.createMissionSession(mkSession('mission_step7_fresh', 'party_step7_fresh', 1, 'in_progress', iso(now)));
    // 已結算（即使 lastTickAt 舊）：不列。
    await store.createMissionSession(mkSession('mission_step7_done', 'party_step7_done', 8, 'completed', old));
    // 已跑滿（in_progress 但 currentTick == maxTicks）：不列。
    await store.createMissionSession(mkSession('mission_step7_full', 'party_step7_full', 8, 'in_progress', old));
    expect((await store.listDueInProgressMissions(now)).map((m) => m.id)).toEqual(['mission_step7_due']);
    // 推進後 lastTickAt 更新為當下：同一時間帶再查即不到期（Cron 冪等第一層）。
    const due = await store.getMissionSessionById('mission_step7_due');
    await store.saveMissionSession({ ...(due as any), currentTick: 3, lastTickAt: iso(now) } as never);
    expect(await store.listDueInProgressMissions(now)).toEqual([]);
    // 進行中委託按隊伍查得到；已結算隊伍查不到；不存在的隊伍查不到。
    expect((await store.getActiveMissionSessionByPartyId('party_step7_due'))?.id).toBe('mission_step7_due');
    expect(await store.getActiveMissionSessionByPartyId('party_step7_done')).toBeUndefined();
    expect(await store.getActiveMissionSessionByPartyId('party_nobody')).toBeUndefined();
  });

  it('persists SSO ticket in D1, consumes once across fresh D1Store instances, and rejects replay', async () => {
    const now = Date.UTC(2026, 11, 13, 8, 0, 0);
    const ticket = await store.createSsoTicket('user_1', 'CH001', 5 * 60 * 1000, now);
    expect(ticket).toMatch(/^sso_[0-9a-f]{32}$/);

    const row = sqlite.prepare('SELECT "ticket", "userId", "characterId", "expiresAt" FROM "SsoTicket" WHERE "ticket" = ?').get(ticket) as {
      ticket: string;
      userId: string;
      characterId: string;
      expiresAt: string;
    };
    expect(row).toEqual({
      ticket,
      userId: 'user_1',
      characterId: 'CH001',
      expiresAt: new Date(now + 5 * 60 * 1000).toISOString()
    });

    // Fresh D1Store instance sharing the same DB simulates another Worker isolate.
    const freshStore = new D1Store(createFakeD1(sqlite));
    const first = await freshStore.consumeSsoTicket(ticket, now + 1000);
    expect(first).toEqual({ valid: true, userId: 'user_1', characterId: 'CH001' });

    // Row must be deleted on first consume; second consume must fail.
    const remaining = sqlite.prepare('SELECT COUNT(*) as cnt FROM "SsoTicket" WHERE "ticket" = ?').get(ticket) as { cnt: number };
    expect(remaining.cnt).toBe(0);
    const second = await freshStore.consumeSsoTicket(ticket, now + 2000);
    expect(second).toEqual({ valid: false, reason: 'NOT_FOUND' });
  });

  it('rejects expired SSO ticket and deletes the expired row', async () => {
    const now = Date.UTC(2026, 11, 13, 8, 0, 0);
    const ticket = await store.createSsoTicket('user_2', 'CH002', 5 * 60 * 1000, now);

    const expiredResult = await store.consumeSsoTicket(ticket, now + 5 * 60 * 1000 + 1);
    expect(expiredResult).toEqual({ valid: false, reason: 'EXPIRED' });

    const remaining = sqlite.prepare('SELECT COUNT(*) as cnt FROM "SsoTicket" WHERE "ticket" = ?').get(ticket) as { cnt: number };
    expect(remaining.cnt).toBe(0);

    const missingResult = await store.consumeSsoTicket('sso_nonexistent', now);
    expect(missingResult).toEqual({ valid: false, reason: 'NOT_FOUND' });
  });

  it('12b: enforces commission minMembers bound on POST /api/parties and closeRecruitment', async () => {
    const env = { DB: (store as unknown as { db: D1Database }).db } as unknown as Env;
    const nowIso = new Date().toISOString();

    // 1. Legacy POST /api/parties is locked down to 410 GONE (wiring-06; party creation moved to MCP game_form_party)
    const createRes = await worker.fetch(
      new Request('http://localhost/api/parties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leaderId: 'char_min_1',
          leaderRole: 'vanguard',
          destination: '測試區域',
          commissionId: 'CM40205',
          maxMembers: 2
        })
      }),
      env
    );
    expect(createRes.status).toBe(410);
    const createBody = (await createRes.json()) as { error?: string };
    expect(createBody.error).toBe('ENDPOINT_DEPRECATED');

    // 2. Active recruiting party for CM40205 with 2 members & maxMembers: 5 -> closeRecruitment rejected (400) & maxMembers unchanged
    await store.createParty(
      {
        id: 'party_min_2',
        leaderId: 'char_min_1',
        destination: '測試區域',
        commissionId: 'CM40205',
        status: 'recruiting',
        rule: {
          type: 'open',
          departureRule: 'manual_by_leader',
          maxMembers: 5,
          requiredRoles: { vanguard: 1, scout: 1 }
        },
        members: [
          { characterId: 'char_min_1', name: '隊長', role: 'vanguard', isLeader: true, joinedAt: nowIso },
          { characterId: 'char_min_2', name: '隊員二', role: 'scout', isLeader: false, joinedAt: nowIso }
        ],
        pendingApplicants: [],
        createdAt: nowIso
      } as never,
      { maxMembers: 5 }
    );

    await expect(store.closeRecruitment('party_min_2', 'char_min_1', 3)).rejects.toThrow();
    const closeFailRes = await worker.fetch(
      new Request('http://localhost/api/parties/party_min_2/close-recruitment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leaderId: 'char_min_1' })
      }),
      env
    );
    expect(closeFailRes.status).toBe(410);
    expect((await store.getPartyById('party_min_2'))?.rule.maxMembers).toBe(5);
    expect((await store.getPartySettings('party_min_2')).maxMembers).toBe(5);

    // 3. Active recruiting party for CM40205 with 3 members & maxMembers: 5 -> closeRecruitment updates maxMembers to 3
    await store.createParty(
      {
        id: 'party_min_3',
        leaderId: 'char_min_1',
        destination: '測試區域',
        commissionId: 'CM40205',
        status: 'recruiting',
        rule: {
          type: 'open',
          departureRule: 'manual_by_leader',
          maxMembers: 5,
          requiredRoles: { vanguard: 1, scout: 1 }
        },
        members: [
          { characterId: 'char_min_1', name: '隊長', role: 'vanguard', isLeader: true, joinedAt: nowIso },
          { characterId: 'char_min_2', name: '隊員二', role: 'scout', isLeader: false, joinedAt: nowIso },
          { characterId: 'char_min_3', name: '隊員三', role: 'vanguard', isLeader: false, joinedAt: nowIso }
        ],
        pendingApplicants: [],
        createdAt: nowIso
      } as never,
      { maxMembers: 5 }
    );

    const closed = await store.closeRecruitment('party_min_3', 'char_min_1', 3);
    expect(closed.maxMembers).toBe(3);
    expect((await store.getPartyById('party_min_3'))?.rule.maxMembers).toBe(3);
    expect((await store.getPartySettings('party_min_3')).maxMembers).toBe(3);
  });

  it('resetPartyAfterMission clears in_mission, commissionId, isReady, and member ready flags', async () => {
    const nowIso = new Date().toISOString();
    await store.createParty(
      {
        id: 'party_reset_1',
        leaderId: 'char_reset_1',
        destination: '測試區域',
        commissionId: 'CM40201',
        status: 'in_mission',
        rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 4, lootContract: 'leader_assign' },
        members: [
          { characterId: 'char_reset_1', name: '隊長', role: 'vanguard', isLeader: true, ready: true, readyDivisionVersion: 2, joinedAt: nowIso },
          { characterId: 'char_reset_2', name: '隊員', role: 'scout', isLeader: false, ready: true, readyDivisionVersion: 2, joinedAt: nowIso }
        ],
        pendingApplicants: [],
        createdAt: nowIso
      } as never
    );
    sqlite.prepare('UPDATE "Party" SET "isReady" = 1, "lastMemberWaitStartedAt" = ? WHERE "id" = ?').run(nowIso, 'party_reset_1');

    await store.resetPartyAfterMission('party_reset_1');

    const party = await store.getPartyById('party_reset_1');
    expect(party?.status).toBe('recruiting');
    expect(party?.commissionId).toBeUndefined();
    expect(party?.members[0].ready).toBeUndefined();
    expect(party?.members[0].readyDivisionVersion).toBeUndefined();

    const settings = await store.getPartySettings('party_reset_1');
    expect(settings.isReady).toBe(false);
    expect(settings.lastMemberWaitStartedAt).toBeNull();
  });

  it('updateCommissionReportData updates reportJson with pendingLeaderLoot', async () => {
    const nowIso = new Date().toISOString();
    await store.saveCommissionReport({
      id: 'rep_1',
      missionSessionId: 'ms_report_1',
      partyId: 'party_1',
      destination: '測試區域',
      status: 'completed',
      reportJson: JSON.stringify({
        missionId: 'ms_report_1',
        partyId: 'party_1',
        destination: '測試區域',
        status: 'completed',
        maxTicks: 10,
        completedTick: 10,
        settlementMarkers: {},
        ticks: [],
        votes: [],
        createdAt: nowIso
      }),
      createdAt: nowIso
    });

    await store.updateCommissionReportData('ms_report_1', {
      missionId: 'ms_report_1',
      partyId: 'party_1',
      destination: '測試區域',
      status: 'completed',
      maxTicks: 10,
      completedTick: 10,
      settlementMarkers: {},
      ticks: [],
      votes: [],
      pendingLeaderLoot: [{ itemId: 'IT10001', quantity: 2 }],
      createdAt: nowIso
    });

    const row = await store.getCommissionReportByMission('ms_report_1');
    expect(row).toBeDefined();
    const parsed = JSON.parse(row!.reportJson);
    expect(parsed.pendingLeaderLoot).toEqual([{ itemId: 'IT10001', quantity: 2 }]);
  });
});
