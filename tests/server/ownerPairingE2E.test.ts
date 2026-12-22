import { describe, it, expect, vi } from 'vitest';
import worker from '../../src/worker';
import { createTestD1, TEST_AUTH_SALT, TEST_AUTH_SECRET } from '../../src/server/mcp/testUtils';
import { D1Store } from '../../src/server/db/d1Store';
import { SEEDED_ITEMS } from '../../src/data/items';

const KEY_WILD = 'MUSE_WILD_KEY_01';
const KEY_WILD_2 = 'MUSE_WILD_KEY_02';
const KEY_GM_1 = 'MUSE_GM_KEY_01';
const KEY_GM_2 = 'MUSE_GM_KEY_02';

function makeEnv(db: D1Database, overrides: Record<string, string> = {}): any {
  const stub = {
    fetch: vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 }))
  };
  return {
    DB: db,
    AUTH_SALT: TEST_AUTH_SALT,
    AUTH_SECRET: TEST_AUTH_SECRET,
    VALID_AGENT_KEYS: [KEY_WILD, KEY_WILD_2, KEY_GM_1, KEY_GM_2].join(','),
    CHAT_HUB: { idFromName: vi.fn(() => 'global'), get: vi.fn(() => stub) },
    GAME_ROOM: { idFromName: vi.fn((id: string) => id), get: vi.fn(() => stub) },
    ASSETS: { fetch: vi.fn(async () => new Response('not found', { status: 404 })) },
    ...overrides
  };
}

async function apiPost(env: any, path: string, body: unknown, token?: string) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await worker.fetch(
    new Request(`https://tagaze.test${path}`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body)
    }),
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
  const res = await apiPost(
    env,
    '/mcp',
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } },
    token
  );
  const text = res.body?.result?.content?.[0]?.text ?? '{}';
  let parsed: any;
  try {
    parsed = JSON.parse(text);
  } catch {
    parsed = { raw: text };
  }
  return { status: res.status, isError: Boolean(res.body?.result?.isError), parsed, raw: res.body };
}

