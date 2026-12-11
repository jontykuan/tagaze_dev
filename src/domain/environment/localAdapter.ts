import { IDataRepository, IAssetProvider, StoryScriptData, ForumPostData, CharacterSnapshotData } from './types';
import prologueScriptData from '../../assets/data/story_prologue.json';

export class LocalDevDataRepository implements IDataRepository {
  private mockPosts: Record<string, ForumPostData[]> = {
    guild_announcements: [
      { id: 'p1', author: '公會官方', title: '【公告】聖都安迦羅開拓隊伍徵集與防務說明', time: '04/10 | 10:00', replies: 12, views: 890, supports: 230, body: '因各地魔物活動頻繁，請全體冒險者前往公會登記領取任務...', board: 'guild_announcements' }
    ],
    guides: [
      { id: 'p2', author: '未知的冒險者【隊長】', title: '【心得】安迦羅平原 1 黏液球應對策略與 4 大崗位配比', time: '04/12 | 14:20', replies: 34, views: 1200, supports: 410, body: '建議前鋒使用戰術嘲諷，游擊配置強擊進行主要輸出...', board: 'guides' }
    ],
    trade_posts: [
      { id: 'p3', author: '泰納婆婆', title: '【寄售】高純度治療果凍 x 5 (一口價 500 銀幣)', time: '04/15 | 09:30', replies: 5, views: 340, supports: 80, body: '使用安迦羅平原黏液熬煮而成，恢復效果優於傳統紅藥水！', board: 'trade_posts' }
    ]
  };

  private mockSnapshots: Record<string, CharacterSnapshotData> = {
    'char_default': {
      charId: 'char_default',
      name: '未知的冒險者',
      level: 1,
      race: '純血人類',
      jobRole: 'vanguard',
      attributes: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
      silver: 1000,
      reputation: 20
    }
  };

  async getStoryScript(actId: string): Promise<StoryScriptData> {
    if (actId === 'prologue') {
      return {
        actId: 'prologue',
        nodes: prologueScriptData.nodes as any
      };
    }
    throw new Error(`Local dev script for ${actId} not found`);
  }

  async getForumPosts(boardId: string): Promise<ForumPostData[]> {
    return this.mockPosts[boardId] || [];
  }

  async getCharacterSnapshot(charId: string): Promise<CharacterSnapshotData> {
    const char = this.mockSnapshots[charId];
    if (!char) {
      throw new Error(`Character ${charId} not found in local mock repo`);
    }
    return { ...char };
  }

  async saveCharacterSnapshot(snapshot: CharacterSnapshotData): Promise<boolean> {
    this.mockSnapshots[snapshot.charId] = { ...snapshot };
    return true;
  }
}

export class LocalDevAssetProvider implements IAssetProvider {
  getCharacterSpriteUrl(charId: string, pose: string): string {
    return `./src/assets/sprites/${charId}_${pose}.png`;
  }

  getEquipmentTextureUrl(itemId: string): string {
    return `./src/assets/equipment/${itemId}.png`;
  }

  async getPaperDollAnchors(): Promise<Record<string, unknown>> {
    return {
      version: '1.0.0',
      skeleton: 'ro_4head_v1',
      anchors: {
        idle: { head: { x: 64, y: 28 }, main_hand: { x: 42, y: 72 } },
        attack: { head: { x: 60, y: 30 }, main_hand: { x: 20, y: 54 } }
      }
    };
  }
}
