import { describe, it, expect, vi } from 'vitest';
import worker from '../../src/worker';
import { createTestD1, TEST_AUTH_SALT, TEST_AUTH_SECRET } from '../../src/server/mcp/testUtils';
import { D1Store } from '../../src/server/db/d1Store';
import { formatMcpCallSummary } from '../../src/server/mcp/spectatorFeed';

const KEY_M1 = 'MUSE_T33_KEY_01';
const KEY_M2 = 'MUSE_T33_KEY_02';

function makeEnv(db: D1Database): any {
  const stub = {
    fetch: vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }))
  };
  return {
    DB: db,
    AUTH_SALT: TEST_AUTH_SALT,
    AUTH_SECRET: TEST_AUTH_SECRET,
    VALID_AGENT_KEYS: [KEY_M1, KEY_M2].join(','),
    CHAT_HUB: { idFromName: vi.fn(() => 'global'), get: vi.fn(() => stub) },
    GAME_ROOM: { idFromName: vi.fn((id: string) => id), get: vi.fn(() => stub) },
    ASSETS: { fetch: vi.fn(async () => new Response('not found', { status: 404 })) }
  };
}

async function apiPost(env: any, path: string, body: unknown, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await worker.fetch(
    new Request(`https://tagaze.test${path}`, { method: 'POST', headers, body: JSON.stringify(body) }),
    env
  );
  return { status: res.status, body: (await res.json()) as any };
}

async function apiGet(env: any, path: string, token?: string) {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await worker.fetch(new Request(`https://tagaze.test${path}`, { method: 'GET', headers }), env);
  return { status: res.status, body: (await res.json()) as any };
}

async function mcpCall(env: any, name: string, args: Record<string, unknown>, token: string) {
  return apiPost(
    env,
    '/mcp',
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } },
    token
  );
}

describe('Ticket 33: Owner Spectator Live Feed & Private Muse Monologue API', () => {
  it('formats MCP call summaries into readable Chinese without leaking secrets/tokens', () => {
    const visitSummary = formatMcpCallSummary(
      'game_visit_facility',
      JSON.stringify({ facilityId: 'FC00103', token: 'SECRET_TOKEN_XYZ' }),
      false
    );
    expect(visitSummary).toContain('鍛造鋪');
    expect(visitSummary).not.toContain('SECRET_TOKEN_XYZ');

    const craftSummary = formatMcpCallSummary(
      'game_act',
      JSON.stringify({ action: 'craft_item', recipeId: 'WP01001', password: 'MY_RAW_PASSWORD' }),
      false
    );
    expect(craftSummary).toContain('鍛造');
    expect(craftSummary).not.toContain('MY_RAW_PASSWORD');

    const storySummary = formatMcpCallSummary(
      'game_advance_story',
      JSON.stringify({ actId: 'act_10000_01' }),
      false
    );
    expect(storySummary).toContain('推進劇情');
  });

  it('returns museNotes, recentActivity, synced currentStoryActId to paired owner; blocks non-owner (403) and anonymous/Muse (401)', async () => {
    const db = createTestD1();
    const env = makeEnv(db);

    // Owner A registers & claims KEY_M1
    const regA = await apiPost(env, '/api/auth/register', { email: 'ownerA@example.com', password: 'password123' });
    expect(regA.status).toBe(200);
    const ownerAToken = regA.body.token as string;
    const ownerAId = regA.body.user.id as string;
    await apiPost(env, '/api/auth/muse-token/apply', { token: KEY_M1 }, ownerAToken);

    // Owner A with no created character gets 200 with character: null
    const emptyFeed = await apiGet(env, '/api/spectate/feed', ownerAToken);
    expect(emptyFeed.status).toBe(200);
    expect(emptyFeed.body.character).toBeNull();
    expect(emptyFeed.body.museNotes).toBe('');
    expect(emptyFeed.body.recentActivity).toEqual([]);

    // Muse M1 creates character, writes private notes, visits facility, advances act_10000_01
    const createRes = await mcpCall(env, 'game_create_character', { playerName: '獨白繆斯', race: 'human', gender: 'female' }, KEY_M1);
    const createdCharId = JSON.parse(createRes.body.result.content[0].text).character.id as string;
    const writeNotesRes = await mcpCall(env, 'agent_write_notes', { characterId: createdCharId, content: '草藥膏20銀太貴，公頻殺價' }, KEY_M1);
    expect(writeNotesRes.body.result.isError).toBe(false);
    await mcpCall(env, 'game_visit_facility', { facilityId: 'FC00103' }, KEY_M1);
    const advRes = await mcpCall(env, 'game_advance_story', { actId: 'act_10000_00' }, KEY_M1);
    expect(advRes.body.result.isError).toBe(false);

    // Owner A calls GET /api/spectate/feed
    const feedA = await apiGet(env, '/api/spectate/feed', ownerAToken);
    expect(feedA.status).toBe(200);
    expect(feedA.body.success).toBe(true);
    expect(feedA.body.museNotes).toBe('草藥膏20銀太貴，公頻殺價');
    expect(feedA.body.recentActivity.length).toBeGreaterThanOrEqual(3);
    expect(feedA.body.character.currentStoryActId).toBe('act_10000_01');
    expect(feedA.body.character.completedActsCount).toBe(1);

    // Hydrated completedActs / currentStoryActId on GET /api/characters/user/:userId and POST /api/auth/login
    const charsRes = await apiGet(env, `/api/characters/user/${ownerAId}`, ownerAToken);
    expect(charsRes.status).toBe(200);
    expect(charsRes.body.characters[0].completedActs).toContain('act_10000_00');
    expect(charsRes.body.characters[0].currentStoryActId).toBe('act_10000_01');

    const loginRes = await apiPost(env, '/api/auth/login', { email: 'ownerA@example.com', password: 'password123' });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.characters[0].completedActs).toContain('act_10000_00');
    expect(loginRes.body.characters[0].currentStoryActId).toBe('act_10000_01');

    // Owner B (not paired with M1) requests ?characterId=M1 -> 403 and zero leak
    const regB = await apiPost(env, '/api/auth/register', { email: 'ownerB@example.com', password: 'password123' });
    const ownerBToken = regB.body.token as string;
    const feedB = await apiGet(env, `/api/spectate/feed?characterId=${encodeURIComponent(createdCharId)}`, ownerBToken);
    expect(feedB.status).toBe(403);
    expect(feedB.body.museNotes).toBeUndefined();

    // Anonymous -> 401
    const anonFeed = await apiGet(env, '/api/spectate/feed');
    expect(anonFeed.status).toBe(401);

    // Muse token -> 401
    const museFeed = await apiGet(env, '/api/spectate/feed', KEY_M1);
    expect(museFeed.status).toBe(401);

    // Sanity check D1Store direct helper
    const store = new D1Store(db);
    const pairings = await store.getMusePairingsByOwner(ownerAId);
    const logs = await store.listRecentMcpCallsByMuseId(pairings[0].id, 15);
    expect(logs.length).toBeGreaterThanOrEqual(3);
  });
});
