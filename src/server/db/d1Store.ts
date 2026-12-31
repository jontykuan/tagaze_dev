/// <reference path="../../../worker-configuration.d.ts" />
import type { StoredCharacter, StoredMail, StoredPost, StoredReply, UserAccount } from './fileDb';
import { OFFICIAL_TUTORIAL_POSTS } from '../../data/forumTutorials';
import { SHARED_FORUM_SEED_POSTS } from '../../data/forumSeedPosts';
import type { Party } from '../../domain/mission/types';
import type { CommissionReportData } from '../do/spectatorLog';
import type { SsoConsumeResult } from '../../domain/auth/ssoTicketService';

/**
 * D1Store (A 案第 4 步：持久化抽換)
 *
 * D1 背景的 store，照 DataAccessFacade 的方法簽名改成 async，以
 * `env.DB.prepare(sql).bind(...).run()` / `.all()` 做薄 wrapper。
 * 本檔只做型別 import（`import type`，編譯期抹除），不 import fileDb
 * 的執行期程式碼，所以不會把 `fs` / `path` 拖進 Worker bundle。
 *
 * 對照表（欄位以 src/server/prisma/schema.prisma 為準，見各方法註解）：
 * - User：id / email / passwordHash（0002 新增）/ createdAt。
 *   characterIds 不另存欄位，讀取時由 Character.userId 反查。
 * - Character：id / userId / playerName / gender / race / background /
 *   isInitialized / level / exp / silver / reputation / ancientGold /
 *   str / agi / vit / int / dex / luk / spr / createdAt / updatedAt 走欄位；
 *   其餘 StoredCharacter 內容（name、flags、combatStats、skills、
 *   skillThresholdMode / skillThresholds、formulaSlots、escrowSilver、
 *   inventory、equippedItems、learnedSkills、equippedSkills、currentRegion、
 *   currentTownId、currentStoryActId、currentStoryNodeIndex、completedActs、
 *   title、hashId、bio、peakReputation、friends、mailbox 等）走
 *   extraJson JSON 文字欄位（0002 新增）。
 *
 * 範圍：第 4 步只覆蓋 auth 與 character 兩條路由用到的範圍。
 * 第 5 步補上論壇、信件、聊天、隊伍與委託（見下方各節；schema
 * 欄位見 migrations/0003_step5.sql）。
 * 論壇種子貼文：fileDb.seedInitialData 的 5 篇 NPC 歷史貼文 +
 * OFFICIAL_TUTORIAL_POSTS 3 篇教學文；種子貼文缺失時由
 * getPostsByBoard／getPostById 首次讀取時寫入（INSERT OR IGNORE，
 * 固定 id，按種子 id 冪等檢查，多 isolate 併發寫入同一 id 時以主鍵
 * 去重，不會重複）。
 */
export class D1Store {
  constructor(private db: D1Database) {}

  // --- User Operations ---

  public async findUserByEmail(email: string): Promise<UserAccount | undefined> {
    const row = await this.db
      .prepare('SELECT "id", "email", "passwordHash", "createdAt" FROM "User" WHERE "email" = ? COLLATE NOCASE')
      .bind(email)
      .first<UserRow>();
    if (!row) return undefined;
    return this.toUserAccount(row);
  }

  public async getUserById(userId: string): Promise<UserAccount | undefined> {
    const row = await this.db
      .prepare('SELECT "id", "email", "passwordHash", "createdAt" FROM "User" WHERE "id" = ?')
      .bind(userId)
      .first<UserRow>();
    if (!row) return undefined;
    return this.toUserAccount(row);
  }

  /** auth test-accounts 端點用：列出全部帳號（形狀同 fileDb.data.users，含 passwordHash；呼叫端不得回傳該欄位）。 */
  public async getAllUsers(): Promise<UserAccount[]> {
    const res = await this.db
      .prepare('SELECT "id", "email", "passwordHash", "createdAt" FROM "User" ORDER BY "createdAt" ASC')
      .all<UserRow>();
    const users: UserAccount[] = [];
    for (const row of res.results ?? []) {
      users.push(await this.toUserAccount(row));
    }
    return users;
  }

  public async createUser(email: string, passwordHash: string): Promise<UserAccount> {
    // id 格式沿用 fileDb.createUser：user_<millis>_<rand5>。
    const id = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const createdAt = new Date().toISOString();
    await this.db
      .prepare('INSERT INTO "User" ("id", "email", "passwordHash", "createdAt") VALUES (?, ?, ?, ?)')
      .bind(id, email, passwordHash, createdAt)
      .run();
    return { id, email, passwordHash, characterIds: [], createdAt };
  }

  // --- Character Operations ---

  public async getAllCharacters(): Promise<StoredCharacter[]> {
    const res = await this.db
      .prepare('SELECT * FROM "Character" ORDER BY "createdAt" ASC')
      .all<CharacterRow>();
    return (res.results ?? []).map((row) => this.toStoredCharacter(row));
  }

  public async getCharacterById(characterId: string): Promise<StoredCharacter | undefined> {
    const row = await this.db
      .prepare('SELECT * FROM "Character" WHERE "id" = ?')
      .bind(characterId)
      .first<CharacterRow>();
    if (!row) return undefined;
    return this.toStoredCharacter(row);
  }

  public async getCharactersForUser(userId: string): Promise<StoredCharacter[]> {
    try {
      const res = await this.db
        .prepare(
          'SELECT * FROM "Character" WHERE "userId" = ? OR "id" IN (SELECT "characterId" FROM "MusePairing" WHERE "ownerUserId" = ? AND "characterId" IS NOT NULL) ORDER BY "createdAt" ASC'
        )
        .bind(userId, userId)
        .all<CharacterRow>();
      return (res.results ?? []).map((row) => this.toStoredCharacter(row));
    } catch {
      const res = await this.db
        .prepare('SELECT * FROM "Character" WHERE "userId" = ? ORDER BY "createdAt" ASC')
        .bind(userId)
        .all<CharacterRow>();
      return (res.results ?? []).map((row) => this.toStoredCharacter(row));
    }
  }

  /**
   * Upsert 整名角色。單一語句原子寫入：D1 沒有互動式交易，角色存檔
   * 若拆 CharacterSkill / InventoryItem 等子表多語句寫入，中途失敗會
   * 留半成品；extraJson 單列 upsert 沒有這個問題。
   * 注意：不像 fileDb.saveCharacter 會同步寫 inMemoryDb（db.characters）
   * 與 user.characterIds——Worker 沒有跨請求共用記憶體，執行期角色
   * 快取是第 6 步 Durable Objects 的範圍；User 也沒有 characterIds 欄位，
   * 歸屬只由 Character.userId 表達。
   */
  public async saveCharacter(character: StoredCharacter): Promise<void> {
    const row = toCharacterRow(character);
    await this.db
      .prepare(
        `INSERT INTO "Character" ("id", "userId", "playerName", "gender", "race", "background", "isInitialized", "level", "exp", "silver", "reputation", "ancientGold", "str", "agi", "vit", "int", "dex", "luk", "spr", "createdAt", "updatedAt", "extraJson", "snapshotVisible", "rebirthCount", "rebirthQuestUnlocked") ` +
          `VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ` +
          `ON CONFLICT("id") DO UPDATE SET "userId" = excluded."userId", "playerName" = excluded."playerName", "gender" = excluded."gender", "race" = excluded."race", "background" = excluded."background", "isInitialized" = excluded."isInitialized", "level" = excluded."level", "exp" = excluded."exp", "silver" = excluded."silver", "reputation" = excluded."reputation", "ancientGold" = excluded."ancientGold", "str" = excluded."str", "agi" = excluded."agi", "vit" = excluded."vit", "int" = excluded."int", "dex" = excluded."dex", "luk" = excluded."luk", "spr" = excluded."spr", "updatedAt" = excluded."updatedAt", "extraJson" = excluded."extraJson", "snapshotVisible" = excluded."snapshotVisible", "rebirthCount" = excluded."rebirthCount", "rebirthQuestUnlocked" = excluded."rebirthQuestUnlocked"`
      )
      .bind(
        row.id, row.userId, row.playerName, row.gender, row.race, row.background,
        row.isInitialized, row.level, row.exp, row.silver, row.reputation,
        row.ancientGold, row.str, row.agi, row.vit, row.int, row.dex, row.luk,
        row.spr, row.createdAt, row.updatedAt, row.extraJson,
        row.snapshotVisible, row.rebirthCount, row.rebirthQuestUnlocked
      )
      .run();
  }

  public async deleteCharacter(characterId: string): Promise<boolean> {
    const res = await this.db
      .prepare('DELETE FROM "Character" WHERE "id" = ?')
      .bind(characterId)
      .run();
    return (res.meta?.changes ?? 0) > 0;
  }

  // --- Forum Operations (第 5 步實作；欄位見 migrations/0003_step5.sql) ---
  //
  // 對照：ForumPost.mainBoard = StoredPost.boardId、
  // subBoard = subBoardId、reputationMin = reputationRequired；
  // 其餘 StoredPost 欄位（authorName、pushCount、booCount、拍賣欄位）
  // 是 0003 新增欄位。作者可能是 NPC／系統（char_foca、NP05004、
  // system），並非 Character 列；0004 已移除 authorId 的 FK。

  /** fileDb.getPostsByBoard 的篩選語意：boardId 'all' 排除地下板；否則精確比對；subBoardId 有值時再篩；新到舊排序。 */
  public async getPostsByBoard(boardId: string, subBoardId?: string): Promise<StoredPost[]> {
    await this.ensureForumSeeded();
    const rows = await this.db
      .prepare('SELECT * FROM "ForumPost" ORDER BY "createdAt" DESC, "id" DESC')
      .all<ForumPostRow>();
    return (rows.results ?? [])
      .map((row) => toStoredPost(row))
      .filter((p) => {
        const matchesBoard = boardId === 'all' ? p.boardId !== 'stir_underground' : p.boardId === boardId;
        if (!matchesBoard) return false;
        if (subBoardId && p.subBoardId !== subBoardId) return false;
        return true;
      });
  }

  public async getPostById(postId: string): Promise<StoredPost | undefined> {
    await this.ensureForumSeeded();
    const row = await this.db
      .prepare('SELECT * FROM "ForumPost" WHERE "id" = ?')
      .bind(postId)
      .first<ForumPostRow>();
    if (!row) return undefined;
    return toStoredPost(row);
  }

