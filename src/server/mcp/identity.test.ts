import { describe, it, expect } from 'vitest';
import { createTestStore, TEST_AUTH_SALT, TEST_AUTH_SECRET } from './testUtils';
import { hashPassword, verifyAuthToken, generateAuthToken } from '../utils/cryptoAuth';
import {
  museIdForAgentKey,
  sha256Hex,
  parseBearerToken,
  resolveMcpCaller,
  claimMuseToken,
  describeOwnerPairings
} from './identity';

const TEST_KEY = 'MUSE_TEST_KEY_ALPHA';
const TEST_KEY_2 = 'MUSE_TEST_KEY_BETA';

describe('MCP identity model (Step 8)', () => {
  it('should derive the same muse_id as agent-login from an env key', () => {
    expect(museIdForAgentKey('MUSE_TEST_KEY_ALPHA')).toBe('agent_user_muse_test_key_alpha');
    expect(museIdForAgentKey('AGENT_TAGAZE_DEMO_2026')).toBe('agent_user_agent_tagaze_demo_2026');
  });

  it('should hash tokens deterministically with SHA-256', async () => {
    const a = await sha256Hex(TEST_KEY);
    const b = await sha256Hex(TEST_KEY);
    expect(a).toBe(b);
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(await sha256Hex(TEST_KEY_2)).not.toBe(a);
  });

  it('should parse Bearer tokens and bare tokens', () => {
    expect(parseBearerToken('Bearer abc123')).toBe('abc123');
    expect(parseBearerToken('abc123')).toBe('abc123');
    expect(parseBearerToken(null)).toBe(null);
    expect(parseBearerToken('')).toBe(null);
  });

  it('should claim a token for an owner, enforce one-per-owner policy and uniqueness', async () => {
    const store = createTestStore();
    const owner = await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId, token } = await claimMuseToken(store, owner.id, TEST_KEY, [TEST_KEY, TEST_KEY_2]);
    expect(museId).toBe('agent_user_muse_test_key_alpha');
    expect(token).toBe(TEST_KEY);

    // 同一把 key 不可被第二位主人認領。
    const owner2 = await store.createUser('owner2@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    await expect(claimMuseToken(store, owner2.id, TEST_KEY, [TEST_KEY, TEST_KEY_2])).rejects.toThrow('TOKEN_ALREADY_CLAIMED');
    // 不在 env key 池內的 token 不可認領。
    await expect(claimMuseToken(store, owner2.id, 'NOT_A_KEY', [TEST_KEY, TEST_KEY_2])).rejects.toThrow('TOKEN_NOT_IN_POOL');
    // 同一主人已達 policy 上限（預設 1），第二把 key 也不可認領。
    await expect(claimMuseToken(store, owner.id, TEST_KEY_2, [TEST_KEY, TEST_KEY_2])).rejects.toThrow('MUSE_TOKEN_LIMIT_REACHED');
  });

  it('should resolve muse / owner / anonymous callers from the Authorization header', async () => {
    const store = createTestStore();
    const owner = await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    await claimMuseToken(store, owner.id, TEST_KEY, [TEST_KEY]);
    const ownerToken = await generateAuthToken(owner.id, TEST_AUTH_SECRET);

    const muse = await resolveMcpCaller(`Bearer ${TEST_KEY}`, {
      validAgentKeys: [TEST_KEY],
      store,
      verifyOwnerToken: (token) => verifyAuthToken(token, TEST_AUTH_SECRET)
    });
    expect(muse.role).toBe('muse');
    expect(muse.museId).toBe('agent_user_muse_test_key_alpha');

    const ownerCaller = await resolveMcpCaller(`Bearer ${ownerToken}`, {
      validAgentKeys: [TEST_KEY],
      store,
      verifyOwnerToken: (token) => verifyAuthToken(token, TEST_AUTH_SECRET)
    });
    expect(ownerCaller.role).toBe('owner');
    expect(ownerCaller.ownerUserId).toBe(owner.id);

    const anon = await resolveMcpCaller(undefined, {
      validAgentKeys: [TEST_KEY],
      store,
      verifyOwnerToken: (token) => verifyAuthToken(token, TEST_AUTH_SECRET)
    });
    expect(anon.role).toBe('anonymous');

    const bad = await resolveMcpCaller('Bearer nope', {
      validAgentKeys: [TEST_KEY],
      store,
      verifyOwnerToken: (token) => verifyAuthToken(token, TEST_AUTH_SECRET)
    });
    expect(bad.role).toBe('anonymous');
  });

  it('should describe owner pairings without leaking token material', async () => {
    const store = createTestStore();
    const owner = await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    await claimMuseToken(store, owner.id, TEST_KEY, [TEST_KEY]);
    const desc = await describeOwnerPairings(store, owner.id);
    expect(desc.length).toBe(1);
    expect(desc[0].museId).toBe('agent_user_muse_test_key_alpha');
    expect(desc[0].characterId).toBe(null);
    expect(JSON.stringify(desc)).not.toContain(TEST_KEY);
  });
});
