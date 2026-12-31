import { db } from './inMemoryDb';
import fs from 'fs';
import path from 'path';
import type { Character } from '../../domain/character/types';
import { OFFICIAL_TUTORIAL_POSTS } from '../../data/forumTutorials';
import { SHARED_FORUM_SEED_POSTS } from '../../data/forumSeedPosts';
import { isUserWhitelisted } from './wipeWhiteList';

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string; // Plain or hashed
  characterIds: string[];
  createdAt: string;
}

export interface StoredCharacter extends Character {
  userId: string;
  skillThresholdMode?: 'simple' | 'advanced';
  skillThresholds?: Record<string, any>;
  formulaSlots?: Array<any[] | null>;
  skills: Record<string, number>;
  escrowSilver?: number; // Silver frozen in auction bids
  inventory?: any[];
  equippedItems?: any[];
  learnedSkills?: string[];
  equippedSkills?: Array<{ slot: number; skillId: string }>;
  currentRegion?: string;
  currentTownId?: number;
  currentStoryActId?: string;
  currentStoryNodeIndex?: number;
  completedActs?: string[];
  talentCounters?: Record<string, number>;
  title?: string;
  // [STEP6 設計決定 8] 快照可見旗標（預設 true）與轉生旗標
  // （次數預設 0、門檻預設 false）；D1 Character 專欄，見 d1Store。
  snapshotVisible?: boolean;
  rebirthCount?: number;
  rebirthQuestUnlocked?: boolean;
}

export interface StoredPost {
  id: string;
  boardId: string;
  subBoardId?: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  postType: 'general' | 'auction' | 'recruit' | 'guide';
  pushCount: number;
  booCount: number;
  reputationRequired: number;
  auctionItemId?: string;
  auctionItemName?: string;
  startingBid?: number;
  buyoutPrice?: number;
  currentHighestBid?: number;
  highestBidderId?: string;
  highestBidderName?: string;
  isLocked: boolean;
  createdAt: string;
}

export interface StoredReply {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  content: string;
  bidAmount?: number;
  escrowLocked: boolean;
  createdAt: string;
}

export interface StoredMail {
  id: string;
  characterId: string;
  title: string;
  content: string;
  rewardSilver: number;
  rewardItemId?: string;
  rewardItemQty?: number;
  isRead: boolean;
  isClaimed: boolean;
  createdAt: string;
}

export interface FileDbData {
  users: Record<string, UserAccount>;
  characters: Record<string, StoredCharacter>;
  posts: Record<string, StoredPost>;
  replies: Record<string, StoredReply[]>;
  mails: Record<string, StoredMail[]>;
}

export class FileDatabase {
  private dataDir: string;
  private filePath: string;
  public data: FileDbData;

  constructor(customPath?: string) {
    this.data = {
      users: {},
      characters: {},
      posts: {},
      replies: {},
      mails: {}
    };
    if (typeof window !== 'undefined') {
      this.dataDir = '';
      this.filePath = '';
      return;
    }
    const cwd = typeof process !== 'undefined' && typeof process.cwd === 'function' ? process.cwd() : '.';
    const isVitest = typeof process !== 'undefined' && process.env?.VITEST;
    const defaultFile = isVitest
      ? (path && path.join ? path.join(cwd, '.scratch', 'test_store.json') : '.scratch/test_store.json')
      : (path && path.join ? path.join(cwd, 'data', 'store.json') : 'data/store.json');
    this.dataDir = path && path.dirname ? path.dirname(customPath || defaultFile) : 'data';
    this.filePath = customPath || defaultFile;
    this.init();
  }

