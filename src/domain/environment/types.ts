export interface EnvironmentConfig {
  mode: 'dev' | 'prod';
  apiEndpoint?: string;
  assetBaseUrl?: string;
}

export interface StoryScriptData {
  actId: string;
  nodes: Array<{
    id: string;
    speaker: string;
    text: string;
    leftAvatar: string;
    rightAvatar: string;
    emotionLeft: string;
    emotionRight: string;
    isSpoken: boolean;
    action?: string;
  }>;
}

export interface ForumPostData {
  id: string;
  author: string;
  title: string;
  time: string;
  replies: number;
  views: number;
  supports: number;
  body: string;
  board: string;
}

export interface CharacterSnapshotData {
  charId: string;
  name: string;
  level: number;
  race: string;
  jobRole: 'vanguard' | 'midfielder' | 'guerrilla' | 'support' | 'rearguard';
  attributes: {
    STR: number;
    AGI: number;
    VIT: number;
    INT: number;
    DEX: number;
    LUK: number;
    SPR: number;
  };
  silver: number;
  reputation: number;
}

export interface IDataRepository {
  getStoryScript(actId: string): Promise<StoryScriptData>;
  getForumPosts(boardId: string): Promise<ForumPostData[]>;
  getCharacterSnapshot(charId: string): Promise<CharacterSnapshotData>;
  saveCharacterSnapshot(snapshot: CharacterSnapshotData): Promise<boolean>;
}

export interface IAssetProvider {
  getCharacterSpriteUrl(charId: string, pose: string): string;
  getEquipmentTextureUrl(itemId: string): string;
  getPaperDollAnchors(): Promise<Record<string, unknown>>;
}

export interface IEnvironmentProvider {
  config: EnvironmentConfig;
  dataRepo: IDataRepository;
  assetProvider: IAssetProvider;
}
