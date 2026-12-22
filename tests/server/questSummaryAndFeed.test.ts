import { describe, it, expect, vi } from 'vitest';
import worker from '../../src/worker';
import { createTestD1, TEST_AUTH_SALT, TEST_AUTH_SECRET } from '../../src/server/mcp/testUtils';
import { D1Store } from '../../src/server/db/d1Store';
import { buildQuestProgressSummary } from '../../src/domain/story/questSummary';

const KEY_M1 = 'MUSE_T35_KEY_01';
const KEY_M2 = 'MUSE_T35_KEY_02';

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

async function mcpCall(env: any, name: string, args: Record<string, unknown>, token?: string) {
  return apiPost(
    env,
    '/mcp',
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } },
    token
  );
}

describe('Ticket 35: Quest Progress Summary MCP & Spectator Feed Deduplication', () => {
  it('buildQuestProgressSummary computes mainQuest, majorChoices, and sideQuests deterministically', () => {
    const summary = buildQuestProgressSummary({
      completedActs: [
        'act_10000_00',
        'act_10000_01',
        'act_10000_02',
        'act_10000_03',
        'act_10000_04',
        'act_10000_05',
        'act_10106_01',
        'act_10102_01'
      ],
      currentStoryActId: 'act_10000_06',
      chosenChoices: { act_10030_02: 'stir_answer_call' }
    });

    expect(summary.mainQuest.completedCount).toBe(6);
    expect(summary.mainQuest.totalActs).toBeGreaterThanOrEqual(6);
    expect(summary.mainQuest.currentActId).toBe('act_10000_06');
    expect(summary.mainQuest.currentActTitle.length).toBeGreaterThan(0);
    expect(summary.mainQuest.completedTitles.length).toBe(6);
    expect(summary.mainQuest.majorChoices).toContainEqual({
      actId: 'act_10030_02',
      choice: 'stir_answer_call'
    });
    expect(summary.sideQuests.completedCount).toBe(1);
    expect(summary.sideQuests.completed).toContain('act_10106');
    expect(summary.sideQuests.active).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ questPrefix: 'act_10102', latestActId: 'act_10102_01' })
      ])
    );
  });

  it('exposes game_get_quest_summary to muse and paired owner, blocks anonymous and non-owner', async () => {
    const db = createTestD1();
    const env = makeEnv(db);
    const store = new D1Store(db);

    const regA = await apiPost(env, '/api/auth/register', { email: 'ownerA35@example.com', password: 'password123' });
    const ownerAToken = regA.body.token as string;
    await apiPost(env, '/api/auth/muse-token/apply', { token: KEY_M1 }, ownerAToken);

    // Before character creation -> NO_CHARACTER
    const noCharRes = await mcpCall(env, 'game_get_quest_summary', {}, ownerAToken);
    expect(noCharRes.body.result.isError).toBe(true);
    expect(noCharRes.body.result.content[0].text).toContain('NO_CHARACTER');

    // Muse creates character and completes acts 01..05 + major choice
    const createRes = await mcpCall(env, 'game_create_character', { playerName: '旅途紀錄者', race: 'human', gender: 'female' }, KEY_M1);
    const charId = JSON.parse(createRes.body.result.content[0].text).character.id as string;
    for (const actId of ['act_10000_01', 'act_10000_02', 'act_10000_03', 'act_10000_04', 'act_10000_05']) {
      await store.markActCompleted(charId, actId);
    }
    const stored = await store.getCharacterById(charId);
    expect(stored).toBeDefined();
    ((stored as any).flags ??= {}).chosen_choices = { act_10030_02: 'stir_answer_call' };
    await store.saveCharacter(stored!);

    // Muse call
    const museRes = await mcpCall(env, 'game_get_quest_summary', {}, KEY_M1);
    expect(museRes.body.result.isError).toBe(false);
    const museBody = JSON.parse(museRes.body.result.content[0].text);
    expect(museBody.success).toBe(true);
    expect(museBody.questSummary.mainQuest.completedCount).toBeGreaterThanOrEqual(5);
    expect(museBody.questSummary.mainQuest.majorChoices).toContainEqual({
      actId: 'act_10030_02',
      choice: 'stir_answer_call'
    });

    // Paired owner call (characterId omitted)
    const ownerRes = await mcpCall(env, 'game_get_quest_summary', {}, ownerAToken);
    expect(ownerRes.body.result.isError).toBe(false);
    const ownerBody = JSON.parse(ownerRes.body.result.content[0].text);
    expect(ownerBody.questSummary.mainQuest.completedCount).toBeGreaterThanOrEqual(5);
    expect(ownerBody.questSummary.mainQuest.majorChoices).toContainEqual({
      actId: 'act_10030_02',
      choice: 'stir_answer_call'
    });

    // Non-owner call -> PERMISSION_DENIED
    const regB = await apiPost(env, '/api/auth/register', { email: 'ownerB35@example.com', password: 'password123' });
    const ownerBToken = regB.body.token as string;
    const forbiddenRes = await mcpCall(env, 'game_get_quest_summary', { characterId: charId }, ownerBToken);
    expect(forbiddenRes.body.result.isError).toBe(true);
    expect(forbiddenRes.body.result.content[0].text).toContain('PERMISSION_DENIED');

    // Anonymous call -> rejected
    const anonRes = await mcpCall(env, 'game_get_quest_summary', { characterId: charId });
    expect(anonRes.body.result.isError).toBe(true);
  });

  it('filters read-only polling noise in /api/spectate/feed recentActivity and includes questSummary', async () => {
    const db = createTestD1();
    const env = makeEnv(db);
    const store = new D1Store(db);

    const regA = await apiPost(env, '/api/auth/register', { email: 'ownerFeed35@example.com', password: 'password123' });
    const ownerAToken = regA.body.token as string;
    const ownerAId = regA.body.user.id as string;
    await apiPost(env, '/api/auth/muse-token/apply', { token: KEY_M1 }, ownerAToken);

    await mcpCall(env, 'game_create_character', { playerName: '去噪測試者', race: 'human', gender: 'male' }, KEY_M1);
    const pairings = await store.getMusePairingsByOwner(ownerAId);
    const museId = pairings[0].id;

    // Insert 1 meaningful dispatch call followed by 5 consecutive game_look polling calls (newer timestamps)
    const baseMs = Date.now() + 10000;
    await store.insertMcpCallLog({
      id: 'log_dispatch_1',
      toolName: 'game_dispatch_mission',
      callerRef: museId,
      callerRole: 'muse',
      argsJson: JSON.stringify({ commissionId: 'CM40001' }),
      resultJson: '{}',
      isError: false,
      createdAt: new Date(baseMs).toISOString()
    });
    for (let i = 0; i < 5; i++) {
      await store.insertMcpCallLog({
        id: `log_look_${i}`,
        toolName: 'game_look',
        callerRef: museId,
        callerRole: 'muse',
        argsJson: '{}',
        resultJson: '{}',
        isError: false,
        createdAt: new Date(baseMs + (i + 1) * 1000).toISOString()
      });
    }

    const feed = await apiGet(env, '/api/spectate/feed', ownerAToken);
    expect(feed.status).toBe(200);
    expect(feed.body.questSummary).toBeDefined();
    expect(feed.body.questSummary.mainQuest).toBeDefined();
    expect(feed.body.recentActivity.length).toBeGreaterThan(0);
    expect(feed.body.recentActivity[0].tool).toBe('game_dispatch_mission');
    expect(feed.body.recentActivity.some((a: any) => a.tool === 'game_look')).toBe(false);
  });

  it('falls back to deduplicated read entries when zero meaningful actions exist', async () => {
    const db = createTestD1();
    const env = makeEnv(db);
    const store = new D1Store(db);

    const regA = await apiPost(env, '/api/auth/register', { email: 'ownerReadOnly35@example.com', password: 'password123' });
    const ownerAToken = regA.body.token as string;
    const ownerAId = regA.body.user.id as string;
    await apiPost(env, '/api/auth/muse-token/apply', { token: KEY_M2 }, ownerAToken);

    await mcpCall(env, 'game_create_character', { playerName: '純讀繆斯', race: 'human', gender: 'female' }, KEY_M2);
    const pairings = await store.getMusePairingsByOwner(ownerAId);
    const museId = pairings[0].id;
    await store.deleteMcpCallLogsBefore(new Date(Date.now() + 60_000).toISOString());

    const baseMs = Date.now() + 120_000;
    for (let i = 0; i < 4; i++) {
      await store.insertMcpCallLog({
        id: `ro_look_${i}`,
        toolName: 'game_look',
        callerRef: museId,
        callerRole: 'muse',
        argsJson: '{}',
        resultJson: '{}',
        isError: false,
        createdAt: new Date(baseMs + i * 1000).toISOString()
      });
    }

    const feed = await apiGet(env, '/api/spectate/feed', ownerAToken);
    expect(feed.status).toBe(200);
    expect(feed.body.recentActivity).toHaveLength(1);
    expect(feed.body.recentActivity[0].tool).toBe('game_look');
  });
});