  public async createPost(post: StoredPost): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO "ForumPost" ("id", "authorId", "authorName", "mainBoard", "subBoard", "title", "content", "postType", "reputationMin", "reputationBounty", "pushCount", "booCount", "auctionItemId", "auctionItemName", "startingBid", "buyoutPrice", "currentHighestBid", "highestBidderId", "highestBidderName", "isLocked", "createdAt") ` +
          `VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        post.id, post.authorId, post.authorName ?? '', post.boardId, post.subBoardId ?? '',
        post.title, post.content, post.postType, post.reputationRequired ?? 0, 0,
        post.pushCount ?? 0, post.booCount ?? 0, post.auctionItemId ?? null,
        post.auctionItemName ?? null, post.startingBid ?? null, post.buyoutPrice ?? null,
        post.currentHighestBid ?? null, post.highestBidderId ?? null,
        post.highestBidderName ?? null, post.isLocked ? 1 : 0, post.createdAt
      )
      .run();
  }

  /** 出價／結標／直購／推噓後，把整篇貼文寫回（fileDb 做法是改記憶體物件後 save() 整檔重寫；D1 以 UPDATE 單列對應）。 */
  public async savePost(post: StoredPost): Promise<void> {
    await this.db
      .prepare(
        `UPDATE "ForumPost" SET "authorName" = ?, "mainBoard" = ?, "subBoard" = ?, "title" = ?, "content" = ?, "postType" = ?, "reputationMin" = ?, "pushCount" = ?, "booCount" = ?, "auctionItemId" = ?, "auctionItemName" = ?, "startingBid" = ?, "buyoutPrice" = ?, "currentHighestBid" = ?, "highestBidderId" = ?, "highestBidderName" = ?, "isLocked" = ? WHERE "id" = ?`
      )
      .bind(
        post.authorName ?? '', post.boardId, post.subBoardId ?? '', post.title, post.content,
        post.postType, post.reputationRequired ?? 0, post.pushCount ?? 0, post.booCount ?? 0,
        post.auctionItemId ?? null, post.auctionItemName ?? null, post.startingBid ?? null,
        post.buyoutPrice ?? null, post.currentHighestBid ?? null, post.highestBidderId ?? null,
        post.highestBidderName ?? null, post.isLocked ? 1 : 0, post.id
      )
      .run();
  }

  public async getReplies(postId: string): Promise<StoredReply[]> {
    const res = await this.db
      .prepare('SELECT * FROM "ForumReply" WHERE "postId" = ? ORDER BY "createdAt" ASC, "id" ASC')
      .bind(postId)
      .all<ForumReplyRow>();
    return (res.results ?? []).map((row) => toStoredReply(row));
  }

  public async addReply(reply: StoredReply): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO "ForumReply" ("id", "postId", "authorId", "authorName", "content", "bidAmount", "escrowLocked", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        reply.id, reply.postId, reply.authorId, reply.authorName ?? '', reply.content,
        reply.bidAmount ?? null, reply.escrowLocked ? 1 : 0, reply.createdAt
      )
      .run();
  }

  private async ensureForumSeeded(): Promise<void> {
    // [STEP5] 冪等條件是「所有必要種子貼文（含存量 DB 補齊 SHARED_FORUM_SEED_POSTS）是否都已存在」，
    // 不是只檢查單一 post_guide_1，確保舊版存量 DB 升級後也能自動補齊新增的種子貼文。
    const requiredIds = ['post_guide_1', ...SHARED_FORUM_SEED_POSTS.map((p) => p.id)];
    const placeholders = requiredIds.map(() => '?').join(', ');
    const countRow = await this.db
      .prepare(`SELECT COUNT(*) AS "cnt" FROM "ForumPost" WHERE "id" IN (${placeholders})`)
      .bind(...requiredIds)
      .first<{ cnt: number }>();
    if ((countRow?.cnt ?? 0) >= requiredIds.length) {
      // 若存量 DB 曾將 post_puzzle_2_2 寫入 announcements 或 world_lore，遷移至 main_story
      await this.db
        .prepare(`UPDATE "ForumPost" SET "mainBoard" = 'main_story' WHERE "id" = 'post_puzzle_2_2' AND "mainBoard" IN ('announcements', 'world_lore')`)
        .run();
      return;
    }
    for (const post of FORUM_SEED_POSTS) {
      await this.db
        .prepare(
          `INSERT OR IGNORE INTO "ForumPost" ("id", "authorId", "authorName", "mainBoard", "subBoard", "title", "content", "postType", "reputationMin", "reputationBounty", "pushCount", "booCount", "auctionItemId", "auctionItemName", "startingBid", "buyoutPrice", "currentHighestBid", "highestBidderId", "highestBidderName", "isLocked", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          post.id, post.authorId, post.authorName, post.boardId, post.subBoardId ?? '',
          post.title, post.content, post.postType, post.reputationRequired ?? 0, 0,
          post.pushCount ?? 0, post.booCount ?? 0, post.auctionItemId ?? null,
          post.auctionItemName ?? null, post.startingBid ?? null, post.buyoutPrice ?? null,
          post.currentHighestBid ?? null, post.highestBidderId ?? null,
          post.highestBidderName ?? null, post.isLocked ? 1 : 0, post.createdAt
        )
        .run();
    }
    for (const reply of FORUM_SEED_REPLIES) {
      await this.db
        .prepare(
          `INSERT OR IGNORE INTO "ForumReply" ("id", "postId", "authorId", "authorName", "content", "bidAmount", "escrowLocked", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .bind(
          reply.id, reply.postId, reply.authorId, reply.authorName ?? '', reply.content,
          reply.bidAmount ?? null, reply.escrowLocked ? 1 : 0, reply.createdAt
        )
        .run();
    }
  }

  // --- Mail Operations (第 5 步實作；StoredMail 表見 0003) ---

  /** fileDb.getMailsForCharacter：sendMail 時 unshift，新信在前；故 createdAt DESC。 */
  public async getMailsForCharacter(characterId: string): Promise<StoredMail[]> {
    const res = await this.db
      .prepare('SELECT * FROM "StoredMail" WHERE "characterId" = ? ORDER BY "createdAt" DESC, "id" DESC')
      .bind(characterId)
      .all<StoredMailRow>();
    return (res.results ?? []).map((row) => toStoredMail(row));
  }

  public async sendMail(mail: StoredMail): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO "StoredMail" ("id", "characterId", "title", "content", "rewardSilver", "rewardItemId", "rewardItemQty", "isRead", "isClaimed", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        mail.id, mail.characterId, mail.title, mail.content, mail.rewardSilver ?? 0,
        mail.rewardItemId ?? null, mail.rewardItemQty ?? null,
        mail.isRead ? 1 : 0, mail.isClaimed ? 1 : 0, mail.createdAt
      )
      .run();
  }

  /** 信件領取後標記已讀／已領（gameData claimMailReward 的 fileDb 分支）。 */
  public async updateMail(mail: StoredMail): Promise<void> {
    await this.db
      .prepare('UPDATE "StoredMail" SET "isRead" = ?, "isClaimed" = ? WHERE "id" = ? AND "characterId" = ?')
      .bind(mail.isRead ? 1 : 0, mail.isClaimed ? 1 : 0, mail.id, mail.characterId)
      .run();
  }

  // --- Chat Operations (第 5 步實作；ChatMessage 表見 0001 + 0003 senderName) ---
  //
  // Fastify 版 chatMessages 是行程內陣列 + WS 廣播（ws/hub.ts）。
  // Worker 版把訊息寫進 D1 ChatMessage（跨 isolate 可讀）；即時廣播
  // 是第 6 步 ChatHub DO 的範圍，本步不假裝廣播。

  public async getChatMessages(): Promise<ChatMessageRecord[]> {
    await this.ensureChatSeeded();
    const res = await this.db
      .prepare('SELECT * FROM "ChatMessage" ORDER BY "sentAt" ASC, "id" ASC')
      .all<ChatMessageRow>();
    return (res.results ?? []).map((row) => toChatMessageRecord(row));
  }

  public async addChatMessage(message: ChatMessageRecord): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO "ChatMessage" ("id", "channel", "senderId", "senderName", "text", "sentAt") VALUES (?, ?, ?, ?, ?, ?)`
      )
      .bind(message.id, message.channelId, message.senderId, message.senderName, message.content, message.timestamp)
      .run();
  }

  private async ensureChatSeeded(): Promise<void> {
    // [STEP5] 同論壇種子：按種子訊息 id 冪等檢查，不以表空為條件。
    const row = await this.db.prepare(`SELECT 1 AS "one" FROM "ChatMessage" WHERE "id" = 'msg_init_1'`).first<{ one: number }>();
    if (row) return;
    await this.db
      .prepare(
        `INSERT OR IGNORE INTO "ChatMessage" ("id", "channel", "senderId", "senderName", "text", "sentAt") VALUES (?, ?, ?, ?, ?, ?)`
      )
      .bind(
        'msg_init_1', 'all', 'system', '系統',
        '[系統] 歡迎來到TAGAZE。酒館內嚴禁私鬥，請冒險者們抓緊酒杯、裹好毛毯！',
        new Date().toISOString()
      )
      .run();
  }

  // --- Party Operations (第 5 步實作；Party 表見第 3 步 schema) ---

  public async createParty(
    party: Party,
    opts?: {
      captainDominantBias?: string;
      governanceMode?: string;
      // [STEP6 設計決定 9] 成立時設定的上限與招募方式；未給時沿用 rule。
      maxMembers?: number;
      recruitmentMode?: string;
    }
  ): Promise<void> {
    // 規則與專欄同步寫入：opts 給定時以 opts 為準，避免 rule.maxMembers／
    // rule.type 與 Party.maxMembers／recruitmentMode 專欄漂移。
    if (opts?.maxMembers !== undefined) party.rule.maxMembers = opts.maxMembers;
    if (opts?.recruitmentMode !== undefined) party.rule.type = opts.recruitmentMode as Party['rule']['type'];
    await this.db
      .prepare(
        `INSERT INTO "Party" ("id", "leaderId", "destination", "commissionId", "status", "captainDominantBias", "governanceMode", "maxMembers", "recruitmentMode", "isReady", "divisionVersion", "ruleJson", "membersJson", "pendingApplicantsJson", "createdAt", "updatedAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        party.id, party.leaderId, party.destination, party.commissionId ?? null, party.status,
        opts?.captainDominantBias === 'AGGRESSIVE' ? 'AGGRESSIVE' : 'CAUTIOUS',
        opts?.governanceMode === 'captain_dictate' ? 'captain_dictate' : 'party_vote',
        opts?.maxMembers ?? party.rule.maxMembers ?? 8,
        opts?.recruitmentMode ?? party.rule.type ?? 'open',
        0, 1,
        JSON.stringify({ ...party.rule, pendingInvites: party.pendingInvites ?? [] }), JSON.stringify(party.members),
        JSON.stringify(party.pendingApplicants ?? []), party.createdAt, new Date().toISOString()
      )
      .run();
  }

  /**
   * [STEP6 設計決定 9] 讀取隊伍成立設定（Party.maxMembers／recruitmentMode／
   * isReady／divisionVersion 欄位）。非法值或缺失一律沿用既有預設
   * （上限 8、招募 open、未 ready、分工版本 1）。
   */
  public async getPartySettings(partyId: string): Promise<{
    maxMembers: number;
    recruitmentMode: string;
    isReady: boolean;
    divisionVersion: number;
    lastMemberWaitStartedAt: string | null;
  }> {
    const row = await this.db
      .prepare('SELECT "maxMembers", "recruitmentMode", "isReady", "divisionVersion", "lastMemberWaitStartedAt" FROM "Party" WHERE "id" = ?')
      .bind(partyId)
      .first<{ maxMembers: number; recruitmentMode: string; isReady: number; divisionVersion: number; lastMemberWaitStartedAt: string | null }>();
    const maxMembers = typeof row?.maxMembers === 'number' && row.maxMembers >= 1 ? row.maxMembers : 8;
    return {
      maxMembers,
      recruitmentMode: typeof row?.recruitmentMode === 'string' && row.recruitmentMode ? row.recruitmentMode : 'open',
      isReady: row?.isReady === 1,
      divisionVersion: typeof row?.divisionVersion === 'number' && row.divisionVersion >= 1 ? row.divisionVersion : 1,
      lastMemberWaitStartedAt: row?.lastMemberWaitStartedAt ?? null
    };
  }

  /**
   * [STEP6 設計決定 8/10] 出發準備狀態的寫入時同步（setMemberReady 與
   * closeRecruitment 共用）：人數達 maxMembers 且全員皆為當前分工版本
   * 的 ready 時 isReady＝true；滿員且只剩一人未 ready 時起算 15 分鐘
   * 等待期（未起算才寫入，起算時間不重置）；其餘情況 isReady＝false、
   * 等待期清除。回傳同步後的狀態。
   */
  private async syncDepartureReadiness(party: Party): Promise<{
    isReady: boolean;
    lastMemberWaitStartedAt: string | null;
  }> {
    const settings = await this.getPartySettings(party.id);
    const dv = settings.divisionVersion;
    const readyCount = party.members.filter(
      (m) =>
        (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).ready === true &&
        (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).readyDivisionVersion === dv
    ).length;
    const full = party.members.length >= settings.maxMembers;
    const isReady = full && party.members.length > 0 && readyCount === party.members.length;
    let waitStartedAt = settings.lastMemberWaitStartedAt;
    if (isReady) {
      waitStartedAt = null;
    } else if (full && party.members.length > 1 && readyCount === party.members.length - 1) {
      // 只剩一人未 ready：起算等待期；已起算時保留原起算時間。
      if (!waitStartedAt) waitStartedAt = new Date().toISOString();
    } else {
      waitStartedAt = null;
    }
    if (isReady !== settings.isReady || waitStartedAt !== settings.lastMemberWaitStartedAt) {
      await this.db
        .prepare('UPDATE "Party" SET "isReady" = ?, "lastMemberWaitStartedAt" = ?, "updatedAt" = ? WHERE "id" = ?')
        .bind(isReady ? 1 : 0, waitStartedAt, new Date().toISOString(), party.id)
        .run();
    }
    return { isReady, lastMemberWaitStartedAt: waitStartedAt };
  }

  /**
   * [STEP6 設計決定 8/9/10] 成員按準備完成。ready 記錄在 membersJson
   * 該成員物件上（`ready: true`＋`readyDivisionVersion: 當下分工版本`；
   * PartyMember 型別有 index signature，故不需動 domain 型別）。
   * 防線（設計決定 10 第 2 點）：呼叫端必須帶當下分工版本號——要帶對
   * 版本號，就必須先讀過當前分工；版本不符回錯誤，不寫入。
   * 寫入時算一次：滿員且全員皆為當前分工版本的 ready 時，
   * 把 Party.isReady 寫成 true（供第 7 步 Cron 查詢出發名單）；
   * 滿員且只剩一人未 ready 時起算 15 分鐘等待期（見 syncDepartureReadiness）。
   * 分工一改（divisionVersion＋1），舊 ready 即失效——因為 ready 的
   * 判定要求 readyDivisionVersion 等於當前 divisionVersion。
   * 寫入前先結算已超時的等待期（若最後一人已超時被移出，本次呼叫
   * 會因非成員而報錯）。
   */
  public async setMemberReady(
    partyId: string,
    characterId: string,
    divisionVersion: number
  ): Promise<{
    party: Party;
    changed: boolean;
    isReady: boolean;
    divisionVersion: number;
    lastMemberWaitStartedAt: string | null;
  }> {
    await this.checkLastMemberWaitTimeout(partyId);
    const party = await this.getPartyById(partyId);
    if (!party) {
      throw new Error('Party not found');
    }
    const settings = await this.getPartySettings(partyId);
    const member = party.members.find((m) => m.characterId === characterId);
    if (!member) {
      throw new Error('Character is not a member of this party');
    }
    if (divisionVersion !== settings.divisionVersion) {
      throw new Error(
        `Division version mismatch (current: ${settings.divisionVersion}, got: ${divisionVersion})`
      );
    }
    const alreadyReady =
      ((member as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).ready === true ||
        member.isReady === true) &&
      (member as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).readyDivisionVersion === divisionVersion;
    if (!alreadyReady) {
      member.isReady = true;
      (member as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).ready = true;
      (member as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).readyDivisionVersion = divisionVersion;
      await this.saveParty(party);
    }
    const sync = await this.syncDepartureReadiness(party);
    return {
      party,
      changed: !alreadyReady,
      isReady: sync.isReady,
      divisionVersion: settings.divisionVersion,
      lastMemberWaitStartedAt: sync.lastMemberWaitStartedAt
    };
  }

  /**
   * [STEP6 設計決定 10] 隊長提前關閉招募：把人數上限下調到現有人數，
   * 即視為滿員（K 10:52 確認）。上限不得低於委託下限（結構下限 2）
   * 與現有人數。關閉後以 syncDepartureReadiness 重新計算 isReady／等待期。
   * 規則欄位 rule.maxMembers 與專欄同步寫入，避免雙來源漂移。
   */
  public async closeRecruitment(
    partyId: string,
    leaderId: string,
    minMembers = 2
  ): Promise<{ party: Party; isReady: boolean; maxMembers: number }> {
    await this.checkLastMemberWaitTimeout(partyId);
    const party = await this.getPartyById(partyId);
    if (!party) {
      throw new Error('Party not found');
    }
    if (party.leaderId !== leaderId) {
      throw new Error('Only party leader can close recruitment');
    }
    if (party.status !== 'recruiting') {
      throw new Error(`Party is not recruiting (status: ${party.status})`);
    }
    if (party.members.length < minMembers) {
      throw new Error(`Party must have at least ${minMembers} members to close recruitment`);
    }
    party.rule.maxMembers = party.members.length;
    await this.saveParty(party);
    await this.db
      .prepare('UPDATE "Party" SET "maxMembers" = ?, "updatedAt" = ? WHERE "id" = ?')
      .bind(party.members.length, new Date().toISOString(), partyId)
      .run();
    const sync = await this.syncDepartureReadiness(party);
    return { party, isReady: sync.isReady, maxMembers: party.members.length };
  }

  /**
   * [STEP6 設計決定 10] 結算最後一人等待期：等待期起算後滿 15 分鐘，
   * 且仍只剩一人未 ready 時，把該成員移出隊伍（只在「只剩一人」時觸發）。
   * 移出後人數低於上限，分工可能重排：全部 ready 失效、isReady 寫回
   * false、等待期清除。隊長須下調上限或補人才能再滿員。
   * 若等待期未滿、或狀態已變（不再只剩一人），不移出；狀態已變時
   * 順手清除等待期。now 可注入（測試用）；預設為現在。
   */
  public async checkLastMemberWaitTimeout(
    partyId: string,
    now: Date = new Date()
  ): Promise<{ timedOut: boolean; removedCharacterId?: string }> {
    const party = await this.getPartyById(partyId);
    if (!party || party.status !== 'recruiting') {
      return { timedOut: false };
    }
    const settings = await this.getPartySettings(partyId);
    if (!settings.lastMemberWaitStartedAt) {
      return { timedOut: false };
    }
    const elapsedMs = now.getTime() - new Date(settings.lastMemberWaitStartedAt).getTime();
    if (elapsedMs < 15 * 60 * 1000) {
      return { timedOut: false };
    }
    const dv = settings.divisionVersion;
    const notReady = party.members.filter(
      (m) =>
        !(
          (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).ready === true &&
          (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).readyDivisionVersion === dv
        )
    );
    if (notReady.length !== 1 || party.members.length < 2) {
      await this.db
        .prepare('UPDATE "Party" SET "lastMemberWaitStartedAt" = NULL, "updatedAt" = ? WHERE "id" = ?')
        .bind(new Date().toISOString(), partyId)
        .run();
      return { timedOut: false };
    }
    const removed = notReady[0];
    party.members = party.members.filter((m) => m.characterId !== removed.characterId);
    for (const m of party.members) {
      delete (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).ready;
      delete (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).readyDivisionVersion;
    }
    await this.saveParty(party);
    await this.db
      .prepare('UPDATE "Party" SET "isReady" = 0, "lastMemberWaitStartedAt" = NULL, "updatedAt" = ? WHERE "id" = ?')
      .bind(new Date().toISOString(), partyId)
      .run();
    return { timedOut: true, removedCharacterId: removed.characterId };
  }

  /**
   * [STEP6 設計決定 10 第 5 點] 隊長主動移除隊員（止血用）：分工無法協調
   * 時的最後手段，不是常規操作。呼叫端（Worker）須先確認：僅隊長可
   * 移除、隊伍招募中、且尚未 isReady（已協調完成即將出發的隊伍不得
   * 任意移除）。此處只做成員資格檢查：隊長本人不可被移除。
   * 移除後分工有缺口：全部 ready 失效、isReady 寫回 false、等待期清除。
   */
  public async removeMember(
    partyId: string,
    characterId: string
  ): Promise<{ party: Party; removedCharacterId: string }> {
    const party = await this.getPartyById(partyId);
    if (!party) {
      throw new Error('Party not found');
    }
    if (party.leaderId === characterId) {
      throw new Error('Cannot remove the party leader');
    }
    const member = party.members.find((m) => m.characterId === characterId);
    if (!member) {
      throw new Error('Character is not a member of this party');
    }
    party.members = party.members.filter((m) => m.characterId !== characterId);
    for (const m of party.members) {
      delete (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).ready;
      delete (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).readyDivisionVersion;
    }
    await this.saveParty(party);
    await this.db
      .prepare('UPDATE "Party" SET "isReady" = 0, "lastMemberWaitStartedAt" = NULL, "updatedAt" = ? WHERE "id" = ?')
      .bind(new Date().toISOString(), partyId)
      .run();
    return { party, removedCharacterId: characterId };
  }

  /** [STEP6 設計決定 10] 列出有等待期進行中的招募隊伍——第 7 步 Cron 用。 */
  public async listPartiesWithActiveWait(): Promise<Party[]> {
    const res = await this.db
      .prepare(
        `SELECT * FROM "Party" WHERE "status" = 'recruiting' AND "lastMemberWaitStartedAt" IS NOT NULL ORDER BY "createdAt" ASC`
      )
      .all<PartyRow>();
    return (res.results ?? []).map((row) => toParty(row));
  }

  // --- Waiting Room (第 6 步；K 2026-12-11 10:52 定案) ---
  //
  // 待機室形式：結構化分工提案＋隊內訊息記錄（皆存 D1）。提案即套用
  // 為當前分工（寫入 membersJson 的 role、divisionVersion＋1、全部
  // ready 失效）；成員以按準備完成表示接受當前分工版本，或再提案反制。

  /** 寫入一則隊內訊息（發言者須為該隊成員，由呼叫端驗證）。
   * opts.kind：chat（一般討論）或 build_proposal（隊長提議調整構築）；
   * build_proposal 的結構化內容以 payloadJson 攜帶（{targetCharacterId}）。 */
  public async createPartyMessage(
    partyId: string,
    characterId: string,
    authorName: string,
    content: string,
    opts?: { kind?: string; payload?: Record<string, unknown> }
  ): Promise<PartyMessageRow> {
    const row: PartyMessageRow = {
      id: `pmsg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      partyId,
      characterId,
      authorName,
      content,
      kind: opts?.kind === 'build_proposal' ? 'build_proposal' : 'chat',
      payloadJson: opts?.payload ? JSON.stringify(opts.payload) : undefined,
      createdAt: new Date().toISOString()
    };
    await this.db
      .prepare(
        `INSERT INTO "PartyMessage" ("id", "partyId", "characterId", "authorName", "content", "kind", "payloadJson", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(row.id, row.partyId, row.characterId, row.authorName, row.content, row.kind, row.payloadJson ?? null, row.createdAt)
      .run();
    return row;
  }

  /** 列出隊內訊息（舊到新；呼叫端須驗證讀者為該隊成員）。
   * 次要排序用 rowid：同毫秒寫入時 createdAt 相同，id 含隨機後綴
   * 無法保證插入順序，rowid 才反映寫入先後。 */
  public async listPartyMessages(partyId: string): Promise<PartyMessageRow[]> {
    const res = await this.db
      .prepare(
        `SELECT * FROM "PartyMessage" WHERE "partyId" = ? ORDER BY "createdAt" ASC, "rowid" ASC`
      )
      .bind(partyId)
      .all<PartyMessageRow>();
    return res.results ?? [];
  }

  /**
   * 建立並套用結構化分工提案：提案記錄寫入 DivisionProposal 表；
   * 同時把分工寫入 membersJson 的 role、divisionVersion＋1、
   * 全部 ready 失效、isReady 寫回 false、等待期清除。
   * 覆蓋驗證（須覆蓋全部現有成員各一次）在此做最後一道檢查；
   * 角色合法性由呼叫端驗證。兩個寫入循序執行（D1 無互動式交易）。
   * fitSummary（可選）：提案當下系統算出的適配摘要（party scope），
   * 由呼叫端（Worker）算好傳入，存為快照。
   */
  public async applyDivisionProposal(
    partyId: string,
    proposerCharacterId: string,
    proposerName: string,
    assignments: Array<{ characterId: string; role: string }>,
    fitSummary?: Record<string, unknown>
  ): Promise<{ proposal: DivisionProposalRow; party: Party; divisionVersion: number }> {
    const party = await this.getPartyById(partyId);
    if (!party) {
      throw new Error('Party not found');
    }
    const proposer = party.members.find((m) => m.characterId === proposerCharacterId);
    if (!proposer) {
      throw new Error('Character is not a member of this party');
    }
    const memberIds = new Set(party.members.map((m) => m.characterId));
    const seen = new Set<string>();
    for (const a of assignments) {
      if (!memberIds.has(a.characterId) || seen.has(a.characterId)) {
        throw new Error('Division must cover every member exactly once');
      }
      seen.add(a.characterId);
    }
    if (assignments.length !== party.members.length) {
      throw new Error('Division must cover every member exactly once');
    }
    const settings = await this.getPartySettings(partyId);
    const version = settings.divisionVersion + 1;
    const proposal: DivisionProposalRow = {
      id: `dprop_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      partyId,
      proposerCharacterId,
      proposerName,
      divisionJson: JSON.stringify(assignments),
      version,
      fitSummaryJson: fitSummary ? JSON.stringify(fitSummary) : undefined,
      createdAt: new Date().toISOString()
    };
    await this.db
      .prepare(
        `INSERT INTO "DivisionProposal" ("id", "partyId", "proposerCharacterId", "proposerName", "divisionJson", "version", "fitSummaryJson", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        proposal.id, proposal.partyId, proposal.proposerCharacterId,
        proposal.proposerName, proposal.divisionJson, proposal.version,
        proposal.fitSummaryJson ?? null, proposal.createdAt
      )
      .run();
    const roleById = new Map(assignments.map((a) => [a.characterId, a.role]));
    for (const m of party.members) {
      m.role = roleById.get(m.characterId) as Party['members'][number]['role'];
      delete (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).ready;
      delete (m as Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number }).readyDivisionVersion;
    }
    await this.saveParty(party);
    await this.db
      .prepare(
        'UPDATE "Party" SET "divisionVersion" = ?, "isReady" = 0, "lastMemberWaitStartedAt" = NULL, "updatedAt" = ? WHERE "id" = ?'
      )
      .bind(version, new Date().toISOString(), partyId)
      .run();
    return { proposal, party, divisionVersion: version };
  }

  /** 列出分工提案（新到舊；呼叫端須驗證讀者為該隊成員）。 */
  public async listDivisionProposals(partyId: string): Promise<DivisionProposalRow[]> {
    const res = await this.db
      .prepare(
        `SELECT * FROM "DivisionProposal" WHERE "partyId" = ? ORDER BY "version" DESC, "createdAt" DESC`
      )
      .bind(partyId)
      .all<DivisionProposalRow>();
    return res.results ?? [];
  }

  /**
   * [STEP6 設計決定 8] 列出已 ready 且仍在招募的隊伍——第 7 步 Cron
   * 每 15 分鐘只查這份名單派 DO 出發，不做每隊輪詢。
   */
  public async listReadyParties(): Promise<Party[]> {
    const res = await this.db
      .prepare(`SELECT * FROM "Party" WHERE "status" = 'recruiting' AND "isReady" = 1 ORDER BY "createdAt" ASC`)
      .all<PartyRow>();
    return (res.results ?? []).map((row) => toParty(row));
  }

  /**
   * [STEP6 設計決定 8] 找出某角色已按準備完成的招募中隊伍（出戰鎖定
   * 的另一種：ready＝快照、分工已鎖定，裝備／技能／崗位同樣不可改）。
   */
  public async findReadyPartyForCharacter(characterId: string): Promise<{ partyId: string } | undefined> {
    const parties = await this.listRecruitingParties();
    for (const party of parties) {
      const settings = await this.getPartySettings(party.id);
      const member = party.members.find((m) => m.characterId === characterId) as
        | (Party['members'][number] & { ready?: boolean; readyDivisionVersion?: number })
        | undefined;
      // 整隊 isReady 時全員皆 ready；未滿員時只鎖已按準備完成的個人。
      if (
        member?.ready === true &&
        member.readyDivisionVersion === settings.divisionVersion
      ) {
        return { partyId: party.id };
      }
    }
    return undefined;
  }

  /**
   * [STEP6] 讀取隊伍的平票決勝依據（Party.captainDominantBias 欄位，
   * POST /api/parties 可指定，未指定預設 CAUTIOUS）。非法值一律視為 CAUTIOUS。
   */
  public async getPartyBias(partyId: string): Promise<'AGGRESSIVE' | 'CAUTIOUS'> {
    const row = await this.db
      .prepare('SELECT "captainDominantBias" FROM "Party" WHERE "id" = ?')
      .bind(partyId)
      .first<{ captainDominantBias: string }>();
    return row?.captainDominantBias === 'AGGRESSIVE' ? 'AGGRESSIVE' : 'CAUTIOUS';
  }

  /**
   * [STEP6] 讀取隊長出發前設定的隨機事件處置方式（Party.governanceMode，
   * 0005 新增欄位）。非法值或缺失一律視為 party_vote（沿用既有行為）。
   */
  public async getPartyGovernanceMode(partyId: string): Promise<'captain_dictate' | 'party_vote'> {
    const row = await this.db
      .prepare('SELECT "governanceMode" FROM "Party" WHERE "id" = ?')
      .bind(partyId)
      .first<{ governanceMode: string }>();
    return row?.governanceMode === 'captain_dictate' ? 'captain_dictate' : 'party_vote';
  }

  /**
   * [STEP6] 找出某角色正在出戰的進行中委託（actionPermissionGate 用）。
   * 進行中委託數量極少，直接列出後以 Party.membersJson 判斷歸屬。
   */
  public async findActiveMissionForCharacter(
    characterId: string
  ): Promise<{ missionId: string; partyId: string } | undefined> {
    const res = await this.db
      .prepare(`SELECT "id", "partyId" FROM "MissionSession" WHERE "status" = 'in_progress' ORDER BY "createdAt" ASC`)
      .all<{ id: string; partyId: string }>();
    for (const session of res.results ?? []) {
      const party = await this.getPartyById(session.partyId);
      if (party?.members.some((m) => m.characterId === characterId)) {
        return { missionId: session.id, partyId: session.partyId };
      }
    }
    return undefined;
  }

  public async getPartyById(partyId: string): Promise<Party | undefined> {
    const row = await this.db
      .prepare('SELECT * FROM "Party" WHERE "id" = ?')
      .bind(partyId)
      .first<PartyRow>();
    if (!row) return undefined;
    return toParty(row);
  }

  /** Fastify GET /api/parties：只列 recruiting；invite_only 須由呼叫端再按 characterId 篩選。 */
  public async listRecruitingParties(): Promise<Party[]> {
    const res = await this.db
      .prepare(`SELECT * FROM "Party" WHERE "status" = 'recruiting' ORDER BY "createdAt" ASC`)
      .all<PartyRow>();
    return (res.results ?? []).map((row) => toParty(row));
  }

  public async saveParty(party: Party): Promise<void> {
    await this.db
      .prepare(
        `UPDATE "Party" SET "leaderId" = ?, "destination" = ?, "commissionId" = ?, "status" = ?, "ruleJson" = ?, "membersJson" = ?, "pendingApplicantsJson" = ?, "updatedAt" = ? WHERE "id" = ?`
      )
      .bind(
        party.leaderId, party.destination, party.commissionId ?? null, party.status, JSON.stringify({ ...party.rule, pendingInvites: party.pendingInvites ?? [] }),
        JSON.stringify(party.members), JSON.stringify(party.pendingApplicants ?? []),
        new Date().toISOString(), party.id
      )
      .run();
  }

  public async resetPartyReadiness(partyId: string): Promise<void> {
    await this.db
      .prepare(`UPDATE "Party" SET "isReady" = 0, "lastMemberWaitStartedAt" = NULL, "updatedAt" = ? WHERE "id" = ?`)
      .bind(new Date().toISOString(), partyId)
      .run();
  }

  public async resetPartyAfterMission(partyId: string): Promise<void> {
    const party = await this.getPartyById(partyId);
    if (!party) return;
    const members = party.members.map(({ ready: _r, readyDivisionVersion: _v, ...rest }) => rest);
    await this.db
      .prepare(
        `UPDATE "Party" SET "status" = 'recruiting', "commissionId" = NULL, "isReady" = 0, "lastMemberWaitStartedAt" = NULL, "membersJson" = ?, "updatedAt" = ? WHERE "id" = ?`
      )
      .bind(JSON.stringify(members), new Date().toISOString(), partyId)
      .run();
  }

  // --- MissionSession Operations (第 5 步實作；MissionSession 表見第 3 步 schema) ---
  //
  // pool 是 PhaseTokenPool 類別實例，進 D1 前序列化為 poolTokensJson
  //（getAllTokens() 全量清單；載入以 new PhaseTokenPool(tokens) 重建，
  // counts 由 getCounts() 重算——見 schema.prisma MissionSession 註解）。
  // POST /api/missions/:id/tick 由第 6 步接至 GameRoom DO（advanceTick
  // 讀 D1 狀態、執行 tick、寫回 D1、廣播）；本步只提供 store 層方法。

  public async createMissionSession(session: MissionSessionRow): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO "MissionSession" ("id", "partyId", "destination", "commissionId", "currentTick", "maxTicks", "status", "poolTokensJson", "logsJson", "settlementMarkersJson", "memberSnapshotsJson", "restUntil", "createdAt", "lastTickAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        session.id, session.partyId, session.destination, session.commissionId ?? null, session.currentTick, session.maxTicks,
        session.status, session.poolTokensJson, session.logsJson,
        session.settlementMarkersJson ?? null, session.memberSnapshotsJson ?? null, session.restUntil ?? null,
        session.createdAt, session.lastTickAt
      )
      .run();
  }

  public async getMissionSessionById(missionId: string): Promise<MissionSessionRow | undefined> {
    const row = await this.db
      .prepare('SELECT * FROM "MissionSession" WHERE "id" = ?')
      .bind(missionId)
      .first<MissionSessionRowDb>();
    if (!row) return undefined;
    return toMissionSessionRow(row);
  }

  public async saveMissionSession(session: MissionSessionRow): Promise<void> {
    await this.db
      .prepare(
        `UPDATE "MissionSession" SET "partyId" = ?, "destination" = ?, "commissionId" = ?, "currentTick" = ?, "maxTicks" = ?, "status" = ?, "poolTokensJson" = ?, "logsJson" = ?, "settlementMarkersJson" = ?, "memberSnapshotsJson" = ?, "restUntil" = ?, "lastTickAt" = ? WHERE "id" = ?`
      )
      .bind(
        session.partyId, session.destination, session.commissionId ?? null, session.currentTick, session.maxTicks,
        session.status, session.poolTokensJson, session.logsJson,
        session.settlementMarkersJson ?? null, session.memberSnapshotsJson ?? null, session.restUntil ?? null,
        session.lastTickAt, session.id
      )
      .run();
  }

  // --- VotingEvent Operations (第 6 步實作；VotingEvent 表見第 3 步 schema) ---
  //
  // Fastify 版投票狀態是行程內 activeEvents（見 routes/chat.ts），
  // Worker／DO 版改走 D1 VotingEvent 表：GameRoom（委託事件）與
  // ChatHub（全域事件）各自以 DO 單執行緒序列化同一事件的投票寫入。
  // captainDominantBias 在建表時從所屬 Party 複製而來；為空時決勝端
  // 再讀 Party 欄位（見 src/server/do/voteHandler.ts）。

  /**
   * [STEP7 Cron] 列出到期且進行中的委託：status='in_progress'、未跑滿
   * maxTicks、且上次 tick 距 now 已滿 15 分鐘（lastTickAt <= now-15min）。
   * ISO 字串可直接以字典序比較。Cron 每 15 分鐘只查這份名單派 DO
   * 推進，不做每間委託輪詢；每筆只推進一個 tick（不追趕漏掉的時間帶）。
   * 冪等：推進後 lastTickAt 寫成 tick 當下時間，同一時間帶第二次觸發
   * 再查即不到期；DO 端 cron-tick 另有重算防線（見 gameRoom.ts）。
   */
  public async listDueInProgressMissions(now: Date = new Date()): Promise<MissionSessionRow[]> {
    const dueBefore = new Date(now.getTime() - 15 * 60 * 1000).toISOString();
    const res = await this.db
      .prepare(
        `SELECT * FROM "MissionSession" WHERE "status" = 'in_progress' AND "currentTick" < "maxTicks" AND "lastTickAt" <= ? ORDER BY "lastTickAt" ASC`
      )
      .bind(dueBefore)
      .all<MissionSessionRowDb>();
    return (res.results ?? []).map((row) => toMissionSessionRow(row));
  }

  /**
   * [STEP7 Cron] 找某隊伍進行中的委託（出發冪等用）：同一隊伍同一時間
   * 只有一筆 in_progress 委託；重複出發時回傳既有 missionId，不另建。
   */
  public async getActiveMissionSessionByPartyId(partyId: string): Promise<MissionSessionRow | undefined> {
    const row = await this.db
      .prepare(
        `SELECT * FROM "MissionSession" WHERE "partyId" = ? AND "status" = 'in_progress' ORDER BY "createdAt" DESC LIMIT 1`
      )
      .bind(partyId)
      .first<MissionSessionRowDb>();
    if (!row) return undefined;
    return toMissionSessionRow(row);
  }

  public async createVotingEventRow(row: VotingEventRow): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO "VotingEvent" ("id", "missionSessionId", "title", "description", "optionsJson", "status", "captainDominantBias", "resolvedOptionId", "votedCharacterIdsJson", "createdAt", "expiresAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        row.id, row.missionSessionId ?? null, row.title, row.description,
        row.optionsJson, row.status, row.captainDominantBias ?? null,
        row.resolvedOptionId ?? null, row.votedCharacterIdsJson, row.createdAt, row.expiresAt
      )
      .run();
  }

  public async getVotingEventById(eventId: string): Promise<VotingEventRow | undefined> {
    const row = await this.db
      .prepare('SELECT * FROM "VotingEvent" WHERE "id" = ?')
      .bind(eventId)
      .first<VotingEventRowDb>();
    if (!row) return undefined;
    return toVotingEventRow(row);
  }

  public async saveVotingEvent(row: VotingEventRow): Promise<void> {
    await this.db
      .prepare(
        `UPDATE "VotingEvent" SET "missionSessionId" = ?, "title" = ?, "description" = ?, "optionsJson" = ?, "status" = ?, "captainDominantBias" = ?, "resolvedOptionId" = ?, "votedCharacterIdsJson" = ?, "expiresAt" = ? WHERE "id" = ?`
      )
      .bind(
        row.missionSessionId ?? null, row.title, row.description, row.optionsJson,
        row.status, row.captainDominantBias ?? null, row.resolvedOptionId ?? null,
        row.votedCharacterIdsJson, row.expiresAt, row.id
      )
      .run();
  }

  /** 某委託的全部投票事件（決勝紀錄），供 CommissionReport 寫入時取用。 */
  public async listVotingEventsForMission(missionSessionId: string): Promise<VotingEventRow[]> {
    const res = await this.db
      .prepare(`SELECT * FROM "VotingEvent" WHERE "missionSessionId" = ? ORDER BY "createdAt" ASC`)
      .bind(missionSessionId)
      .all<VotingEventRowDb>();
    return (res.results ?? []).map((row) => toVotingEventRow(row));
  }

  // --- CommissionReport Operations (第 6 步實作；表見 0005) ---

  public async saveCommissionReport(report: CommissionReportRow): Promise<void> {
    await this.db
      .prepare(
        `INSERT INTO "CommissionReport" ("id", "missionSessionId", "partyId", "destination", "status", "reportJson", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT("missionSessionId") DO UPDATE SET "status" = excluded."status", "reportJson" = excluded."reportJson"`
      )
      .bind(
        report.id, report.missionSessionId, report.partyId, report.destination,
        report.status, report.reportJson, report.createdAt
      )
      .run();
  }

  public async getCommissionReportByMission(missionSessionId: string): Promise<CommissionReportRow | undefined> {
    const row = await this.db
      .prepare('SELECT * FROM "CommissionReport" WHERE "missionSessionId" = ?')
      .bind(missionSessionId)
      .first<CommissionReportRow>();
    return row ?? undefined;
  }

  public async getLatestCommissionReportByParty(partyId: string): Promise<CommissionReportRow | undefined> {
    const row = await this.db
      .prepare('SELECT * FROM "CommissionReport" WHERE "partyId" = ? ORDER BY "createdAt" DESC LIMIT 1')
      .bind(partyId)
      .first<CommissionReportRow>();
    return row ?? undefined;
  }

  public async listRecentCommissionReports(limit = 30): Promise<CommissionReportRow[]> {
    const res = await this.db
      .prepare('SELECT * FROM "CommissionReport" ORDER BY "createdAt" DESC LIMIT ?')
      .bind(limit)
      .all<CommissionReportRow>();
    return res.results ?? [];
  }

  public async updateCommissionReportData(missionSessionId: string, data: CommissionReportData): Promise<void> {
    await this.db
      .prepare('UPDATE "CommissionReport" SET "reportJson" = ? WHERE "missionSessionId" = ?')
      .bind(JSON.stringify(data), missionSessionId)
      .run();
  }

  // --- Game-data per-character state (第 5 步實作；gameDataRepo 的行程內 Map 改走 D1 既有表) ---
  //
  // gameDataRepo 的靜態讀取（acts／regions／facilities／commissions／
  // items／skills）是 SEEDED_* 純資料，worker.ts 直接讀種子（不經本
  // 檔）；以下只處理「每名角色可變狀態」，對照 repository.ts：
  // - 完成章節：CharacterActProgress 表（characterId, actId 唯一）。
  // - 習得技能：CharacterSkill 表。
  // - 系統信（種子信 ML00001／ML00003 等）：UserMail 表；mailId 是
  //   MasterMail id（MLxxxxx），不在 MailMessage 表內——0004 已移除
  //   UserMail 的 FK，寫入不受影響。
  // - 背包／支線進度：無獨立表，走 Character.extraJson（inventory、
  //   sideQuests 鍵），由 worker.ts 經 saveCharacter 寫回。

  public async getCompletedActs(characterId: string): Promise<string[]> {
    const res = await this.db
      .prepare('SELECT "actId" FROM "CharacterActProgress" WHERE "characterId" = ? AND "isCompleted" = 1 ORDER BY "completedAt" ASC')
      .bind(characterId)
      .all<{ actId: string }>();
    return (res.results ?? []).map((r) => r.actId);
  }

  /** repository.markActCompleted：未完成才追加；回傳完整已完成清單。 */
  public async markActCompleted(characterId: string, actId: string): Promise<string[]> {
    await this.db
      .prepare(
        `INSERT INTO "CharacterActProgress" ("id", "characterId", "actId", "isCompleted", "completedAt") VALUES (?, ?, ?, 1, ?) ON CONFLICT("characterId", "actId") DO UPDATE SET "isCompleted" = 1, "completedAt" = excluded."completedAt"`
      )
      .bind(`cap_${characterId}_${actId}`, characterId, actId, new Date().toISOString())
      .run();
    return this.getCompletedActs(characterId);
  }

  /** GM 干預專用：移除指定已完成章節紀錄並回傳剩餘已完成清單。 */
  public async removeCompletedAct(characterId: string, actId: string): Promise<string[]> {
    await this.db
      .prepare('DELETE FROM "CharacterActProgress" WHERE "characterId" = ? AND "actId" = ?')
      .bind(characterId, actId)
      .run();
    return this.getCompletedActs(characterId);
  }

  /** GM 干預專用：清空角色全部已完成章節紀錄。 */
  public async clearAllCompletedActs(characterId: string): Promise<void> {
    await this.db
      .prepare('DELETE FROM "CharacterActProgress" WHERE "characterId" = ?')
      .bind(characterId)
      .run();
  }

  public async getLearnedSkills(characterId: string): Promise<string[]> {
    const res = await this.db
      .prepare('SELECT "skillId" FROM "CharacterSkill" WHERE "characterId" = ?')
      .bind(characterId)
      .all<{ skillId: string }>();
    return (res.results ?? []).map((r) => r.skillId);
  }

  public async addLearnedSkill(characterId: string, skillId: string): Promise<void> {
    await this.db
      .prepare(
        `INSERT OR IGNORE INTO "CharacterSkill" ("id", "characterId", "skillId", "level") VALUES (?, ?, ?, 1)`
      )
      .bind(`cs_${characterId}_${skillId}`, characterId, skillId)
      .run();
  }

  /** GM 干預專用：移除指定已習得技能紀錄並回傳剩餘清單。 */
  public async removeLearnedSkill(characterId: string, skillId: string): Promise<string[]> {
    await this.db
      .prepare('DELETE FROM "CharacterSkill" WHERE "characterId" = ? AND "skillId" = ?')
      .bind(characterId, skillId)
      .run();
    return this.getLearnedSkills(characterId);
  }

  /** 種子系統信的每角色狀態（是否已讀／已領）。 */
  public async getUserMails(characterId: string): Promise<UserMailRow[]> {
    const res = await this.db
      .prepare('SELECT * FROM "UserMail" WHERE "characterId" = ? ORDER BY rowid ASC')
      .bind(characterId)
      .all<UserMailRowDb>();
    return (res.results ?? []).map((row) => ({
      id: row.id,
      characterId: row.characterId,
      mailId: row.mailId,
      isRead: row.isRead === 1,
      isClaimed: row.isClaimed === 1,
      claimedAt: row.claimedAt ?? null
    }));
  }

  /** repository.sendMailToCharacter：同一 mailId 不重複發送；回傳既有或新建的記錄。 */
  public async sendMailToCharacter(characterId: string, mailId: string): Promise<UserMailRow | null> {
    const existing = await this.db
      .prepare('SELECT * FROM "UserMail" WHERE "characterId" = ? AND "mailId" = ?')
      .bind(characterId, mailId)
      .first<UserMailRowDb>();
    if (existing) {
      return {
        id: existing.id, characterId: existing.characterId, mailId: existing.mailId,
        isRead: existing.isRead === 1, isClaimed: existing.isClaimed === 1,
        claimedAt: existing.claimedAt ?? null
      };
    }
    const id = `umail_${mailId}_${Date.now()}`;
    await this.db
      .prepare(`INSERT INTO "UserMail" ("id", "characterId", "mailId", "isRead", "isClaimed", "claimedAt") VALUES (?, ?, ?, 0, 0, NULL)`)
      .bind(id, characterId, mailId)
      .run();
    return { id, characterId, mailId, isRead: false, isClaimed: false, claimedAt: null };
  }

  public async markUserMailRead(characterId: string, mailId: string): Promise<void> {
    const existing = await this.db
      .prepare('SELECT * FROM "UserMail" WHERE "characterId" = ? AND "mailId" = ?')
      .bind(characterId, mailId)
      .first<UserMailRowDb>();
    if (!existing) {
      await this.db
        .prepare(`INSERT INTO "UserMail" ("id", "characterId", "mailId", "isRead", "isClaimed", "claimedAt") VALUES (?, ?, ?, 1, 0, NULL)`)
        .bind(`umail_${mailId}_${Date.now()}`, characterId, mailId)
        .run();
      return;
    }
    await this.db
      .prepare('UPDATE "UserMail" SET "isRead" = 1 WHERE "characterId" = ? AND "mailId" = ?')
      .bind(characterId, mailId)
      .run();
  }

  public async markUserMailClaimed(characterId: string, mailId: string): Promise<void> {
    // [STEP5] 預設信（ML00001）首次領取時尚無 UserMail 列（GET 時現場合成），
    // 純 UPDATE 會命中 0 列、領取狀態沒存住，重複領取仍會成功；故 upsert。
    const existing = await this.db
      .prepare('SELECT * FROM "UserMail" WHERE "characterId" = ? AND "mailId" = ?')
      .bind(characterId, mailId)
      .first<UserMailRowDb>();
    const now = new Date().toISOString();
    if (!existing) {
      await this.db
        .prepare(`INSERT INTO "UserMail" ("id", "characterId", "mailId", "isRead", "isClaimed", "claimedAt") VALUES (?, ?, ?, 1, 1, ?)`)
        .bind(`umail_${mailId}_${Date.now()}`, characterId, mailId, now)
        .run();
      return;
    }
    await this.db
      .prepare('UPDATE "UserMail" SET "isClaimed" = 1, "isRead" = 1, "claimedAt" = ? WHERE "characterId" = ? AND "mailId" = ?')
      .bind(now, characterId, mailId)
      .run();
  }

  // --- MCP 身分模型與呼叫紀錄（第 8 步；表見 migrations/0006_step8.sql）---
  //
  // MusePairing：主人申請認領 env VALID_AGENT_KEYS 其中一把 key 後的
  // 配對紀錄（ownerUserId <-> muse_id <-> tokenHash）；token 明文只在申請
  // 當下回傳一次，表內只存 SHA-256 雜湊。characterId 為配對角色，
  // 轉生時更新為新角色，muse_id 不變。
  // MusePairingPolicy：配對 policy 數字（maxTokensPerOwner，預設 1）。
  // McpCallLog：維運專用完整呼叫紀錄（工具、參數、結果、時間戳），
  // 保留 90 天滾動（prune 由第 7 步 Cron 順帶執行）。

  public async getMusePairingByMuseId(museId: string): Promise<MusePairingRow | undefined> {
    const row = await this.db
      .prepare('SELECT * FROM "MusePairing" WHERE "id" = ?')
      .bind(museId)
      .first<MusePairingRowDb>();
    return row ? toMusePairingRow(row) : undefined;
  }

  public async getMusePairingsByOwner(ownerUserId: string): Promise<MusePairingRow[]> {
    const res = await this.db
      .prepare('SELECT * FROM "MusePairing" WHERE "ownerUserId" = ? ORDER BY "createdAt" ASC')
      .bind(ownerUserId)
      .all<MusePairingRowDb>();
    return (res.results ?? []).map((row) => toMusePairingRow(row));
  }

  public async getMusePairingByTokenHash(tokenHash: string): Promise<MusePairingRow | undefined> {
    const row = await this.db
      .prepare('SELECT * FROM "MusePairing" WHERE "tokenHash" = ?')
      .bind(tokenHash)
      .first<MusePairingRowDb>();
    return row ? toMusePairingRow(row) : undefined;
  }

  public async createMusePairing(row: MusePairingRow): Promise<void> {
    await this.db
      .prepare('INSERT INTO "MusePairing" ("id", "ownerUserId", "tokenHash", "characterId", "createdAt") VALUES (?, ?, ?, ?, ?)')
      .bind(row.id, row.ownerUserId, row.tokenHash, row.characterId, row.createdAt)
      .run();
  }

  public async setMusePairingCharacter(museId: string, characterId: string): Promise<void> {
    await this.db
      .prepare('UPDATE "MusePairing" SET "characterId" = ? WHERE "id" = ?')
      .bind(characterId, museId)
      .run();
  }

  /** GM 刪角專用：解除 MusePairing 與被刪角色的綁定，讓原 Muse token 可直接重建新角。 */
  public async clearMusePairingCharacter(characterId: string): Promise<void> {
    await this.db
      .prepare('UPDATE "MusePairing" SET "characterId" = NULL WHERE "characterId" = ?')
      .bind(characterId)
      .run();
  }

  /** 配對 policy 數字：每主人最多幾個 Muse token；無 policy 列時預設 1。 */
  public async getMaxMuseTokensPerOwner(): Promise<number> {
    const row = await this.db
      .prepare('SELECT "maxTokensPerOwner" FROM "MusePairingPolicy" WHERE "id" = ?')
      .bind('default')
      .first<{ maxTokensPerOwner: number }>();
    const n = row?.maxTokensPerOwner;
    return typeof n === 'number' && n >= 1 ? n : 1;
  }

  /**
   * Muse 名下的 agent User 列（id＝muse_id，email 為合成標記，不可
   * email 登入）。建角時 userId 須存在（第 4 步收緊：D1 不接受孤兒
   * 角色），故首次建角前以 INSERT OR IGNORE 備妥。
   */
  public async ensureAgentUser(museId: string): Promise<UserAccount> {
    await this.db
      .prepare('INSERT OR IGNORE INTO "User" ("id", "email", "passwordHash", "createdAt") VALUES (?, ?, ?, ?)')
      .bind(museId, `${museId}@muse.local`, '', new Date().toISOString())
      .run();
    const existing = await this.getUserById(museId);
    if (!existing) throw new Error(`Failed to ensure agent user ${museId}`);
    return existing;
  }

  public async insertMcpCallLog(entry: McpCallLogRow): Promise<void> {
    await this.db
      .prepare(
        'INSERT INTO "McpCallLog" ("id", "toolName", "callerRef", "callerRole", "argsJson", "resultJson", "isError", "createdAt") VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      )
      .bind(
        entry.id, entry.toolName, entry.callerRef, entry.callerRole,
        entry.argsJson, entry.resultJson, entry.isError ? 1 : 0, entry.createdAt
      )
      .run();
  }

  /** 90 天滾動刪除：刪掉早於 cutoff 的列，回傳刪除列數。 */
  public async deleteMcpCallLogsBefore(cutoffIso: string): Promise<number> {
    const res = await this.db
      .prepare('DELETE FROM "McpCallLog" WHERE "createdAt" < ?')
      .bind(cutoffIso)
      .run();
    return res.meta?.changes ?? 0;
  }

  /** 呼叫紀錄總列數（維運查核用）。 */
  public async countMcpCallLogs(): Promise<number> {
    const row = await this.db
      .prepare('SELECT COUNT(*) as "count" FROM "McpCallLog"')
      .first<{ count: number }>();
    return row?.count ?? 0;
  }

  /** 查詢指定 Muse 最近的 MCP 工具呼叫紀錄（主人觀戰即時動態用）。 */
  public async listRecentMcpCallsByMuseId(museId: string, limit: number = 15): Promise<McpCallLogRow[]> {
    const safeLimit = Math.min(50, Math.max(1, Math.floor(limit)));
    const res = await this.db
      .prepare('SELECT * FROM "McpCallLog" WHERE "callerRef" = ? AND "callerRole" = \'muse\' ORDER BY "createdAt" DESC LIMIT ?')
      .bind(museId, safeLimit)
      .all<{
        id: string;
        toolName: string;
        callerRef: string;
        callerRole: string;
        argsJson: string;
        resultJson: string;
        isError: number;
        createdAt: string;
      }>();
    return (res.results ?? []).map((r) => ({
      id: r.id,
      toolName: r.toolName,
      callerRef: r.callerRef,
      callerRole: r.callerRole,
      argsJson: r.argsJson,
      resultJson: r.resultJson,
      isError: Boolean(r.isError),
      createdAt: r.createdAt
    }));
  }

  /** 遙測聚合：指定狀態的委託數（game_get_world_telemetry 用）。 */
  public async countMissionsByStatus(status: string): Promise<number> {
    const row = await this.db
      .prepare('SELECT COUNT(*) as "count" FROM "MissionSession" WHERE "status" = ?')
      .bind(status)
      .first<{ count: number }>();
    return row?.count ?? 0;
  }

  /** 招募中且包含該角色的隊伍（game_look 回傳當前分工與適配摘要用）。 */
  public async findPartyForCharacter(characterId: string): Promise<Party | undefined> {
    const parties = await this.listRecruitingParties();
    return parties.find((p) => p.members.some((m) => m.characterId === characterId));
  }

  /** 招募中或委託進行中且包含該角色的隊伍。 */
  public async findActivePartyForCharacter(characterId: string): Promise<Party | undefined> {
    const res = await this.db
      .prepare('SELECT * FROM "Party" WHERE "status" IN (\'recruiting\', \'in_mission\') ORDER BY "createdAt" ASC')
      .all<PartyRow>();
    const parties = (res.results ?? []).map((row) => toParty(row));
    return parties.find((p) => p.members.some((m) => m.characterId === characterId));
  }

  // --- SSO Ticket Operations ---

  public async createSsoTicket(
    userId: string,
    characterId: string,
    ttlMs = 5 * 60 * 1000,
    now = Date.now()
  ): Promise<string> {
    const token = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    const ticket = `sso_${token}`;
    const expiresAt = new Date(now + ttlMs).toISOString();
    await this.db
      .prepare('INSERT INTO "SsoTicket" ("ticket", "userId", "characterId", "expiresAt") VALUES (?, ?, ?, ?)')
      .bind(ticket, userId, characterId, expiresAt)
      .run();
    return ticket;
  }

  public async consumeSsoTicket(ticket: string, now = Date.now()): Promise<SsoConsumeResult> {
    const row = await this.db
      .prepare('DELETE FROM "SsoTicket" WHERE "ticket" = ? RETURNING "ticket", "userId", "characterId", "expiresAt"')
      .bind(ticket)
      .first<SsoTicketRow>();
    if (!row) {
      return { valid: false, reason: 'NOT_FOUND' };
    }
    const expiresAtMs = Date.parse(row.expiresAt);
    if (!Number.isFinite(expiresAtMs) || now > expiresAtMs) {
      return { valid: false, reason: 'EXPIRED' };
    }
    return { valid: true, userId: row.userId, characterId: row.characterId };
  }

  // --- Row mapping ---

  private async toUserAccount(row: UserRow): Promise<UserAccount> {
    const charIds = await this.db
      .prepare('SELECT "id" FROM "Character" WHERE "userId" = ? ORDER BY "createdAt" ASC')
      .bind(row.id)
      .all<{ id: string }>();
    return {
      id: row.id,
      email: row.email,
      passwordHash: row.passwordHash,
      characterIds: (charIds.results ?? []).map((r) => r.id),
      createdAt: row.createdAt
    };
  }

  private toStoredCharacter(row: CharacterRow): StoredCharacter {
    let extra: Record<string, unknown> = {};
    try {
      extra = JSON.parse(row.extraJson || '{}') as Record<string, unknown>;
    } catch {
      extra = {};
    }
    // 欄位值優先於 extraJson（寫入時兩邊一致；讀取以欄位為準，避免漂移）。
    return {
      ...extra,
      id: row.id,
      userId: row.userId,
      playerName: row.playerName,
      gender: row.gender,
      race: row.race,
      background: row.background,
      isInitialized: row.isInitialized === 1,
      level: row.level,
      exp: row.exp,
      silver: row.silver,
      reputation: row.reputation,
      ancientGold: row.ancientGold,
      attributes: {
        STR: row.str,
        AGI: row.agi,
        VIT: row.vit,
        INT: row.int,
        DEX: row.dex,
        LUK: row.luk,
        SPR: row.spr
      },
      skills: (extra.skills as Record<string, number> | undefined) ?? {},
      talentCounters: (extra.talentCounters as Record<string, number> | undefined) ?? {},
      createdAt: row.createdAt,
      // [STEP6 設計決定 8] 快照可見旗標（預設 true）與轉生旗標
      // （次數預設 0、門檻預設 false）。欄位值優先於 extraJson。
      snapshotVisible: row.snapshotVisible !== 0,
      rebirthCount: row.rebirthCount ?? 0,
      rebirthQuestUnlocked: row.rebirthQuestUnlocked === 1
      // 欄位是 TEXT，型別比 StoredCharacter 的 Gender / RaceType /
      // BackgroundType 寬（執行期值由建角時的 RACE_PROFILES 檢查保證），
      // 故經 unknown 轉型；欄位值優先於 extraJson。
    } as unknown as StoredCharacter;
  }
}

