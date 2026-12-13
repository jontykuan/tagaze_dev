import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TerminalStore, terminalStore } from './terminalStore';

describe('Ticket 05: Full Persistence Integration Audit', () => {
  const mockStorage: Record<string, string> = {};
  const mockServerDb: {
    users: Record<string, any>;
    characters: Record<string, any>;
  } = {
    users: {},
    characters: {}
  };

  beforeEach(() => {
    for (const k in mockStorage) delete mockStorage[k];
    mockServerDb.users = {};
    mockServerDb.characters = {};

    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => mockStorage[k] || null,
        setItem: (k: string, v: string) => { mockStorage[k] = v; },
        removeItem: (k: string) => { delete mockStorage[k]; }
      },
      location: { origin: 'http://localhost:3000' }
    });

    vi.stubGlobal('fetch', vi.fn().mockImplementation((url: string, opts: any) => {
      if (url.includes('/api/auth/save-character')) {
        const char = JSON.parse(opts.body).character;
        mockServerDb.characters[char.id] = char;
        const u = mockServerDb.users[char.userId];
        if (u && !u.characterIds.includes(char.id)) {
          u.characterIds.push(char.id);
        }
        return Promise.resolve({ ok: true, json: async () => ({ success: true }) });
      }

      if (url.includes('/api/characters/user/')) {
        const parts = url.split('/');
        const uid = parts[parts.length - 1];
        const chars = Object.values(mockServerDb.characters).filter((c: any) => c.userId === uid);
        return Promise.resolve({ ok: true, json: async () => ({ success: true, characters: chars }) });
      }

      if (url.includes('/api/characters')) {
        const body = JSON.parse(opts.body);
        const charId = `CH_AUDIT_${Date.now()}`;
        const charObj = {
          id: charId,
          userId: body.userId,
          name: body.playerName,
          gender: body.gender,
          race: body.race,
          origin: body.origin,
          level: 1,
          exp: 0,
          silver: 500,
          reputation: 0,
          ancientGold: 0,
          flags: {},
          attributes: { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 8 },
          skills: {},
          createdAt: new Date().toISOString()
        };
        mockServerDb.characters[charId] = charObj;
        return Promise.resolve({ ok: true, json: async () => ({ success: true, character: charObj }) });
      }

      return Promise.resolve({ ok: true, json: async () => ({}) });
    }));

    terminalStore.reset();
  });

  it('executes full end-to-end lifecycle: auth -> create -> customize -> auto-save -> rehydrate', async () => {
    // 1. User login / register
    const testUser = { id: 'user_audit_1', email: 'audit_tester@tagaze.internal' };
    mockServerDb.users[testUser.id] = { ...testUser, characterIds: [] };

    terminalStore.setAuthSession(testUser, 'jwt_token_audit_999');
    expect(terminalStore.currentUser?.id).toBe('user_audit_1');
    expect(mockStorage['tagaze_auth_token']).toBe('jwt_token_audit_999');

    // 2. Create character in slot 0
    await terminalStore.createCharacterInSlot(0, 'human', 'commoner', '未知的冒險者', 'male');
    const createdId = terminalStore.character.id;
    expect(createdId).toBeDefined();

    // 3. Act 00 Node 2 & 3: Custom Name & Race
    terminalStore.setNameAndGender('夜刃', 'male');
    terminalStore.setRaceAndOrigin('human', 'commoner');
    await Promise.resolve();

    expect(terminalStore.character.name).toBe('夜刃');
    expect(mockServerDb.characters[createdId]?.name).toBe('夜刃');

    // 4. Progression & Auto-save (Act advancement, gear, skill)
    terminalStore.setCurrentStoryActId('act_10010_01');
    terminalStore.setStoryNodeIndex(2);
    terminalStore.learnSkill('SK10101');
    terminalStore.equipSkill('SK10101');
    await Promise.resolve();
    await Promise.resolve();

    // Verify server snapshot captured latest progression
    const serverChar = mockServerDb.characters[createdId];
    expect(serverChar).toBeDefined();
    expect(serverChar.name).toBe('夜刃');
    expect(serverChar.currentStoryNodeIndex).toBe(2);
    expect(serverChar.learnedSkills).toContain('SK10101');

    // 5. Simulate browser refresh with a fresh TerminalStore instance
    const freshStore = new TerminalStore();
    const rehydrated = await freshStore.autoRehydrateSession();

    expect(rehydrated).toBe(true);
    expect(freshStore.currentUser?.id).toBe('user_audit_1');
    expect(freshStore.authToken).toBe('jwt_token_audit_999');
    expect(freshStore.appScreen).toBe('character_select');

    // Verify slot 0 loaded the character cleanly
    const rehydratedSlot = freshStore.characterSlots[0];
    expect(rehydratedSlot).toBeDefined();
    expect(rehydratedSlot.character).not.toBeNull();
    expect(rehydratedSlot.character!.id).toBe(createdId);
    expect(rehydratedSlot.character!.name).toBe('夜刃');
    expect(rehydratedSlot.learnedSkills).toContain('SK10101');
  });
});
