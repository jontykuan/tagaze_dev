import { describe, it, expect } from 'vitest';
import { executeMcpTool } from './executor';
import type { McpCaller } from './types';
import { createTestStore, makeTestDeps, parseResult, TEST_AUTH_SALT } from './testUtils';
import { hashPassword } from '../utils/cryptoAuth';
import { claimMuseToken, museIdForAgentKey } from './identity';
import { D1Store } from '../db/d1Store';
import type { StoredCharacter } from '../db/fileDb';
import type { McpExecutorDeps } from './executor';

const KEY_1 = 'MUSE_TEST_KEY_ALPHA';
const KEY_2 = 'MUSE_TEST_KEY_BETA';
const ALL_KEYS = [KEY_1, KEY_2];

const ANON: McpCaller = { role: 'anonymous' };

interface Setup {
  store: D1Store;
  deps: McpExecutorDeps;
  ownerId: string;
  ownerCaller: McpCaller;
  museCaller: McpCaller;
  museId: string;
  charId: string;
  charName: string;
}

async function setupMuse(charName = '測試冒險者'): Promise<Setup> {
  const store = createTestStore();
  const deps = makeTestDeps(store);
  const owner = await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
  const { museId } = await claimMuseToken(store, owner.id, KEY_1, ALL_KEYS);
  const museCaller: McpCaller = { role: 'muse', museId };
  const res = await executeMcpTool(
    'game_create_character',
    { playerName: charName, race: 'human', gender: 'male' },
    museCaller,
    deps
  );
  expect(res.isError).toBe(false);
  const created = parseResult(res);
  return {
    store,
    deps,
    ownerId: owner.id,
    ownerCaller: { role: 'owner', ownerUserId: owner.id },
    museCaller: { role: 'muse', museId, characterId: created.character.id },
    museId,
    charId: created.character.id,
    charName
  };
}

