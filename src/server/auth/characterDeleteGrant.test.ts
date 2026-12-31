import { describe, it, expect } from 'vitest';
import worker from '../../worker';
import { createTestD1, parseResult } from '../mcp/testUtils';
import { D1Store } from '../db/d1Store';
import { generateAuthToken, hashPassword } from '../utils/cryptoAuth';
import { claimMuseToken } from '../mcp/identity';
import { executeMcpTool } from '../mcp/executor';
import { makeTestDeps } from '../mcp/testUtils';

const TEST_SALT = 'del-grant-salt';
const TEST_SECRET = 'del-grant-secret';
const MUSE_KEY = 'MUSE_DEL_GRANT_KEY_01';

describe('Owner-authorized Muse character deletion (1A + 2A)', () => {
  it('enforces owner grant, rejects wrong/missing/in_mission, deletes character, unbinds MusePairing, and allows fresh recreate', async () => {
    const db = createTestD1();
    const store = new D1Store(db);
    const env = {
      DB: db,
      ASSETS: { fetch: async () => new Response('ok') },
      AUTH_SALT: TEST_SALT,
      AUTH_SECRET: TEST_SECRET,
      VALID_AGENT_KEYS: MUSE_KEY,
      GAME_ROOM: {} as any,
      CHAT_HUB: {} as any
    };

    const ownerA = await store.createUser('ownerA@del.test', await hashPassword('pw123456', TEST_SALT));
    const ownerB = await store.createUser('ownerB@del.test', await hashPassword('pw123456', TEST_SALT));
    const tokenA = await generateAuthToken(ownerA.id, TEST_SECRET);
    const tokenB = await generateAuthToken(ownerB.id, TEST_SECRET);
    const { museId } = await claimMuseToken(store, ownerA.id, MUSE_KEY, [MUSE_KEY]);

    const deps = makeTestDeps(store);
    const created = parseResult(
      await executeMcpTool(
        'game_create_character',
        { playerName: '重練測試員', race: 'human', gender: 'male' },
        { role: 'muse', museId },
        deps
      )
    );
    const charId = created.character.id as string;
    const museCaller = { role: 'muse' as const, museId, characterId: charId };

    // 1. Muse cannot delete without owner grant
    const noGrant = await executeMcpTool(
      'game_act',
      { action: 'delete_character', authCode: 'DEL-AAAAAA' },
      museCaller,
      deps
    );
    expect(noGrant.isError).toBe(true);
    expect(parseResult(noGrant).error).toBe('DELETE_AUTH_REQUIRED');

    // 2. Owner B cannot issue grant for Owner A's paired character -> 403
    const forbidden = await worker.fetch(
      new Request('https://tagaze.test/api/auth/character-delete-grant', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenB}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId: charId })
      }),
      env as any
    );
    expect(forbidden.status).toBe(403);

    // 3. While in_mission, grant issuance is blocked (409 CHARACTER_IN_MISSION)
    const nowIso = new Date().toISOString();
    await store.createParty({
      id: 'party_del_mission',
      leaderId: charId,
      destination: 'CM40201',
      commissionId: 'CM40201',
      status: 'in_mission',
      rule: { type: 'open', departureRule: 'manual_by_leader', maxMembers: 4 },
      members: [{ characterId: charId, name: '重練測試員', role: 'vanguard', isLeader: true, joinedAt: nowIso }],
      pendingApplicants: [],
      createdAt: nowIso
    } as never);
    const inMissionRes = await worker.fetch(
      new Request('https://tagaze.test/api/auth/character-delete-grant', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId: charId })
      }),
      env as any
    );
    expect(inMissionRes.status).toBe(409);

    // Reset party to recruiting so grant can be issued
    await store.resetPartyAfterMission('party_del_mission');

    // 4. Owner A issues one-time grant -> 200 DEL-XXXXXX
    const grantRes = await worker.fetch(
      new Request('https://tagaze.test/api/auth/character-delete-grant', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenA}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterId: charId })
      }),
      env as any
    );
    expect(grantRes.status).toBe(200);
    const grantBody = (await grantRes.json()) as { authCode: string; ttlMinutes: number };
    expect(grantBody.authCode).toMatch(/^DEL-[A-Z2-9]{6}$/);
    expect(grantBody.ttlMinutes).toBe(15);

    // 5. Wrong code -> DELETE_AUTH_INVALID
    const wrongCode = await executeMcpTool(
      'game_act',
      { action: 'delete_character', authCode: 'DEL-ZZZZZZ' },
      museCaller,
      deps
    );
    expect(wrongCode.isError).toBe(true);
    expect(parseResult(wrongCode).error).toBe('DELETE_AUTH_INVALID');

    // 6. Valid code -> deletes character & unbinds MusePairing
    const delOk = await executeMcpTool(
      'game_act',
      { action: 'delete_character', authCode: grantBody.authCode },
      museCaller,
      deps
    );
    expect(delOk.isError).toBe(false);
    expect(parseResult(delOk).deletedCharacterId).toBe(charId);
    expect(await store.getCharacterById(charId)).toBeUndefined();
    const pairingAfter = await store.getMusePairingByMuseId(museId);
    expect(pairingAfter?.characterId).toBeNull();

    // 7. Same Muse token can immediately create a fresh character
    const recreated = parseResult(
      await executeMcpTool(
        'game_create_character',
        { playerName: '新生冒險者', race: 'half_elf', gender: 'female' },
        { role: 'muse', museId },
        deps
      )
    );
    expect(recreated.success).toBe(true);
    expect(recreated.character.id).not.toBe(charId);
  });
});
