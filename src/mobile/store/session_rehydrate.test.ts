import { describe, it, expect, beforeEach, vi } from 'vitest';
import { terminalStore } from './terminalStore';

describe('Session Rehydrate Suite', () => {
  const mockStorage: Record<string, string> = {};

  beforeEach(() => {
    for (const key in mockStorage) delete mockStorage[key];

    // Mock window.localStorage
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => mockStorage[k] || null,
        setItem: (k: string, v: string) => { mockStorage[k] = v; },
        removeItem: (k: string) => { delete mockStorage[k]; }
      },
      location: { origin: 'http://localhost:3000' }
    });

    terminalStore.reset();
  });

  it('saves session to localStorage on setAuthSession', () => {
    const user = { id: 'u_test_1', email: 'tester@tagaze.internal' };
    const token = 'token_abc_123';

    terminalStore.setAuthSession(user, token);

    expect(terminalStore.currentUser?.id).toBe('u_test_1');
    expect(terminalStore.authToken).toBe('token_abc_123');
    expect(mockStorage['tagaze_auth_user']).toBe(JSON.stringify(user));
    expect(mockStorage['tagaze_auth_token']).toBe('token_abc_123');
  });

  it('restores session from localStorage during autoRehydrateSession', async () => {
    const user = { id: 'u_test_2', email: 'tester2@tagaze.internal' };
    mockStorage['tagaze_auth_user'] = JSON.stringify(user);
    mockStorage['tagaze_auth_token'] = 'token_xyz_456';

    // Mock fetch for loadUserCharactersFromServer
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, characters: [] })
    }));

    const result = await terminalStore.autoRehydrateSession();

    expect(result).toBe(true);
    expect(terminalStore.currentUser?.id).toBe('u_test_2');
    expect(terminalStore.authToken).toBe('token_xyz_456');
    expect(terminalStore.appScreen).toBe('character_select');
  });

  it('clears storage on logout', () => {
    terminalStore.setAuthSession({ id: 'u1', email: 'a@b.c' }, 'tok');
    expect(mockStorage['tagaze_auth_user']).toBeDefined();

    terminalStore.logout();

    expect(terminalStore.currentUser).toBeNull();
    expect(terminalStore.authToken).toBe('');
    expect(mockStorage['tagaze_auth_user']).toBeUndefined();
    expect(mockStorage['tagaze_auth_token']).toBeUndefined();
    expect(terminalStore.appScreen).toBe('title');
  });
});