interface UserRow {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

interface SsoTicketRow {
  ticket: string;
  userId: string;
  characterId: string;
  expiresAt: string;
}

interface CharacterRow {
  id: string;
  userId: string;
  playerName: string;
  gender: string;
  race: string | null;
  background: string | null;
  isInitialized: number;
  level: number;
  exp: number;
  silver: number;
  reputation: number;
  ancientGold: number;
  str: number;
  agi: number;
  vit: number;
  int: number;
  dex: number;
  luk: number;
  spr: number;
  createdAt: string;
  updatedAt: string;
  extraJson: string;
  // [STEP6 設計決定 8] 0005 新增欄位（SQLite BOOLEAN 存 0/1）。
  snapshotVisible: number;
  rebirthCount: number;
  rebirthQuestUnlocked: number;
}

type CharacterRowInsert = Omit<CharacterRow, 'isInitialized'> & { isInitialized: number };

/** StoredCharacter -> Character 列；欄位之外的全部鍵進 extraJson。 */
export function toCharacterRow(character: StoredCharacter): CharacterRowInsert {
  const {
    id,
    userId,
    playerName,
    gender,
    race,
    background,
    isInitialized,
    level,
    exp,
    silver,
    reputation,
    ancientGold,
    attributes,
    createdAt,
    updatedAt,
    // [STEP6 設計決定 8] 三旗標走專欄，不進 extraJson（避免雙來源）。
    snapshotVisible,
    rebirthCount,
    rebirthQuestUnlocked,
    ...extra
  } = character as StoredCharacter & { updatedAt?: unknown };
  const attrs = attributes ?? {};
  return {
    id,
    userId,
    // createCharacter 只設 name 不設 playerName（見 domain/character/character.ts），
    // 欄位以 playerName ?? name 為準，讀回時兩者皆有。
    playerName: playerName ?? (character as { name?: string }).name ?? '',
    gender: gender ?? 'neutral',
    race: race ?? null,
    background: background ?? null,
    isInitialized: isInitialized ? 1 : 0,
    level: level ?? 1,
    exp: exp ?? 0,
    silver: silver ?? 500,
    reputation: reputation ?? 0,
    ancientGold: ancientGold ?? 0,
    str: attrs.STR ?? 5,
    agi: attrs.AGI ?? 5,
    vit: attrs.VIT ?? 5,
    int: attrs.INT ?? 5,
    dex: attrs.DEX ?? 5,
    luk: attrs.LUK ?? 5,
    spr: attrs.SPR ?? 5,
    // 路由建角時 createdAt 是 Date.now() 數字；D1 DATETIME 欄位統一存 ISO 字串。
    // 讀回時 createdAt 為 ISO 字串（型別漂移，見回報；Character 型別本就宣告 string）。
    createdAt: toIsoString(createdAt),
    updatedAt: new Date().toISOString(),
    extraJson: JSON.stringify(extra),
    // [STEP6 設計決定 8] 缺失時沿用欄位預設（快照開啟、轉生 0 次、門檻未滿足）。
    snapshotVisible: snapshotVisible === false ? 0 : 1,
    rebirthCount: rebirthCount ?? 0,
    rebirthQuestUnlocked: rebirthQuestUnlocked ? 1 : 0
  };
}

function toIsoString(value: unknown): string {
  if (typeof value === 'number') return new Date(value).toISOString();
  if (typeof value === 'string' && value) return value;
  return new Date().toISOString();
}

// --- 第 5 步：論壇／信件／聊天／隊伍／委託的列型別與映射 ---

interface ForumPostRow {
  id: string;
  authorId: string;
  authorName: string;
  mainBoard: string;
  subBoard: string;
  title: string;
  content: string;
  postType: string;
  reputationMin: number;
  reputationBounty: number;
  pushCount: number;
  booCount: number;
  auctionItemId: string | null;
  auctionItemName: string | null;
  startingBid: number | null;
  buyoutPrice: number | null;
  currentHighestBid: number | null;
  highestBidderId: string | null;
  highestBidderName: string | null;
  isLocked: number;
  createdAt: string;
}

function toStoredPost(row: ForumPostRow): StoredPost {
  return {
    id: row.id,
    boardId: row.mainBoard,
    subBoardId: row.subBoard || undefined,
    authorId: row.authorId,
    authorName: row.authorName,
    title: row.title,
    content: row.content,
    postType: (row.postType as StoredPost['postType']) || 'general',
    pushCount: row.pushCount ?? 0,
    booCount: row.booCount ?? 0,
    reputationRequired: row.reputationMin ?? 0,
    auctionItemId: row.auctionItemId ?? undefined,
    auctionItemName: row.auctionItemName ?? undefined,
    startingBid: row.startingBid ?? undefined,
    buyoutPrice: row.buyoutPrice ?? undefined,
    currentHighestBid: row.currentHighestBid ?? undefined,
    highestBidderId: row.highestBidderId ?? undefined,
    highestBidderName: row.highestBidderName ?? undefined,
    isLocked: row.isLocked === 1,
    createdAt: row.createdAt
  };
}

interface ForumReplyRow {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  bidAmount: number | null;
  escrowLocked: number;
  createdAt: string;
}

function toStoredReply(row: ForumReplyRow): StoredReply {
  return {
    id: row.id,
    postId: row.postId,
    authorId: row.authorId,
    authorName: row.authorName,
    content: row.content,
    bidAmount: row.bidAmount ?? undefined,
    escrowLocked: row.escrowLocked === 1,
    createdAt: row.createdAt
  };
}

interface StoredMailRow {
  id: string;
  characterId: string;
  title: string;
  content: string;
  rewardSilver: number;
  rewardItemId: string | null;
  rewardItemQty: number | null;
  isRead: number;
  isClaimed: number;
  createdAt: string;
}

function toStoredMail(row: StoredMailRow): StoredMail {
  return {
    id: row.id,
    characterId: row.characterId,
    title: row.title,
    content: row.content,
    rewardSilver: row.rewardSilver ?? 0,
    rewardItemId: row.rewardItemId ?? undefined,
    rewardItemQty: row.rewardItemQty ?? undefined,
    isRead: row.isRead === 1,
    isClaimed: row.isClaimed === 1,
    createdAt: row.createdAt
  };
}

/** domain/chat/chat.ts 的 ChatMessage（channelId／content／timestamp 形狀），對應 D1 ChatMessage 列。 */
export interface ChatMessageRecord {
  id: string;
  channelId: string;
  senderId: string;
  senderName: string;
  content: string;
  timestamp: string;
}

interface ChatMessageRow {
  id: string;
  channel: string;
  senderId: string;
  senderName: string;
  text: string;
  sentAt: string;
}

function toChatMessageRecord(row: ChatMessageRow): ChatMessageRecord {
  return {
    id: row.id,
    channelId: row.channel,
    senderId: row.senderId,
    senderName: row.senderName,
    content: row.text,
    timestamp: row.sentAt
  };
}

interface PartyRow {
  id: string;
  leaderId: string;
  destination: string;
  commissionId: string | null;
  status: string;
  captainDominantBias: string;
  governanceMode: string;
  // [STEP6 設計決定 9] 0005 新增欄位；舊列由遷移預設值補齊。
  maxMembers: number;
  recruitmentMode: string;
  isReady: number;
  divisionVersion: number;
  // [STEP6 設計決定 10] 0005 新增欄位；未等待時為 null。
  lastMemberWaitStartedAt: string | null;
  ruleJson: string;
  membersJson: string;
  pendingApplicantsJson: string;
  createdAt: string;
  updatedAt: string;
}

function toParty(row: PartyRow): Party {
  const { pendingInvites, ...rule } = JSON.parse(row.ruleJson) as Party['rule'] & { pendingInvites?: Party['pendingInvites'] };
  return {
    id: row.id,
    leaderId: row.leaderId,
    destination: row.destination,
    commissionId: row.commissionId ?? undefined,
    status: row.status as Party['status'],
    rule,
    members: JSON.parse(row.membersJson) as Party['members'],
    pendingInvites: Array.isArray(pendingInvites) ? pendingInvites : [],
    pendingApplicants: JSON.parse(row.pendingApplicantsJson || '[]') as Party['pendingApplicants'],
    createdAt: row.createdAt
  };
}

/** 隊內訊息的 D1 列形狀（K 2026-12-11 10:52 定案；0005 新增表）。 */
export interface PartyMessageRow {
  id: string;
  partyId: string;
  characterId: string;
  authorName: string;
  content: string;
  /** chat（一般討論）或 build_proposal（隊長提議調整構築）。 */
  kind: string;
  /** 結構化內容 JSON；build_proposal 為 {targetCharacterId}。 */
  payloadJson?: string;
  createdAt: string;
}

/** 結構化分工提案的 D1 列形狀（K 2026-12-11 10:52 定案；0005 新增表）。 */
export interface DivisionProposalRow {
  id: string;
  partyId: string;
  proposerCharacterId: string;
  proposerName: string;
  /** DivisionAssignment[] JSON（{characterId, role}）。 */
  divisionJson: string;
  version: number;
  /** 提案當下的適配摘要快照（FitSummary JSON，party scope）。 */
  fitSummaryJson?: string;
  createdAt: string;
}

import type { Attributes } from '../../domain/character/types';

export interface MemberDepartureSnapshot {
  characterId: string;
  name: string;
  level: number;
  attributes: Attributes;
  equippedItems: string[];
  equippedSkills: string[];
  pouchItems: Array<{ itemId: string; quantity: number }>;
  activeTalentIds: string[];
  isNpc?: boolean;
}

/** MissionSession 的 D1 列形狀（pool 已序列化為 poolTokensJson JSON 文字）。 */
export interface MissionSessionRow {
  id: string;
  partyId: string;
  destination: string;
  /** 出發時指定的委託 id（migration 0007；舊列或未帶 id 出發時為空）。 */
  commissionId?: string;
  currentTick: number;
  maxTicks: number;
  status: string;
  poolTokensJson: string;
  logsJson: string;
  settlementMarkersJson?: string;
  memberSnapshotsJson?: string;
  restUntil?: string;
  createdAt: string;
  lastTickAt: string;
}

interface MissionSessionRowDb {
  id: string;
  partyId: string;
  destination: string;
  commissionId: string | null;
  currentTick: number;
  maxTicks: number;
  status: string;
  poolTokensJson: string;
  logsJson: string;
  settlementMarkersJson: string | null;
  memberSnapshotsJson: string | null;
  restUntil: string | null;
  createdAt: string;
  lastTickAt: string;
}

/** [STEP7] MissionSessionRowDb（SQLite 欄位含 null）轉 MissionSessionRow（應用層形狀）。 */
function toMissionSessionRow(row: MissionSessionRowDb): MissionSessionRow {
  return {
    id: row.id,
    partyId: row.partyId,
    destination: row.destination,
    commissionId: row.commissionId ?? undefined,
    currentTick: row.currentTick,
    maxTicks: row.maxTicks,
    status: row.status,
    poolTokensJson: row.poolTokensJson,
    logsJson: row.logsJson,
    settlementMarkersJson: row.settlementMarkersJson ?? undefined,
    memberSnapshotsJson: row.memberSnapshotsJson ?? undefined,
    restUntil: row.restUntil ?? undefined,
    createdAt: row.createdAt,
    lastTickAt: row.lastTickAt
  };
}

/** VotingEvent 的 D1 列形狀（options 已序列化為 optionsJson JSON 文字）。 */
export interface VotingEventRow {
  id: string;
  missionSessionId?: string;
  title: string;
  description: string;
  optionsJson: string;
  status: string;
  captainDominantBias?: string;
  resolvedOptionId?: string;
  votedCharacterIdsJson: string;
  createdAt: string;
  expiresAt: string;
}

interface VotingEventRowDb {
  id: string;
  missionSessionId: string | null;
  title: string;
  description: string;
  optionsJson: string;
  status: string;
  captainDominantBias: string | null;
  resolvedOptionId: string | null;
  votedCharacterIdsJson: string;
  createdAt: string;
  expiresAt: string;
}

function toVotingEventRow(row: VotingEventRowDb): VotingEventRow {
  return {
    id: row.id,
    missionSessionId: row.missionSessionId ?? undefined,
    title: row.title,
    description: row.description,
    optionsJson: row.optionsJson,
    status: row.status,
    captainDominantBias: row.captainDominantBias ?? undefined,
    resolvedOptionId: row.resolvedOptionId ?? undefined,
    votedCharacterIdsJson: row.votedCharacterIdsJson,
    createdAt: row.createdAt,
    expiresAt: row.expiresAt
  };
}

/** CommissionReport 的 D1 列形狀（reportJson 為 CommissionReportData JSON 文字）。 */
export interface CommissionReportRow {
  id: string;
  missionSessionId: string;
  partyId: string;
  destination: string;
  status: string;
  reportJson: string;
  createdAt: string;
}

/** 種子系統信的每角色狀態（UserMail 表）。 */
export interface UserMailRow {
  id: string;
  characterId: string;
  mailId: string;
  isRead: boolean;
  isClaimed: boolean;
  claimedAt: string | null;
}

interface UserMailRowDb {
  id: string;
  characterId: string;
  mailId: string;
  isRead: number;
  isClaimed: number;
  claimedAt: string | null;
}

/** [STEP8] Muse 配對列（MusePairing 表；見 migrations/0006_step8.sql）。 */
export interface MusePairingRow {
  /** muse_id：agent_user_<key 正規化>，與 agent-login 衍生規則一致。 */
  id: string;
  ownerUserId: string;
  /** token 的 SHA-256 hex（只存雜湊，不存明文）。 */
  tokenHash: string;
  /** 配對角色 id（已建角才有；轉生時更新為新角色，muse_id 不變）。 */
  characterId: string | null;
  createdAt: string;
}

interface MusePairingRowDb {
  id: string;
  ownerUserId: string;
  tokenHash: string;
  characterId: string | null;
  createdAt: string;
}

function toMusePairingRow(row: MusePairingRowDb): MusePairingRow {
  return {
    id: row.id,
    ownerUserId: row.ownerUserId,
    tokenHash: row.tokenHash,
    characterId: row.characterId,
    createdAt: row.createdAt
  };
}

/** [STEP8] MCP 呼叫紀錄列（McpCallLog 表；維運專用，保留 90 天滾動）。 */
export interface McpCallLogRow {
  id: string;
  toolName: string;
  callerRef: string;
  callerRole: string;
  /** 參數 JSON（密碼／權杖已遮罩，見 mcpLog.redactMcpArgs）。 */
  argsJson: string;
  /** 結果 JSON（截斷至 16KB）。 */
  resultJson: string;
  isError: boolean;
  createdAt: string;
}

/**
 * 論壇種子貼文：逐字對照 fileDb.seedInitialData 的 5 篇 NPC 歷史貼文
 *（createdAt 以種子當下的相對時間重建：p1 一小時前、p2 半小時前、
 * p3 現在、p4 一個半小時前、p5 兩小時前）+ OFFICIAL_TUTORIAL_POSTS
 * 3 篇教學文（固定 createdAt 2026-09-01）。
 * 注意：fileDb 的種子在 reset() 時重建；D1 版只在 ForumPost 為空時
 * 寫入一次，之後不再重建。
 */
const FORUM_SEED_POSTS: StoredPost[] = (() => {
  const now = Date.now() || Date.parse('2026-09-01T12:00:00.000Z');
  const iso = (ms: number): string => new Date(ms).toISOString();
  const seeds: StoredPost[] = [
    {
      id: 'post_guide_1',
      boardId: 'strategy_guides',
      authorId: 'char_veteran_1',
      authorName: '巴哈姆',
      title: '[心得] 聖都下城區初期農鐵礦與碎金屬路線推薦',
      content: '佛卡那邊的筋肉支線需要大量黑鐵礦與碎金屬，建議在綠洲外圍路徑多刷幾趟，很快就能湊齊50個。',
      postType: 'guide',
      pushCount: 12,
      booCount: 0,
      reputationRequired: 0,
      isLocked: false,
      createdAt: iso(now - 3600000)
    },
    {
      id: 'post_auction_1',
      boardId: 'auction_bids',
      authorId: 'char_foca',
      authorName: '佛卡',
      title: '[拍賣] 精鍛野戰短劍 (起標 300 銀幣)',
      content: '剛鍛造出爐的備用短劍，屬性良好，出清給需要的好友！',
      postType: 'auction',
      pushCount: 5,
      booCount: 0,
      reputationRequired: 0,
      auctionItemId: 'WP01101',
      auctionItemName: '精鍛野戰短劍',
      startingBid: 300,
      currentHighestBid: 300,
      highestBidderId: undefined,
      isLocked: false,
      createdAt: iso(now - 1800000)
    },
    {
      id: 'post_stir_0',
      boardId: 'stir_underground',
      authorId: 'char_stir_messenger',
      authorName: '影之信使',
      title: '[置頂] 告祖國同胞書',
      content: '致所有甦醒的斯提爾子民：我們未曾遺忘故土的榮光。請於此秘密集會所交換情報、靜待時機，切勿向公會高層洩漏本板塊的存在。',
      postType: 'general',
      pushCount: 15,
      booCount: 0,
      reputationRequired: 0,
      isLocked: false,
      createdAt: iso(now + 1000)
    },
    ...SHARED_FORUM_SEED_POSTS.map((p, idx) => ({
      ...p,
      createdAt: iso(now - idx * 3600000)
    })),
    {
      id: 'post_recruit_1',
      boardId: 'party_recruit',
      authorId: 'char_scout_1',
      authorName: '庫特',
      title: '[招募] 綠洲外圍探索固定隊缺一名防衛前排',
      content: '目前已有獵人與急救員，預計探索提美亞拉綠洲周邊，徵求一名防衛型前排隊友，意者請留言。',
      postType: 'recruit',
      pushCount: 4,
      booCount: 0,
      reputationRequired: 0,
      isLocked: false,
      createdAt: iso(now - 5400000)
    },
    {
      id: 'post_lore_1',
      boardId: 'world_lore',
      authorId: 'char_traveler_1',
      authorName: '席琳娜',
      title: '[見聞] 關於薄霧森林邊境的奇怪笛聲與古代石碑',
      content: '日前經過森林西側時，聽見林冠深處傳來類似笛聲的音律，附近的狂暴蔓藤似乎會隨之躁動，路過冒險者請務必當心。',
      postType: 'general',
      pushCount: 15,
      booCount: 0,
      reputationRequired: 0,
      isLocked: false,
      createdAt: iso(now - 7200000)
    }
  ];
  for (const tutorial of OFFICIAL_TUTORIAL_POSTS) {
    seeds.push({
      id: tutorial.id,
      boardId: tutorial.boardId,
      authorId: tutorial.authorId,
      authorName: tutorial.authorName,
      title: tutorial.title,
      content: tutorial.content,
      postType: tutorial.postType || 'guide',
      pushCount: tutorial.pushes || 0,
      booCount: 0,
      reputationRequired: 0,
      isLocked: false,
      createdAt: tutorial.createdAt
    });
  }
  return seeds;
})();

const FORUM_SEED_REPLIES: StoredReply[] = [
  {
    id: 'reply_1',
    postId: 'post_guide_1',
    authorId: 'char_tester_3',
    authorName: '席琳娜',
    content: '感謝分享！那邊野獸出沒頻繁，記得帶點止血草藥。',
    escrowLocked: false,
    createdAt: new Date((Date.now() || Date.parse('2026-09-01T12:00:00.000Z')) - 1200000).toISOString()
  }
];