  private init() {
    if (typeof window !== 'undefined' || !fs || !fs.existsSync) return;
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf8');
        this.data = JSON.parse(raw);
        if (this.ensureSharedSeedPosts()) {
          this.save();
        }
      } else {
        this.seedInitialData();
        this.save();
      }
    } catch {
      this.seedInitialData();
    }
  }

  /** 存量 store.json 載入時補齊缺少的共用種子貼文並修正舊版板塊位置 */
  private ensureSharedSeedPosts(): boolean {
    if (!this.data.posts) this.data.posts = {};
    let changed = false;
    for (let i = 0; i < SHARED_FORUM_SEED_POSTS.length; i++) {
      const sp = SHARED_FORUM_SEED_POSTS[i];
      const existing = this.data.posts[sp.id];
      if (!existing) {
        this.data.posts[sp.id] = {
          ...sp,
          createdAt: new Date(Date.now() - i * 3600000).toISOString()
        };
        changed = true;
      } else if (sp.id === 'post_puzzle_2_2' && existing.boardId === 'announcements') {
        existing.boardId = sp.boardId;
        changed = true;
      }
    }
    return changed;
  }

  public save() {
    if (typeof window !== 'undefined' || !fs || !fs.writeFileSync) return;
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      const tmpPath = `${this.filePath}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(this.data, null, 2), 'utf8');
      fs.renameSync(tmpPath, this.filePath);
    } catch (err) {
      console.error('[FileDb] Failed to persist data:', err);
    }
  }

  public resetPreservingWhitelist() {
    const preservedUsers: Record<string, UserAccount> = {};
    const preservedCharacters: Record<string, StoredCharacter> = {};

    for (const [userId, user] of Object.entries(this.data.users)) {
      if (isUserWhitelisted(user.email)) {
        preservedUsers[userId] = user;
        for (const charId of user.characterIds) {
          if (this.data.characters[charId]) {
            preservedCharacters[charId] = this.data.characters[charId];
          }
        }
      }
    }

    this.data.users = preservedUsers;
    this.data.characters = preservedCharacters;
    this.data.posts = {};
    this.data.replies = {};
    this.data.mails = {};

    this.seedInitialData();
    this.save();
  }

  public reset() {
    this.data = {
      users: {},
      characters: {},
      posts: {},
      replies: {},
      mails: {}
    };
    this.seedInitialData();
    this.save();
  }

  private seedInitialData() {
    // Seed 5 test accounts without pre-made characters (characterIds: [])
    for (let i = 1; i <= 5; i++) {
      const email = `alpha_tester${i}@tagaze.internal`;
      const userId = `user_tester_${i}`;

      if (!this.data.users[userId]) {
        this.data.users[userId] = {
          id: userId,
          email,
          // [STEP9] 種子測試帳號的密碼雜湊（PBKDF2-SHA256，600,000 次，
          // 明文 'tagaze2026'＋測試 pepper 'tagaze-test-salt' 預算；
          // 該 pepper 只由 auth_persistence.test.ts 設定，生產環境
          // AUTH_SALT 不同，故此雜湊在生產環境永遠驗不過——種子帳號
          // 僅供測試登入，不可當成可用帳號）。明文密碼已刪除，
          // verifyPassword 不再接受任何明文。
          passwordHash:
            'pbkdf2-sha256$600000$ifM92jwrevAYLIV6zdgncg$_MSn5hYRojbjIvsvs7T-HMdSnqULv5Fqa8_GO2R-EzY',
          characterIds: [],
          createdAt: new Date().toISOString()
        };
      }
    }

    // Seed default forum posts by historic guild NPCs
    const p1: StoredPost = {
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
      createdAt: new Date(Date.now() - 3600000).toISOString()
    };

    const p2: StoredPost = {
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
      createdAt: new Date(Date.now() - 1800000).toISOString()
    };

    for (let i = 0; i < SHARED_FORUM_SEED_POSTS.length; i++) {
      const sp = SHARED_FORUM_SEED_POSTS[i];
      this.data.posts[sp.id] = {
        ...sp,
        createdAt: new Date(Date.now() - i * 3600000).toISOString()
      };
    }

    // Seed official tutorial posts into announcements
    for (const post of OFFICIAL_TUTORIAL_POSTS) {
      this.data.posts[post.id] = {
        ...post,
        postType: post.postType || 'guide',
        pushCount: post.pushes || 0,
        booCount: 0,
        reputationRequired: 0,
        isLocked: false
      };
    }

    const p4: StoredPost = {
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
      createdAt: new Date(Date.now() - 5400000).toISOString()
    };

    const p5: StoredPost = {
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
      createdAt: new Date(Date.now() - 7200000).toISOString()
    };

    this.data.posts[p1.id] = p1;
    this.data.posts[p2.id] = p2;
    this.data.posts[p4.id] = p4;
    this.data.posts[p5.id] = p5;
    this.data.replies[p1.id] = [
      {
        id: 'reply_1',
        postId: p1.id,
        authorId: 'char_tester_3',
        authorName: '席琳娜',
        content: '感謝分享！那邊野獸出沒頻繁，記得帶點止血草藥。',
        escrowLocked: false,
        createdAt: new Date(Date.now() - 1200000).toISOString()
      }
    ];
  }

  // --- Auth Queries ---
  public findUserByEmail(email: string): UserAccount | undefined {
    return Object.values(this.data.users).find(u => u.email.toLowerCase() === email.toLowerCase());
  }

  public getUserById(userId: string): UserAccount | undefined {
    return this.data.users[userId];
  }

  public createUser(email: string, passwordHash: string): UserAccount {
    const id = `user_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const user: UserAccount = {
      id,
      email,
      passwordHash,
      characterIds: [],
      createdAt: new Date().toISOString()
    };
    this.data.users[id] = user;
    this.save();
    return user;
  }

  // --- Character Queries ---
  public getAllCharacters(): StoredCharacter[] {
    return Object.values(this.data.characters);
  }

  public getCharacterById(charId: string): StoredCharacter | undefined {
    return this.data.characters[charId];
  }

  public getCharactersForUser(userId: string): StoredCharacter[] {
    const user = this.data.users[userId];
    if (!user) return [];
    return user.characterIds.map(id => this.data.characters[id]).filter(Boolean);
  }

  public saveCharacter(char: StoredCharacter) {
    this.data.characters[char.id] = char;
    const user = this.data.users[char.userId];
    if (user && !user.characterIds.includes(char.id)) {
      user.characterIds.push(char.id);
    }
    try { db.characters.set(char.id, char as any); } catch {}
    this.save();
  }

  public deleteCharacter(charId: string): boolean {
    const char = this.data.characters[charId];
    if (!char) return false;
    delete this.data.characters[charId];
    const user = this.data.users[char.userId];
    if (user) {
      user.characterIds = user.characterIds.filter(id => id !== charId);
    }
    try { db.characters.delete(charId); } catch {}
    this.save();
    return true;
  }

  // --- Forum Queries ---
  public getPostsByBoard(boardId: string, subBoardId?: string): StoredPost[] {
    return Object.values(this.data.posts)
      .filter(p => {
        const matchesBoard = boardId === 'all' ? p.boardId !== 'stir_underground' : p.boardId === boardId;
        if (!matchesBoard) return false;
        if (subBoardId && p.subBoardId !== subBoardId) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  public getPostById(postId: string): StoredPost | undefined {
    return this.data.posts[postId];
  }

  public createPost(post: StoredPost) {
    this.data.posts[post.id] = post;
    this.data.replies[post.id] = [];
    this.save();
  }

  public getReplies(postId: string): StoredReply[] {
    return this.data.replies[postId] || [];
  }

  public addReply(reply: StoredReply) {
    if (!this.data.replies[reply.postId]) {
      this.data.replies[reply.postId] = [];
    }
    this.data.replies[reply.postId].push(reply);
    this.save();
  }

  // --- Mail Queries ---
  public getMailsForCharacter(charId: string): StoredMail[] {
    return this.data.mails[charId] || [];
  }

  public sendMail(mail: StoredMail) {
    if (!this.data.mails[mail.characterId]) {
      this.data.mails[mail.characterId] = [];
    }
    this.data.mails[mail.characterId].unshift(mail);
    this.save();
  }
}

export const fileDb = new FileDatabase();
