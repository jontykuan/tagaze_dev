import { describe, it, expect } from 'vitest';
import { createEnvironmentProvider } from './provider';

describe('Unified Environment Data Access Layer (Issue 14)', () => {
  it('should create local dev environment provider when mode is dev', async () => {
    const provider = createEnvironmentProvider({ mode: 'dev' });
    expect(provider.config.mode).toBe('dev');

    const prologue = await provider.dataRepo.getStoryScript('prologue');
    expect(prologue.actId).toBe('prologue');
    expect(prologue.nodes.length).toBeGreaterThan(0);

    const posts = await provider.dataRepo.getForumPosts('guild_announcements');
    expect(posts.length).toBeGreaterThan(0);
    expect(posts[0].author).toBe('公會官方');

    const spriteUrl = provider.assetProvider.getCharacterSpriteUrl('char_default', 'idle');
    expect(spriteUrl).toBe('./src/assets/sprites/char_default_idle.png');
  });

  it('should create server database environment provider when mode is prod', () => {
    const provider = createEnvironmentProvider({
      mode: 'prod',
      apiEndpoint: 'https://api.tagaze.game',
      assetBaseUrl: 'https://cdn.tagaze.game'
    });
    expect(provider.config.mode).toBe('prod');

    const spriteUrl = provider.assetProvider.getCharacterSpriteUrl('char_123', 'attack');
    expect(spriteUrl).toBe('https://cdn.tagaze.game/sprites/char_123/attack.png');

    const equipUrl = provider.assetProvider.getEquipmentTextureUrl('sword_01');
    expect(equipUrl).toBe('https://cdn.tagaze.game/equipment/sword_01.png');
  });

  it('should save and load character snapshot in local dev repository', async () => {
    const provider = createEnvironmentProvider({ mode: 'dev' });
    const original = await provider.dataRepo.getCharacterSnapshot('char_default');
    expect(original.name).toBe('未知的冒險者');

    const updated = { ...original, level: 5, silver: 2500 };
    const saved = await provider.dataRepo.saveCharacterSnapshot(updated);
    expect(saved).toBe(true);

    const loaded = await provider.dataRepo.getCharacterSnapshot('char_default');
    expect(loaded.level).toBe(5);
    expect(loaded.silver).toBe(2500);
  });
});
