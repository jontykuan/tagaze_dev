import { fileDb, FileDatabase, StoredCharacter, UserAccount, StoredPost, StoredReply, StoredMail } from './fileDb';

/**
 * DataAccessFacade
 *
 * Provides a unified, type-safe data access facade for server routes and persistence operations.
 * Isolates direct file system manipulation and raw storage operations behind a single interface.
 */
export class DataAccessFacade {
  private db: FileDatabase;

  constructor(customDb?: FileDatabase) {
    this.db = customDb || fileDb;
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

  // --- Mail Operations ---
  public getMailsForCharacter(characterId: string): StoredMail[] {
    return this.db.getMailsForCharacter(characterId);
  }

  public sendMail(mail: StoredMail): void {
    this.db.sendMail(mail);
  }
}

export const dataAccessFacade = new DataAccessFacade();
