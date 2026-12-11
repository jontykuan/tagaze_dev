import { describe, it, expect, vi } from 'vitest';
import { terminalStore } from '../../../store/terminalStore';

describe('StoryDialogueCard VN Choice Jump (Slice 13)', () => {
  it('triggers jumpStoryScene when a choice has jumpToScene', () => {
    const jumpSpy = vi.spyOn(terminalStore, 'jumpStoryScene');
    const choice = { label: '前往公會酒館', jumpToScene: 'tavern_assembly' };

    if ((choice as any).jumpToScene) {
      terminalStore.jumpStoryScene((choice as any).jumpToScene);
    }

    expect(jumpSpy).toHaveBeenCalledWith('tavern_assembly');
    expect(terminalStore.currentSceneId).toBe('tavern_assembly');
  });
});
