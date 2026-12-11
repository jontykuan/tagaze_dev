/// <reference path="../../../worker-configuration.d.ts" />
import type { StoredCharacter, StoredMail, StoredPost, StoredReply, UserAccount } from './fileDb';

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
 * 論壇與信件方法留 `throw new Error('not implemented')`，第 5 步再補，
 * 絕對不回假成功。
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
    const res = await this.db
      .prepare('SELECT * FROM "Character" WHERE "userId" = ? ORDER BY "createdAt" ASC')
      .bind(userId)
      .all<CharacterRow>();
    return (res.results ?? []).map((row) => this.toStoredCharacter(row));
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
        `INSERT INTO "Character" ("id", "userId", "playerName", "gender", "race", "background", "isInitialized", "level", "exp", "silver", "reputation", "ancientGold", "str", "agi", "vit", "int", "dex", "luk", "spr", "createdAt", "updatedAt", "extraJson") ` +
          `VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ` +
          `ON CONFLICT("id") DO UPDATE SET "userId" = excluded."userId", "playerName" = excluded."playerName", "gender" = excluded."gender", "race" = excluded."race", "background" = excluded."background", "isInitialized" = excluded."isInitialized", "level" = excluded."level", "exp" = excluded."exp", "silver" = excluded."silver", "reputation" = excluded."reputation", "ancientGold" = excluded."ancientGold", "str" = excluded."str", "agi" = excluded."agi", "vit" = excluded."vit", "int" = excluded."int", "dex" = excluded."dex", "luk" = excluded."luk", "spr" = excluded."spr", "updatedAt" = excluded."updatedAt", "extraJson" = excluded."extraJson"`
      )
      .bind(
        row.id, row.userId, row.playerName, row.gender, row.race, row.background,
        row.isInitialized, row.level, row.exp, row.silver, row.reputation,
        row.ancientGold, row.str, row.agi, row.vit, row.int, row.dex, row.luk,
        row.spr, row.createdAt, row.updatedAt, row.extraJson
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

  // --- Forum Operations (第 5 步再補；本步絕對不回假成功) ---

  public getPostsByBoard(_boardId: string, _subBoardId?: string): Promise<StoredPost[]> {
    return Promise.reject(new Error('[D1Store] getPostsByBoard not implemented (step 5)'));
  }

  public getPostById(_postId: string): Promise<StoredPost | undefined> {
    return Promise.reject(new Error('[D1Store] getPostById not implemented (step 5)'));
  }

  public createPost(_post: StoredPost): Promise<void> {
    return Promise.reject(new Error('[D1Store] createPost not implemented (step 5)'));
  }

  public getReplies(_postId: string): Promise<StoredReply[]> {
    return Promise.reject(new Error('[D1Store] getReplies not implemented (step 5)'));
  }

  public addReply(_reply: StoredReply): Promise<void> {
    return Promise.reject(new Error('[D1Store] addReply not implemented (step 5)'));
  }

  // --- Mail Operations (第 5 步再補；本步絕對不回假成功) ---

  public getMailsForCharacter(_characterId: string): Promise<StoredMail[]> {
    return Promise.reject(new Error('[D1Store] getMailsForCharacter not implemented (step 5)'));
  }

  public sendMail(_mail: StoredMail): Promise<void> {
    return Promise.reject(new Error('[D1Store] sendMail not implemented (step 5)'));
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
      createdAt: row.createdAt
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
    extraJson: JSON.stringify(extra)
  };
}

function toIsoString(value: unknown): string {
  if (typeof value === 'number') return new Date(value).toISOString();
  if (typeof value === 'string' && value) return value;
  return new Date().toISOString();
}
