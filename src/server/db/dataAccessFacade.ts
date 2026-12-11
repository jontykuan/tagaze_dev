/// <reference path="../../../worker-configuration.d.ts" />
import { fileDb, FileDatabase, StoredCharacter, UserAccount, StoredPost, StoredReply, StoredMail } from './fileDb';
import { D1Store } from './d1Store';

/**
 * DataAccessFacade
 *
 * Provides a unified, type-safe data access facade for server routes and persistence operations.
 * Isolates direct file system manipulation and raw storage operations behind a single interface.
 *
 * Two backends (A 案第 4 步）：
 * - fileDb（同步）：既有後端，第 5 步才逐路由切走之前，其他路由繼續用它。
 *   全部既有同步方法原封不動，測試與 Fastify 路由不受影響。
 * - D1（async，`*Async` 方法）：新增後端，委派給 D1Store。未傳入 D1Database
 *   時呼叫會 throw（絕對不回假成功）。auth 與 character 兩條路由已切到
 *   D1（見 src/worker.ts）；forum / mail 的 Async 方法目前委派到 D1Store
 *   的 not-implemented 拒絕，第 5 步再補。
 *
 * 注意：本檔靜態 import fileDb（fs），所以 Worker（src/worker.ts）不直接
 * import 本檔，改直接用 D1Store，避免把 fs 拖進 workerd bundle。
 * 需要 facade 語意的 Node 端呼叫者才用本檔的 Async 方法。
 */
export class DataAccessFacade {
  private db: FileDatabase;
  private d1Store?: D1Store;

  constructor(customDb?: FileDatabase, d1Db?: D1Database) {
    this.db = customDb || fileDb;
    if (d1Db) this.d1Store = new D1Store(d1Db);
  }

  private requireD1(): D1Store {
    if (!this.d1Store) {
      throw new Error('[DataAccessFacade] D1 backend not configured: pass a D1Database to the constructor');
    }
    return this.d1Store;
  }

  // --- Store Operations ---
  public saveStore(): void {
    this.db.save();
  }

  public resetStore(): void {
    this.db.reset();
  }

  // --- User Operations ---
  public findUserByEmail(email: string): UserAccount | undefined {
    return this.db.findUserByEmail(email);
  }

  public getUserById(userId: string): UserAccount | undefined {
    return this.db.getUserById(userId);
  }

  public createUser(email: string, passwordHash: string): UserAccount {
    return this.db.createUser(email, passwordHash);
  }

  // --- User Operations (D1 backend) ---
  public findUserByEmailAsync(email: string): Promise<UserAccount | undefined> {
    return this.requireD1().findUserByEmail(email);
  }

  public getUserByIdAsync(userId: string): Promise<UserAccount | undefined> {
    return this.requireD1().getUserById(userId);
  }

  public createUserAsync(email: string, passwordHash: string): Promise<UserAccount> {
    return this.requireD1().createUser(email, passwordHash);
  }

  public getAllUsersAsync(): Promise<UserAccount[]> {
    return this.requireD1().getAllUsers();
  }

  // --- Character Operations ---
  public getAllCharacters(): StoredCharacter[] {
    return this.db.getAllCharacters();
  }

  public getCharacterById(characterId: string): StoredCharacter | undefined {
    return this.db.getCharacterById(characterId);
  }

  public getCharactersForUser(userId: string): StoredCharacter[] {
    return this.db.getCharactersForUser(userId);
  }

  public saveCharacter(character: StoredCharacter): void {
    this.db.saveCharacter(character);
  }

  public deleteCharacter(characterId: string): boolean {
    return this.db.deleteCharacter(characterId);
  }

  // --- Character Operations (D1 backend) ---
  public getAllCharactersAsync(): Promise<StoredCharacter[]> {
    return this.requireD1().getAllCharacters();
  }

  public getCharacterByIdAsync(characterId: string): Promise<StoredCharacter | undefined> {
    return this.requireD1().getCharacterById(characterId);
  }

  public getCharactersForUserAsync(userId: string): Promise<StoredCharacter[]> {
    return this.requireD1().getCharactersForUser(userId);
  }

  public saveCharacterAsync(character: StoredCharacter): Promise<void> {
    return this.requireD1().saveCharacter(character);
  }

  public deleteCharacterAsync(characterId: string): Promise<boolean> {
    return this.requireD1().deleteCharacter(characterId);
  }

  // --- Forum Operations ---
  public getPostsByBoard(boardId: string, subBoardId?: string): StoredPost[] {
    return this.db.getPostsByBoard(boardId, subBoardId);
  }

  public getPostById(postId: string): StoredPost | undefined {
    return this.db.getPostById(postId);
  }

  public createPost(post: StoredPost): void {
    this.db.createPost(post);
  }

  public getReplies(postId: string): StoredReply[] {
    return this.db.getReplies(postId);
  }

  public addReply(reply: StoredReply): void {
    this.db.addReply(reply);
  }

  // --- Forum Operations (D1 backend; 第 5 步再補，現為 not-implemented 拒絕) ---
  public getPostsByBoardAsync(boardId: string, subBoardId?: string): Promise<StoredPost[]> {
    return this.requireD1().getPostsByBoard(boardId, subBoardId);
  }

  public getPostByIdAsync(postId: string): Promise<StoredPost | undefined> {
    return this.requireD1().getPostById(postId);
  }

  public createPostAsync(post: StoredPost): Promise<void> {
    return this.requireD1().createPost(post);
  }

  public getRepliesAsync(postId: string): Promise<StoredReply[]> {
    return this.requireD1().getReplies(postId);
  }

  public addReplyAsync(reply: StoredReply): Promise<void> {
    return this.requireD1().addReply(reply);
  }

  // --- Mail Operations ---
  public getMailsForCharacter(characterId: string): StoredMail[] {
    return this.db.getMailsForCharacter(characterId);
  }

  public sendMail(mail: StoredMail): void {
    this.db.sendMail(mail);
  }

  // --- Mail Operations (D1 backend; 第 5 步再補，現為 not-implemented 拒絕) ---
  public getMailsForCharacterAsync(characterId: string): Promise<StoredMail[]> {
    return this.requireD1().getMailsForCharacter(characterId);
  }

  public sendMailAsync(mail: StoredMail): Promise<void> {
    return this.requireD1().sendMail(mail);
  }
}

export const dataAccessFacade = new DataAccessFacade();