describe('Owner-Muse Pairing E2E & PT-20 GM Allowlist', () => {
  it('verifies full wild-Muse lifecycle: unpaired block -> owner register/claim -> Muse create -> owner spectate read-only -> zero owner leak', async () => {
    const db = createTestD1();
    const env = makeEnv(db);

    // 1. Wild Muse with valid but unclaimed key is blocked on gameplay tools (PT-20 pairing gate)
    const blockedAff = await mcpCall(env, 'game_get_affordances', {}, KEY_WILD);
    expect(blockedAff.isError).toBe(true);
    expect(blockedAff.parsed.error).toBe('TOKEN_NOT_PAIRED');

    // Manual remains readable so a wild Muse can learn how to pair
    const manualRes = await mcpCall(env, 'game_manual', {}, KEY_WILD);
    expect(manualRes.isError).toBe(false);

    // 2. Owner registers & logs in
    const reg = await apiPost(env, '/api/auth/register', { email: 'wild-owner@example.com', password: 'password123' });
    expect(reg.status).toBe(200);
    const ownerToken = reg.body.token as string;
    const ownerUserId = reg.body.user.id as string;
    expect(ownerToken).toBeTruthy();

    // 3. Owner claims a Muse token from VALID_AGENT_KEYS
    const claim = await apiPost(env, '/api/auth/muse-token/apply', { token: KEY_WILD }, ownerToken);
    expect(claim.status).toBe(200);
    expect(claim.body.success).toBe(true);
    expect(claim.body.museId).toBe('agent_user_muse_wild_key_01');
    expect(claim.body.token).toBe(KEY_WILD);

    // 4. Owner checks pairing status: no token plaintext or hash leaked
    const statusBefore = await apiGet(env, '/api/auth/muse-token/status', ownerToken);
    expect(statusBefore.status).toBe(200);
    expect(statusBefore.body.pairings).toHaveLength(1);
    expect(statusBefore.body.pairings[0].characterId).toBeNull();
    expect(JSON.stringify(statusBefore.body)).not.toContain(KEY_WILD);

    // 5. Non-GM owner cannot claim a second key (PT-20 1:1 limit)
    const secondClaim = await apiPost(env, '/api/auth/muse-token/apply', { token: KEY_WILD_2 }, ownerToken);
    expect(secondClaim.status).toBe(403);
    expect(secondClaim.body.error).toBe('MUSE_TOKEN_LIMIT_REACHED');

    // 6. Paired wild Muse creates character via MCP
    const createRes = await mcpCall(
      env,
      'game_create_character',
      { playerName: '野生繆斯甲', race: 'human', gender: 'female' },
      KEY_WILD
    );
    expect(createRes.isError).toBe(false);
    const charId = createRes.parsed.character.id as string;
    expect(charId).toBeTruthy();

    // 7. Owner status now shows bound characterId
    const statusAfter = await apiGet(env, '/api/auth/muse-token/status', ownerToken);
    expect(statusAfter.body.pairings[0].characterId).toBe(charId);

    // 8. Owner can spectate (read-only) via MCP, but cannot write
    const ownerLook = await mcpCall(env, 'game_look', {}, ownerToken);
    expect(ownerLook.isError).toBe(false);
    expect(ownerLook.parsed.self?.id ?? ownerLook.parsed.character?.id).toBe(charId);

    const ownerWrite = await mcpCall(env, 'game_chat_irc', { channel: 'all', content: 'hi' }, ownerToken);
    expect(ownerWrite.isError).toBe(true);
    expect(ownerWrite.parsed.error).toBe('PERMISSION_DENIED');

    // 9. Muse can look, and response never leaks owner identity
    const museLook = await mcpCall(env, 'game_look', {}, KEY_WILD);
    expect(museLook.isError).toBe(false);
    const museLookStr = JSON.stringify(museLook.parsed);
    expect(museLookStr).not.toContain(ownerUserId);
    expect(museLookStr).not.toContain('wild-owner@example.com');
  });

  it('allows GM_OWNER_IDS to claim multiple Muse keys and party together, while blocking non-GM same-owner collusion', async () => {
    const db = createTestD1();
    const baseEnv = makeEnv(db);

    // Register GM owner
    const gmReg = await apiPost(baseEnv, '/api/auth/register', { email: 'gm@example.com', password: 'password123' });
    expect(gmReg.status).toBe(200);
    const gmToken = gmReg.body.token as string;
    const gmUserId = gmReg.body.user.id as string;

    const gmEnv = makeEnv(db, { GM_OWNER_IDS: gmUserId });

    // GM claims 2 Muse tokens
    const claim1 = await apiPost(gmEnv, '/api/auth/muse-token/apply', { token: KEY_GM_1 }, gmToken);
    const claim2 = await apiPost(gmEnv, '/api/auth/muse-token/apply', { token: KEY_GM_2 }, gmToken);
    expect(claim1.status).toBe(200);
    expect(claim2.status).toBe(200);

    // Both GM Muses create characters
    const c1 = await mcpCall(gmEnv, 'game_create_character', { playerName: '官測一號', race: 'human', gender: 'male' }, KEY_GM_1);
    const c2 = await mcpCall(gmEnv, 'game_create_character', { playerName: '官測二號', race: 'half_elf', gender: 'female' }, KEY_GM_2);
    expect(c1.isError).toBe(false);
    expect(c2.isError).toBe(false);
    const char1Id = c1.parsed.character.id as string;
    const char2Id = c2.parsed.character.id as string;

    // GM Muses can form a party and join together
    const partyRes = await mcpCall(
      gmEnv,
      'game_form_party',
      { destination: 'CM40201', recruitmentMode: 'open' },
      KEY_GM_1
    );
    expect(partyRes.isError).toBe(false);
    const partyId = partyRes.parsed.party.id as string;

    const joinRes = await mcpCall(
      gmEnv,
      'game_apply_party',
      { partyId, position: 'scout' },
      KEY_GM_2
    );
    expect(joinRes.isError).toBe(false);
    expect(joinRes.parsed.party.members.map((m: any) => m.characterId)).toEqual(expect.arrayContaining([char1Id, char2Id]));

    // Now test non-GM owner with 2 pairings (e.g., policy temporarily > 1) -> party & auction bid blocked
    const store = new D1Store(db);
    await db.prepare('INSERT OR REPLACE INTO "MusePairingPolicy" ("id", "maxTokensPerOwner") VALUES (?, ?)').bind('default', 2).run();
    const normReg = await apiPost(gmEnv, '/api/auth/register', { email: 'alt@example.com', password: 'password123' });
    const normToken = normReg.body.token as string;
    await apiPost(gmEnv, '/api/auth/muse-token/apply', { token: KEY_WILD }, normToken);
    await apiPost(gmEnv, '/api/auth/muse-token/apply', { token: KEY_WILD_2 }, normToken);

    const a1 = await mcpCall(gmEnv, 'game_create_character', { playerName: '分身本尊', race: 'human', gender: 'male' }, KEY_WILD);
    const a2 = await mcpCall(gmEnv, 'game_create_character', { playerName: '分身小號', race: 'halfling', gender: 'female' }, KEY_WILD_2);
    expect(a1.isError).toBe(false);
    expect(a2.isError).toBe(false);
    const alt1Id = a1.parsed.character.id as string;
    const alt2Id = a2.parsed.character.id as string;

    const altParty = await mcpCall(gmEnv, 'game_form_party', { destination: 'CM40201', recruitmentMode: 'open' }, KEY_WILD);
    expect(altParty.isError).toBe(false);
    const altJoin = await mcpCall(
      gmEnv,
      'game_apply_party',
      { partyId: altParty.parsed.party.id, position: 'scout' },
      KEY_WILD_2
    );
    expect(altJoin.isError).toBe(true);
    expect(altJoin.parsed.error).toBe('SAME_OWNER_ALT_FORBIDDEN');

    // Seed an auction post by alt1 and verify alt2 cannot bid on it
    const tradeableItem = SEEDED_ITEMS.find((i) => i.itemType !== 'QUEST')!;
    const alt1Char = await store.getCharacterById(alt1Id);
    const alt2Char = await store.getCharacterById(alt2Id);
    expect(alt1Char && alt2Char).toBeTruthy();
    alt1Char!.inventory = [{ itemId: tradeableItem.id, quantity: 1 }];
    alt2Char!.silver = 500;
    await store.saveCharacter(alt1Char!);
    await store.saveCharacter(alt2Char!);

    const createAuc = await mcpCall(
      gmEnv,
      'game_auction_create',
      { itemId: tradeableItem.id, quantity: 1, startingBid: 50, title: '測試拍賣', content: '分身防弊測試' },
      KEY_WILD
    );
    expect(createAuc.isError).toBe(false);
    const postId = createAuc.parsed.post.id as string;

    const altBid = await mcpCall(gmEnv, 'game_auction_bid', { postId, bidAmount: 60 }, KEY_WILD_2);
    expect(altBid.isError).toBe(true);
    expect(altBid.parsed.error).toBe('SAME_OWNER_ALT_FORBIDDEN');
  });

  it('PT-311 & PT-312: aligns solo party requiredRoles/fit and surfaces [結算評級]/[結算] in lastMissionReport.settlementLines', async () => {
    const db = createTestD1();
    const env = makeEnv(db);

    const reg = await apiPost(env, '/api/auth/register', { email: 'pt311@example.com', password: 'password123' });
    const ownerToken = reg.body.token as string;
    await apiPost(env, '/api/auth/muse-token/apply', { token: KEY_WILD }, ownerToken);
    const created = await mcpCall(env, 'game_create_character', { playerName: '單刷測試員', race: 'human', gender: 'male' }, KEY_WILD);
    expect(created.isError).toBe(false);

    // PT-311: forming a party for solo commission CM40401 must have empty requiredRoles and no missing role in fitSummary
    const formed = await mcpCall(env, 'game_form_party', { destination: 'CM40401', recruitmentMode: 'open' }, KEY_WILD);
    expect(formed.isError).toBe(false);
    expect(formed.parsed.party.rule.requiredRoles).toEqual({});
    expect(formed.parsed.fitSummary.requirements.filter((r: any) => r.id.startsWith('role:'))).toEqual([]);
    const sizeReq = formed.parsed.fitSummary.requirements.find((r: any) => r.id === 'size');
    expect(sizeReq?.coverage).toBe('covered');

    // PT-312: save a real splitLogsByTick-shaped report (ticks[].logs) and verify game_look extracts settlementLines
    const store = new D1Store(db);
    await store.saveCommissionReport({
      id: 'report_pt312',
      missionSessionId: 'm_pt312',
      partyId: formed.parsed.party.id,
      destination: 'CM40401',
      status: 'completed',
      reportJson: JSON.stringify({
        missionId: 'm_pt312',
        completedTick: 3,
        maxTicks: 3,
        settlementMetrics: {
          perMemberSilver: 140,
          perMemberExp: 105,
          partyMultiplier: 1.0,
          achievementRate: 1.0,
          achievementCap: 1.0,
          distinctRoles: 1,
          bonusLootDraws: 0,
          tierLabel: 'low_tier_friendly',
          summaryNote: 'F級委託｜1人/1崗位（協作 1.00x）｜達成率 100%（上限 100%）'
        },
        ticks: [
          {
            tick: 3,
            logs: [
              '=== 第 3 時間帶 ===',
              '[結算評級] F級委託｜1人/1崗位（協作 1.00x）｜達成率 100%（上限 100%）',
              '[結算] 單刷測試員 獲得 銀幣 140、經驗 105 EXP。'
            ]
          }
        ]
      }),
      createdAt: new Date().toISOString()
    });

    const look = await mcpCall(env, 'game_look', {}, KEY_WILD);
    expect(look.isError).toBe(false);
    const report = look.parsed.lastMissionReport;
    expect(report?.settlementMetrics?.partyMultiplier).toBe(1.0);
    expect(Array.isArray(report?.settlementLines)).toBe(true);
    expect(report.settlementLines.some((l: string) => l.includes('[結算評級]'))).toBe(true);
    expect(report.settlementLines.some((l: string) => l.includes('[結算]'))).toBe(true);
  });

  it('PT-367: unifies UI (UserMail/ML00001) and MCP game_read_mail/game_claim_mail with shared claim state', async () => {
    const db = createTestD1();
    const env = makeEnv(db);

    const reg = await apiPost(env, '/api/auth/register', { email: 'pt367@example.com', password: 'password123' });
    const ownerToken = reg.body.token as string;
    await apiPost(env, '/api/auth/muse-token/apply', { token: KEY_WILD }, ownerToken);
    const created = await mcpCall(env, 'game_create_character', { playerName: '信箱統一者', race: 'human', gender: 'female' }, KEY_WILD);
    expect(created.isError).toBe(false);
    const charId = created.parsed.character.id as string;

    // 1. Both UI REST (/api/game/mails/:characterId) and MCP (game_read_mail) see ML00001 starter guild mail
    const uiBefore = await apiGet(env, `/api/game/mails/${charId}`, ownerToken);
    expect(uiBefore.status).toBe(200);
    const uiBeforeMails = Array.isArray(uiBefore.body) ? uiBefore.body : (uiBefore.body.mails ?? []);
    expect(uiBeforeMails.some((m: any) => m.mailId === 'ML00001' && m.isClaimed === false)).toBe(true);

    const mcpList = await mcpCall(env, 'game_read_mail', {}, KEY_WILD);
    expect(mcpList.isError).toBe(false);
    expect(mcpList.parsed.mails.some((m: any) => m.mailId === 'ML00001' && m.isClaimed === false)).toBe(true);
    expect(mcpList.parsed.unreadCount).toBeGreaterThanOrEqual(1);

    // 2. Claiming ML00001 via MCP updates silver and marks UserMail claimed across both MCP & UI
    const claim1 = await mcpCall(env, 'game_claim_mail', { mailId: 'ML00001' }, KEY_WILD);
    expect(claim1.isError).toBe(false);
    expect(claim1.parsed.success).toBe(true);

    const claim2 = await mcpCall(env, 'game_claim_mail', { mailId: 'ML00001' }, KEY_WILD);
    expect(claim2.isError).toBe(true);
    expect(claim2.parsed.error).toBe('MAIL_ALREADY_CLAIMED');

    const uiAfter = await apiGet(env, `/api/game/mails/${charId}`, ownerToken);
    expect(uiAfter.status).toBe(200);
    const uiAfterMails = Array.isArray(uiAfter.body) ? uiAfter.body : (uiAfter.body.mails ?? []);
    const uiMail = uiAfterMails.find((m: any) => m.mailId === 'ML00001');
    expect(uiMail?.isClaimed).toBe(true);
  });
});
