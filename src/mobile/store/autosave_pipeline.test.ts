import { describe, it, expect, beforeEach, vi } from 'vitest';
import { terminalStore } from './terminalStore';

describe('Auto-Save Pipeline Suite', () => {
  beforeEach(() => {
    terminalStore.reset();
    terminalStore.setAuthSession({ id: 'u_autosave_1', email: 'save@tagaze.internal' }, 'tok_autosave');

    terminalStore.character = {
      id: 'char_autosave_1',
      name: '亞倫',
      gender: 'male',
      race: 'human',
      origin: 'commoner',
      level: 1,
      exp: 0,
      silver: 500,
      reputation: 0,
      ancientGold: 0,
      flags: {},
      attributes: { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 8 },
      createdAt: new Date().toISOString()
    } as any;
  });

  it('triggers sync when story node index is advanced', async () => {
    let savedPayload: any = null;
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string, opts: any) => {
      if (url.includes('/api/auth/save-character')) {
        savedPayload = JSON.parse(opts.body);
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    }));

    terminalStore.setStoryNodeIndex(3);
    await Promise.resolve();
    await Promise.resolve();

    expect(terminalStore.currentStoryNodeIndex).toBe(3);
    expect(savedPayload).not.toBeNull();
    expect(savedPayload.character.currentStoryNodeIndex).toBe(3);
  });

  it('triggers sync when gear is equipped', async () => {
    let savedPayload: any = null;
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string, opts: any) => {
      if (url.includes('/api/auth/save-character')) {
        savedPayload = JSON.parse(opts.body);
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    }));

    // Add item to inventory
    terminalStore.inventory = [
      {
        id: 'item_bag_sword_1',
        itemId: 'IT10001',
        name: '新兵短劍',
        category: 'WEAPON',
        quantity: 1,
        isEquipped: false,
        slot: 'mainHand'
      } as any
    ];

    terminalStore.equipItemToSlot('item_bag_sword_1');
    await Promise.resolve();
    await Promise.resolve();

    expect(terminalStore.equippedItems.length).toBe(1);
    expect(savedPayload).not.toBeNull();
    expect(savedPayload.character.equippedItems.length).toBe(1);
  });

  it('flushes character state during logout before clearing user credentials', async () => {
    let savedPayload: any = null;
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string, opts: any) => {
      if (url.includes('/api/auth/save-character')) {
        savedPayload = JSON.parse(opts.body);
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    }));

    await terminalStore.logout();

    expect(savedPayload).not.toBeNull();
    expect(savedPayload.character.id).toBe('char_autosave_1');
    expect(terminalStore.currentUser).toBeNull();
    expect(terminalStore.authToken).toBe('');
    expect(terminalStore.appScreen).toBe('title');
  });
});
