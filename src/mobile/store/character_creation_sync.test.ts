import { describe, it, expect, beforeEach, vi } from 'vitest';
import { terminalStore } from './terminalStore';

describe('Character Creation Sync Suite', () => {
  beforeEach(() => {
    terminalStore.reset();
    terminalStore.setAuthSession({ id: 'u_sync_test', email: 'sync@tagaze.internal' }, 'token_sync');
  });

  it('syncs updated name and gender to server upon setNameAndGender', async () => {
    let savedPayload: any = null;
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string, opts: any) => {
      if (url.includes('/api/auth/save-character')) {
        savedPayload = JSON.parse(opts.body);
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    }));

    // Setup initial character
    terminalStore.character = {
      id: 'char_test_sync_1',
      name: '未知的冒險者',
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

    expect(terminalStore.character.name).toBe('未知的冒險者');

    // Confirm custom name
    terminalStore.setNameAndGender('凱恩', 'male');
    await Promise.resolve();
    await Promise.resolve();

    expect(terminalStore.character.name).toBe('凱恩');
    expect(terminalStore.characterSlots[terminalStore.currentSlotIndex]?.character?.name).toBe('凱恩');
    expect(savedPayload).not.toBeNull();
    expect(savedPayload.character.name).toBe('凱恩');
    expect(savedPayload.character.userId).toBe('u_sync_test');
  });

  it('syncs chosen race and origin to server upon setRaceAndOrigin', async () => {
    let savedPayload: any = null;
    vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string, opts: any) => {
      if (url.includes('/api/auth/save-character')) {
        savedPayload = JSON.parse(opts.body);
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({}) });
    }));

    terminalStore.character = {
      id: 'char_test_sync_2',
      name: '莉雅',
      gender: 'female',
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

    terminalStore.setRaceAndOrigin('half_elf', 'noble');
    await Promise.resolve();
    await Promise.resolve();

    expect(terminalStore.character.race).toBe('half_elf');
    expect(terminalStore.character.origin).toBe('noble');
    expect(savedPayload).not.toBeNull();
    expect(savedPayload.character.race).toBe('half_elf');
    expect(savedPayload.character.origin).toBe('noble');
  });
});