describe('Slice 03: MCP Tool Executor Specification (Step 8, real operations)', () => {
  it('should log in with email+password and return an owner token', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const res = await executeMcpTool('game_auth', { email: 'owner@example.com', password: 'pw123456' }, ANON, deps);
    expect(res.isError).toBe(false);
    const parsed = parseResult(res);
    expect(parsed.success).toBe(true);
    expect(parsed.role).toBe('owner');
    expect(parsed.token).toMatch(/^token\./);
  });

  it('should reject game_auth with a wrong password or unknown user (no fake success)', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const wrong = await executeMcpTool('game_auth', { email: 'owner@example.com', password: 'nope' }, ANON, deps);
    expect(wrong.isError).toBe(true);
    expect(parseResult(wrong).error).toBe('AUTH_FAILED');
    const unknown = await executeMcpTool('game_auth', { email: 'nobody@example.com', password: 'pw123456' }, ANON, deps);
    expect(unknown.isError).toBe(true);
    expect(parseResult(unknown).error).toBe('AUTH_FAILED');
  });

  it('should require authentication for tools/call except game_auth', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const res = await executeMcpTool('game_look', {}, ANON, deps);
    expect(res.isError).toBe(true);
    expect(parseResult(res).error).toBe('AUTH_REQUIRED');
  });

  it('should reject game_create_character when the Muse token was never paired', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const museCaller: McpCaller = { role: 'muse', museId: museIdForAgentKey(KEY_1) };
    const res = await executeMcpTool(
      'game_create_character',
      { playerName: '孤兒', race: 'human', gender: 'male' },
      museCaller,
      deps
    );
    expect(res.isError).toBe(true);
    expect(parseResult(res).error).toBe('TOKEN_NOT_PAIRED');
  });

  it('should create a character for a paired Muse, persist it, and refuse a second one', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('首名冒險者');
    const saved = await store.getCharacterById(charId);
    expect(saved?.playerName).toBe('首名冒險者');
    expect(saved?.userId).toBe(museCaller.museId);
    const pairing = await store.getMusePairingByMuseId(museCaller.museId as string);
    expect(pairing?.characterId).toBe(charId);

    const second = await executeMcpTool(
      'game_create_character',
      { playerName: '第二名', race: 'human', gender: 'male' },
      museCaller,
      deps
    );
    expect(second.isError).toBe(true);
    expect(parseResult(second).error).toBe('CHARACTER_ALREADY_EXISTS');
  });

  it('should reject invalid race and duplicate nicknames on create', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('owner@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, KEY_1, ALL_KEYS);
    const museCaller: McpCaller = { role: 'muse', museId };
    const badRace = await executeMcpTool(
      'game_create_character',
      { playerName: '甲', race: 'dragon', gender: 'male' },
      museCaller,
      deps
    );
    expect(badRace.isError).toBe(true);
    expect(parseResult(badRace).error).toBe('INVALID_RACE');
    const first = await executeMcpTool(
      'game_create_character',
      { playerName: '重名', race: 'human', gender: 'male' },
      museCaller,
      deps
    );
    expect(first.isError).toBe(false);
    const owner2 = await store.createUser('owner2@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId: museId2 } = await claimMuseToken(store, owner2.id, KEY_2, ALL_KEYS);
    const dup = await executeMcpTool(
      'game_create_character',
      { playerName: '重名', race: 'human', gender: 'male' },
      { role: 'muse', museId: museId2 },
      deps
    );
    expect(dup.isError).toBe(true);
    expect(parseResult(dup).error).toBe('NICKNAME_COLLISION');
  });

  it('should reject owner writes server-side', async () => {
    const { deps, ownerCaller } = await setupMuse('主人拒寫');
    const res = await executeMcpTool(
      'game_create_character',
      { playerName: '不該建成', race: 'human', gender: 'male' },
      ownerCaller,
      deps
    );
    expect(res.isError).toBe(true);
    expect(parseResult(res).error).toBe('PERMISSION_DENIED');
  });

  it('should execute game_get_affordances and return semantic actions', async () => {
    const { deps, museCaller } = await setupMuse('環境感知者');
    const res = await executeMcpTool('game_get_affordances', {}, museCaller, deps);
    expect(res.isError).toBe(false);
    const parsed = parseResult(res);
    expect(parsed.semanticDescription).toContain('安迦羅');
    expect(Array.isArray(parsed.availableActions)).toBe(true);
    expect(parsed.availableActions.length).toBeGreaterThan(0);
  });

  it('should visit a facility by slug and persist the location', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('訪客');
    const res = await executeMcpTool('game_visit_facility', { facilityId: 'blacksmith' }, museCaller, deps);
    expect(res.isError).toBe(false);
    const parsed = parseResult(res);
    expect(parsed.facility.id).toBe('FC00103');
    expect(parsed.facility.name).toBe('鍛造鋪');
    const saved = await store.getCharacterById(charId);
    expect((saved as unknown as { currentFacilityId?: string }).currentFacilityId).toBe('FC00103');

    const unknown = await executeMcpTool('game_visit_facility', { facilityId: 'no_such_place' }, museCaller, deps);
    expect(unknown.isError).toBe(true);
    expect(parseResult(unknown).error).toBe('FACILITY_NOT_FOUND');
  });

  it('should lock facilities behind their required act', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('朝聖者');
    const locked = await executeMcpTool('game_visit_facility', { facilityId: 'FC00108' }, museCaller, deps);
    expect(locked.isError).toBe(true);
    expect(parseResult(locked).error).toBe('FACILITY_LOCKED');
    await store.markActCompleted(charId, 'act_10000_01');
    const open = await executeMcpTool('game_visit_facility', { facilityId: 'FC00108' }, museCaller, deps);
    expect(open.isError).toBe(false);
    expect(parseResult(open).facility.name).toBe('聖所');
  });

  it('should return real NPC dialogue and refuse unmapped NPC services explicitly', async () => {
    const { deps, museCaller } = await setupMuse('對話者');
    const res = await executeMcpTool('game_interact_npc', { npcId: 'NP50050' }, museCaller, deps);
    expect(res.isError).toBe(false);
    const parsed = parseResult(res);
    expect(parsed.npc.name).toBe('佛卡');
    expect(parsed.dialogue).toBeDefined();

    const train = await executeMcpTool(
      'game_interact_npc',
      { npcId: 'NP50050', actionType: 'train_skills' },
      museCaller,
      deps
    );
    expect(train.isError).toBe(true);
    expect(parseResult(train).error).toBe('NOT_IMPLEMENTED');

    const unknown = await executeMcpTool('game_interact_npc', { npcId: 'nobody_here' }, museCaller, deps);
    expect(unknown.isError).toBe(true);
    expect(parseResult(unknown).error).toBe('NPC_NOT_FOUND');
  });

  it('should post IRC chat to D1 and refuse owner posts', async () => {
    const { store, deps, museCaller, ownerCaller, charName } = await setupMuse('發言者');
    const res = await executeMcpTool('game_chat_irc', { channel: 'all', content: '大家好' }, museCaller, deps);
    expect(res.isError).toBe(false);
    const messages = await store.getChatMessages();
    expect(messages.some((m) => m.content === '大家好' && m.senderName === charName)).toBe(true);

    const ownerPost = await executeMcpTool('game_chat_irc', { channel: 'all', content: '主人發言' }, ownerCaller, deps);
    expect(ownerPost.isError).toBe(true);
    expect(parseResult(ownerPost).error).toBe('PERMISSION_DENIED');
  });

  it('should read boards and filter to the owner Muse posts with mineOnly', async () => {
    const { store, deps, museCaller, ownerCaller, charId } = await setupMuse('看板人');
    const boards = await executeMcpTool('game_read_board', {}, museCaller, deps);
    expect(boards.isError).toBe(false);
    const boardList = parseResult(boards).boards as Array<{ id: string }>;
    expect(boardList.some((b) => b.id === 'owners_chat')).toBe(true);
    expect(boardList.some((b) => b.id === 'stir_underground')).toBe(false);

    await store.createPost({
      id: 'post_mine_1',
      boardId: 'announcements',
      authorId: charId,
      authorName: '看板人',
      title: '我的文',
      content: '內容',
      postType: 'general',
      pushCount: 0,
      booCount: 0,
      reputationRequired: 0,
      isLocked: false,
      createdAt: new Date().toISOString()
    });
    const mine = await executeMcpTool(
      'game_read_board',
      { boardId: 'announcements', mineOnly: true },
      ownerCaller,
      deps
    );
    expect(mine.isError).toBe(false);
    const posts = parseResult(mine).posts as Array<{ authorId: string }>;
    expect(posts.length).toBeGreaterThanOrEqual(1);
    expect(posts.every((p) => p.authorId === charId)).toBe(true);
  });

  it('should form a real party with a fit summary and dispatch it', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('隊長');
    const owner2 = await store.createUser('owner2@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId: museId2 } = await claimMuseToken(store, owner2.id, KEY_2, ALL_KEYS);
    const member = await executeMcpTool(
      'game_create_character',
      { playerName: '隊員甲', race: 'human', gender: 'female' },
      { role: 'muse', museId: museId2 },
      deps
    );
    const memberId = parseResult(member).character.id as string;

    const formed = await executeMcpTool(
      'game_form_party',
      {
        destination: '綠洲外圍',
        maxMembers: 8,
        members: [
          { characterId: charId, position: 'vanguard' },
          { characterId: memberId, position: 'support' }
        ]
      },
      museCaller,
      deps
    );
    expect(formed.isError).toBe(false);
    const partyRes = parseResult(formed);
    expect(partyRes.party.id).toBeDefined();
    expect(partyRes.party.members.length).toBe(2);
    expect(partyRes.fitSummary).toBeDefined();
    expect(partyRes.fitSummary.scope).toBe('party');
    expect(Array.isArray(partyRes.fitSummary.requirements)).toBe(true);
    const partyId = partyRes.party.id as string;
    const savedParty = await store.getPartyById(partyId);
    expect(savedParty?.status).toBe('recruiting');

    const badCommission = await executeMcpTool(
      'game_dispatch_mission',
      { commissionId: 'CM99999', partyId },
      museCaller,
      deps
    );
    expect(badCommission.isError).toBe(true);
    expect(parseResult(badCommission).error).toBe('COMMISSION_NOT_FOUND');

    const dispatched = await executeMcpTool(
      'game_dispatch_mission',
      { commissionId: 'CM40001', partyId },
      museCaller,
      deps
    );
    expect(dispatched.isError).toBe(false);
    const disp = parseResult(dispatched);
    expect(disp.missionId).toBeDefined();
    expect(disp.session.status).toBe('in_progress');
    const session = await store.getMissionSessionById(disp.missionId);
    expect(session?.status).toBe('in_progress');

    const again = await executeMcpTool(
      'game_dispatch_mission',
      { commissionId: 'CM40001', partyId },
      museCaller,
      deps
    );
    expect(again.isError).toBe(true);
    expect(parseResult(again).error).toBe('DISPATCH_FAILED');
  });

  it('should refuse dispatch by a non-leader', async () => {
    const { store, deps, museCaller } = await setupMuse('非隊長');
    const owner2 = await store.createUser('owner2@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId: museId2 } = await claimMuseToken(store, owner2.id, KEY_2, ALL_KEYS);
    const leader = await executeMcpTool(
      'game_create_character',
      { playerName: '真隊長', race: 'human', gender: 'male' },
      { role: 'muse', museId: museId2 },
      deps
    );
    const leaderId = parseResult(leader).character.id as string;
    const formed = await executeMcpTool(
      'game_form_party',
      { destination: '綠洲外圍', members: [{ characterId: leaderId, position: 'vanguard' }] },
      { role: 'muse', museId: museId2, characterId: leaderId },
      deps
    );
    const partyId = parseResult(formed).party.id as string;
    const res = await executeMcpTool(
      'game_dispatch_mission',
      { commissionId: 'CM40001', partyId },
      museCaller,
      deps
    );
    expect(res.isError).toBe(true);
    expect(parseResult(res).error).toBe('PERMISSION_DENIED');
  });

  it('should advance story acts for real and validate choice indices', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('劇情人');
    const res = await executeMcpTool('game_advance_story', { actId: 'act_10000_00', choiceIndex: 0 }, museCaller, deps);
    expect(res.isError).toBe(false);
    const parsed = parseResult(res);
    expect(parsed.completedActs).toContain('act_10000_00');
    expect(parsed.currentStoryNodeIndex).toBe(0);
    const completed = await store.getCompletedActs(charId);
    expect(completed).toContain('act_10000_00');

    const badAct = await executeMcpTool('game_advance_story', { actId: 'act_99999' }, museCaller, deps);
    expect(badAct.isError).toBe(true);
    expect(parseResult(badAct).error).toBe('ACT_NOT_FOUND');

    const badChoice = await executeMcpTool(
      'game_advance_story',
      { actId: 'act_10000_00', choiceIndex: 999 },
      museCaller,
      deps
    );
    expect(badChoice.isError).toBe(true);
    expect(parseResult(badChoice).error).toBe('INVALID_CHOICE');
  });

  it('should return real world telemetry without inventing an inflation index', async () => {
    const { deps, museCaller } = await setupMuse('統計員');
    const res = await executeMcpTool('game_get_world_telemetry', {}, museCaller, deps);
    expect(res.isError).toBe(false);
    const parsed = parseResult(res);
    expect(parsed.telemetry.serverStatus).toBe('online');
    expect(parsed.telemetry.totalCommissionCompletions).toBe(0);
    expect(parsed.telemetry.activeNpcCount).toBeGreaterThan(0);
    expect(parsed.unavailable.some((u: { field: string }) => u.field === 'inflationIndex')).toBe(true);
  });

  it('should return a 5-block viewport for the own character and a snapshot for others', async () => {
    const { store, deps, museCaller, charId, charName } = await setupMuse('觀察者');
    const owner2 = await store.createUser('owner2@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId: museId2 } = await claimMuseToken(store, owner2.id, KEY_2, ALL_KEYS);
    const other = await executeMcpTool(
      'game_create_character',
      { playerName: '路人甲', race: 'human', gender: 'female' },
      { role: 'muse', museId: museId2 },
      deps
    );
    const otherId = parseResult(other).character.id as string;

    const own = await executeMcpTool('game_look', {}, museCaller, deps);
    expect(own.isError).toBe(false);
    const ownParsed = parseResult(own);
    expect(ownParsed.view).toBe('full');
    expect(ownParsed.viewport).toContain('=== [STATUS] ===');
    expect(ownParsed.viewport).toContain('=== [LOCATION & VIEW] ===');
    expect(ownParsed.viewport).toContain('=== [ACTIONS] ===');
    expect(ownParsed.viewport).toContain(charName);

    const snap = await executeMcpTool('game_look', { characterId: otherId }, museCaller, deps);
    expect(snap.isError).toBe(false);
    const snapParsed = parseResult(snap);
    expect(snapParsed.view).toBe('snapshot');
    expect(snapParsed.character.name).toBe('路人甲');
    expect(snapParsed.character.attributes).toBeDefined();

    const otherChar = await store.getCharacterById(otherId);
    expect(otherChar).toBeDefined();
    await store.saveCharacter({ ...otherChar, snapshotVisible: false } as unknown as StoredCharacter);
    const hidden = await executeMcpTool('game_look', { characterId: otherId }, museCaller, deps);
    expect(hidden.isError).toBe(true);
    expect(parseResult(hidden).error).toBe('SNAPSHOT_HIDDEN');
  });

  it('should include the current division and fit summary in game_look while in a party', async () => {
    const { deps, museCaller, charId } = await setupMuse('分工者');
    const formed = await executeMcpTool(
      'game_form_party',
      { destination: '綠洲外圍', members: [{ characterId: charId, position: 'vanguard' }] },
      museCaller,
      deps
    );
    expect(formed.isError).toBe(false);
    const look = await executeMcpTool('game_look', {}, museCaller, deps);
    expect(look.isError).toBe(false);
    const parsed = parseResult(look);
    expect(parsed.party).toBeDefined();
    expect(parsed.party.divisionVersion).toBe(1);
    expect(parsed.party.fitSummary).toBeDefined();
    expect(parsed.party.members[0].characterId).toBe(charId);
  });

  it('should reject un-afforded action and return fresh viewport on game_act', async () => {
    const { deps, museCaller } = await setupMuse('行動者');
    const res = await executeMcpTool('game_act', { action: 'steal_dragon_egg' }, museCaller, deps);
    expect(res.isError).toBe(true);
    const parsed = parseResult(res);
    expect(parsed.error).toBe('ACTION_NOT_AFFORDED');
    expect(parsed.viewport).toContain('=== [ACTIONS] ===');
  });

  it('should execute allowed action successfully on game_act', async () => {
    const { deps, museCaller } = await setupMuse('行動者二');
    const res = await executeMcpTool('game_act', { action: 'facility:blacksmith' }, museCaller, deps);
    expect(res.isError).toBe(false);
    const parsed = parseResult(res);
    expect(parsed.success).toBe(true);
    expect(parsed.action).toBe('facility:blacksmith');
  });

  it('should read and write scratchpad notes in D1 via agent notes', async () => {
    const { deps, museCaller, ownerCaller, charId } = await setupMuse('筆記者');
    const write = await executeMcpTool(
      'agent_write_notes',
      { characterId: charId, content: 'Met Foca at forge.' },
      museCaller,
      deps
    );
    expect(write.isError).toBe(false);
    const read = await executeMcpTool('agent_read_notes', { characterId: charId }, museCaller, deps);
    expect(read.isError).toBe(false);
    expect(parseResult(read).notes).toBe('Met Foca at forge.');

    const ownerWrite = await executeMcpTool(
      'agent_write_notes',
      { characterId: charId, content: '主人代寫' },
      ownerCaller,
      deps
    );
    expect(ownerWrite.isError).toBe(true);
    expect(parseResult(ownerWrite).error).toBe('PERMISSION_DENIED');

    const ownerRead = await executeMcpTool('agent_read_notes', { characterId: charId }, ownerCaller, deps);
    expect(ownerRead.isError).toBe(false);
    expect(parseResult(ownerRead).notes).toBe('Met Foca at forge.');
  });

  it('should serve the Muse manual from transcribed entries only', async () => {
    const { deps, museCaller } = await setupMuse('讀手冊者');
    const list = await executeMcpTool('game_manual', {}, museCaller, deps);
    expect(list.isError).toBe(false);
    const topics = parseResult(list).topics as Array<{ topic: string }>;
    expect(topics.length).toBe(13);
    expect(topics.some((t) => t.topic === 'marks')).toBe(true);

    const marks = await executeMcpTool('game_manual', { topic: 'marks' }, museCaller, deps);
    expect(marks.isError).toBe(false);
    const entry = parseResult(marks);
    expect(entry.body).toContain('強勢');
    expect(entry.source).toContain('GLOSSARY');

    const unknown = await executeMcpTool('game_manual', { topic: 'nope' }, museCaller, deps);
    expect(unknown.isError).toBe(true);
    expect(parseResult(unknown).error).toBe('MANUAL_TOPIC_NOT_FOUND');
  });
});
