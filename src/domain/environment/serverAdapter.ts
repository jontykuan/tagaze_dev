import { IDataRepository, IAssetProvider, StoryScriptData, ForumPostData, CharacterSnapshotData } from './types';

export class ServerDatabaseDataRepository implements IDataRepository {
  constructor(private apiEndpoint: string) {}

  async getStoryScript(actId: string): Promise<StoryScriptData> {
    const res = await fetch(`${this.apiEndpoint}/api/story/${actId}`);
    if (!res.ok) throw new Error(`Server DB story script fetch error: ${res.statusText}`);
    return await res.json();
  }

  async getForumPosts(boardId: string): Promise<ForumPostData[]> {
    const res = await fetch(`${this.apiEndpoint}/api/forum/posts?board=${boardId}`);
    if (!res.ok) throw new Error(`Server DB forum posts fetch error: ${res.statusText}`);
    return await res.json();
  }

  async getCharacterSnapshot(charId: string): Promise<CharacterSnapshotData> {
    const res = await fetch(`${this.apiEndpoint}/api/character/${charId}`);
    if (!res.ok) throw new Error(`Server DB character snapshot error: ${res.statusText}`);
    return await res.json();
  }

  async saveCharacterSnapshot(snapshot: CharacterSnapshotData): Promise<boolean> {
    const res = await fetch(`${this.apiEndpoint}/api/character/${snapshot.charId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(snapshot)
    });
    return res.ok;
  }
}

export class ServerDatabaseAssetProvider implements IAssetProvider {
  constructor(private assetBaseUrl: string) {}

  getCharacterSpriteUrl(charId: string, pose: string): string {
    return `${this.assetBaseUrl}/sprites/${charId}/${pose}.png`;
  }

  getEquipmentTextureUrl(itemId: string): string {
    return `${this.assetBaseUrl}/equipment/${itemId}.png`;
  }

  async getPaperDollAnchors(): Promise<Record<string, unknown>> {
    const res = await fetch(`${this.assetBaseUrl}/anchors/paperdoll_anchors.json`);
    if (!res.ok) throw new Error(`Server asset provider anchors fetch error: ${res.statusText}`);
    return await res.json();
  }
}
