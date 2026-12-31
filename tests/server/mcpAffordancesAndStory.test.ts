import { describe, it, expect } from 'vitest';
import { executeMcpTool } from '../../src/server/mcp/executor';
import { createTestStore, makeTestDeps, parseResult, TEST_AUTH_SALT } from '../../src/server/mcp/testUtils';
import { hashPassword } from '../../src/server/utils/cryptoAuth';
import { claimMuseToken } from '../../src/server/mcp/identity';
import type { McpCaller } from '../../src/server/mcp/types';
import { validateStoryAdvance } from '../../src/domain/event/storyPrerequisiteGuard';
import { SEEDED_QUEST_ACTS } from '../../src/data/storyActs';
import { SEEDED_SKILLS } from '../../src/data/skills';

const KEY_1 = 'MUSE_T30_KEY_ALPHA';
const ALL_KEYS = [KEY_1];

async function setupMuse(charName = '測試者三十') {
  const store = createTestStore();
  const deps = makeTestDeps(store);
  const owner = await store.createUser('t30@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
  const { museId } = await claimMuseToken(store, owner.id, KEY_1, ALL_KEYS);
  const res = await executeMcpTool(
    'game_create_character',
    { playerName: charName, race: 'human', gender: 'male' },
    { role: 'muse', museId },
    deps
  );
  expect(res.isError).toBe(false);
  const created = parseResult(res);
  const museCaller: McpCaller = { role: 'muse', museId, characterId: created.character.id };
  return { store, deps, museCaller, charId: created.character.id as string };
}

describe('Ticket 30: MCP Affordances Pagination, Story Choice Context & SuggestedCall Guard', () => {
  it('supports commissionsOffset/offset, commissionsLimit/limit, default 12, max 50, hasMore and nextOffset', async () => {
    const { deps, museCaller } = await setupMuse('分頁測試員');

    const defaultRes = await executeMcpTool('game_get_affordances', {}, museCaller, deps);
    expect(defaultRes.isError).toBe(false);
    const page0 = parseResult(defaultRes);
    expect(page0.commissionsOffset).toBe(0);
    expect(page0.commissionsLimit).toBe(12);
    expect(page0.availableCommissions).toHaveLength(12);
    expect(page0.hasMore).toBe(true);
    expect(page0.nextOffset).toBe(12);

    const aliasRes1 = await executeMcpTool(
      'game_get_affordances',
      { commissionsOffset: 12, commissionsLimit: 12 },
      museCaller,
      deps
    );
    expect(aliasRes1.isError).toBe(false);
    const page1 = parseResult(aliasRes1);
    expect(page1.commissionsOffset).toBe(12);
    expect(page1.commissionsLimit).toBe(12);
    expect(page1.availableCommissions).toHaveLength(12);
    expect(page1.hasMore).toBe(true);
    expect(page1.nextOffset).toBe(24);

    const ids0 = new Set(page0.availableCommissions.map((c: { commissionId: string }) => c.commissionId));
    for (const c of page1.availableCommissions as Array<{ commissionId: string }>) {
      expect(ids0.has(c.commissionId)).toBe(false);
    }

    const aliasRes2 = await executeMcpTool(
      'game_get_affordances',
      { offset: 12, limit: 12 },
      museCaller,
      deps
    );
    const page1Short = parseResult(aliasRes2);
    expect(page1Short.commissionsOffset).toBe(12);
    expect(page1Short.commissionsLimit).toBe(12);
    expect(page1Short.availableCommissions.map((c: { commissionId: string }) => c.commissionId)).toEqual(
      page1.availableCommissions.map((c: { commissionId: string }) => c.commissionId)
    );

    const maxRes = await executeMcpTool('game_get_affordances', { limit: 60 }, museCaller, deps);
    const maxPage = parseResult(maxRes);
    expect(maxPage.commissionsLimit).toBe(50);
    expect(maxPage.hasMore).toBe(false);
    expect(maxPage.nextOffset).toBeNull();

    const rankRes = await executeMcpTool('game_get_affordances', { rank: 'F' }, museCaller, deps);
    const rankPage = parseResult(rankRes);
    expect(rankPage.availableCommissions.length).toBeGreaterThan(0);
    for (const c of rankPage.availableCommissions as Array<{ rank: string }>) {
      expect(c.rank).toBe('F');
    }
  });

  it('enriches skill choices in CHOICE_REQUIRED with skillInfo from SEEDED_SKILLS', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('技能檢視者');
    await store.markActCompleted(charId, 'act_10000_01');
    await store.markActCompleted(charId, 'act_10000_02');
    await store.markActCompleted(charId, 'act_10000_03');
    const ch = (await store.getCharacterById(charId))!;
    ch.equippedSkills = [{ skillId: 'SK10101', slotIndex: 0, tactics: [] }] as any;
    (ch as any).completedMissionsCount = 1;
    await store.saveCharacter(ch);

    const res = await executeMcpTool('game_advance_story', { actId: 'act_10000_04' }, museCaller, deps);
    expect(res.isError).toBe(true);
    const parsed = parseResult(res);
    expect(parsed.error).toBe('CHOICE_REQUIRED');
    expect(Array.isArray(parsed.choices)).toBe(true);
    expect(parsed.choices.length).toBeGreaterThanOrEqual(2);

    const sk1 = SEEDED_SKILLS.find((s) => s.id === 'SK10101')!;
    const sk2 = SEEDED_SKILLS.find((s) => s.id === 'SK10401')!;
    expect(parsed.choices[0].skillInfo).toEqual(expect.objectContaining({
      id: sk1.id,
      name: sk1.name,
      description: sk1.description,
      mpCost: sk1.mpCost ?? sk1.costs?.mpCost,
      category: sk1.category,
      usageSpec: expect.objectContaining({
        allowedPositions: expect.any(Array),
        allowedActions: expect.any(Array),
        effectSummary: expect.any(String)
      })
    }));
    expect(parsed.choices[1].skillInfo).toEqual(expect.objectContaining({
      id: sk2.id,
      name: sk2.name,
      description: sk2.description,
      mpCost: sk2.mpCost ?? sk2.costs?.mpCost,
      category: sk2.category,
      usageSpec: expect.objectContaining({
        allowedPositions: expect.any(Array),
        allowedActions: expect.any(Array),
        effectSummary: expect.any(String)
      })
    }));
    expect(parsed.choices[0].skillInfo.description.length).toBeGreaterThan(0);
  });

  it('includes resolved narrative nodes in CHOICE_REQUIRED for act_10030_02 and uses updated choice 2 label', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('密信閱讀者');
    await store.markActCompleted(charId, 'act_10030_01');

    const res = await executeMcpTool('game_advance_story', { actId: 'act_10030_02' }, museCaller, deps);
    expect(res.isError).toBe(true);
    const parsed = parseResult(res);
    expect(parsed.error).toBe('CHOICE_REQUIRED');
    expect(Array.isArray(parsed.nodes)).toBe(true);
    expect(parsed.nodes.some((n: { text: string }) => n.text.includes('為了斯提爾的榮光'))).toBe(true);
    expect(parsed.choices[1].label).toBe('將密信交給多多羅，調查王國內潛伏的斯提爾間諜。');
  });

  it('suggests game_leave_party instead of game_dispatch_mission when active party targets a different commission', () => {
    const act = {
      id: 'act_test_comm_guard',
      nodes: [
        {
          eventLock: {
            id: 'lock_comm_40101',
            condition: { type: 'COMPLETE_STANDARD_MISSION', commissionId: 'CM40101' },
            promptText: '請完成委託 CM40101'
          }
        }
      ]
    };
    const v = validateStoryAdvance(act as any, SEEDED_QUEST_ACTS, [], undefined, {
      visitedNpcs: {},
      equippedItemIds: [],
      equippedSkills: [],
      completedMissionsCount: 0,
      isInParty: true,
      activePartyId: 'PT000000000000000001',
      activePartyMemberCount: 2,
      activePartyStatus: 'recruiting',
      activePartyIsLeader: true,
      activePartyCommissionId: 'CM40201',
      activePartyDestination: 'CM40201'
    });
    expect(v.allowed).toBe(false);
    if (!v.allowed) {
      expect(v.blockedBy.suggestedCall?.tool).not.toBe('game_dispatch_mission');
      expect(v.blockedBy.suggestedCall).toEqual({ tool: 'game_leave_party', args: {} });
    }
  });

  it('PT-346: exposes choices+skillInfo in affordances and includes nodes+choices+choiceRequired when act is blocked by in-act lock', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('前置檢視者');
    await store.markActCompleted(charId, 'act_10000_01');
    await store.markActCompleted(charId, 'act_10000_02');
    await store.markActCompleted(charId, 'act_10000_03');

    const affRes = await executeMcpTool('game_get_affordances', {}, museCaller, deps);
    const aff = parseResult(affRes);
    const act04Entry = [...(aff.availableActions ?? []), ...(aff.blockedActions ?? [])].find(
      (x: any) => x.target === 'act_10000_04'
    );
    expect(act04Entry).toBeDefined();
    expect(Array.isArray(act04Entry.choices)).toBe(true);
    expect(act04Entry.choices.some((c: any) => c.skillInfo?.id === 'SK10101' && c.skillInfo?.description?.length > 0)).toBe(true);

    const advRes = await executeMcpTool('game_advance_story', { actId: 'act_10000_04' }, museCaller, deps);
    expect(advRes.isError).toBe(true);
    const adv = parseResult(advRes);
    expect(Array.isArray(adv.nodes)).toBe(true);
    expect(adv.nodes.length).toBeGreaterThan(0);
    expect(Array.isArray(adv.choices)).toBe(true);
    expect(adv.choices[0].skillInfo?.id).toBe('SK10101');
    expect(adv.choiceRequired).toBe(true);
  });

  it('does NOT leak nodes or choices when an act is blocked by PREREQUISITE_ACT_INCOMPLETE (including with actionValue/choiceIndex)', async () => {
    const { deps, museCaller } = await setupMuse('防劇透測試者');
    for (const args of [
      { actId: 'act_10030_02' },
      { actId: 'act_10030_02', actionValue: 'invalid_probe' },
      { actId: 'act_10030_02', actionValue: 'stir_answer_call' },
      { actId: 'act_10030_02', choiceIndex: 0 }
    ]) {
      const res = await executeMcpTool('game_advance_story', args, museCaller, deps);
      expect(res.isError).toBe(true);
      const parsed = parseResult(res);
      expect(parsed.error).toBe('PREREQUISITE_ACT_INCOMPLETE');
      expect(parsed.nodes).toBeUndefined();
      expect(parsed.choices).toBeUndefined();
    }
  });

  it('hides Act 2-2 puzzle post until Chapter 1 faction choice is completed', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('拼圖門檻測試者');
    const beforeAnn = parseResult(await executeMcpTool('game_read_board', { boardId: 'announcements' }, museCaller, deps));
    expect((beforeAnn.posts ?? []).some((p: any) => p.id === 'post_puzzle_2_2')).toBe(false);
    const beforeStory = parseResult(await executeMcpTool('game_read_board', { boardId: 'main_story' }, museCaller, deps));
    expect((beforeStory.posts ?? []).some((p: any) => p.id === 'post_puzzle_2_2')).toBe(false);

    await store.markActCompleted(charId, 'act_10030_03a');
    const afterStory = parseResult(await executeMcpTool('game_read_board', { boardId: 'main_story' }, museCaller, deps));
    expect((afterStory.posts ?? []).some((p: any) => p.id === 'post_puzzle_2_2')).toBe(true);
  });

  it('exposes regionalTowns in affordances and wires game_interact_npc with region lock + shopCatalog', async () => {
    const { store, deps, museCaller, charId } = await setupMuse('區域NPC測試者');
    const aff = parseResult(await executeMcpTool('game_get_affordances', {}, museCaller, deps));
    expect(Array.isArray(aff.regionalTowns)).toBe(true);
    const allRegionalNpcs = aff.regionalTowns.flatMap((t: any) => t.npcs ?? []);
    expect(allRegionalNpcs).toHaveLength(22);
    expect(allRegionalNpcs.every((n: any) => /^NP51\d{2}0$/.test(n.npcId))).toBe(true);

    const lockedRes = await executeMcpTool('game_interact_npc', { npcId: 'NP51040' }, museCaller, deps);
    expect(lockedRes.isError).toBe(true);
    expect(parseResult(lockedRes).error).toBe('REGION_LOCKED');

    await store.markActCompleted(charId, 'act_10010_06');
    const unlockedRes = await executeMcpTool('game_interact_npc', { npcId: 'NP51040' }, museCaller, deps);
    expect(unlockedRes.isError).toBeFalsy();
    const unlocked = parseResult(unlockedRes);
    expect(unlocked.npc?.id).toBe('NP51040');
    expect(unlocked.npc?.townId).toBe('TW01003');
    expect(unlocked.npc?.hasFunction).toBe(true);
    expect(Array.isArray(unlocked.shopCatalog)).toBe(true);
    expect(unlocked.shopCatalog.length).toBeGreaterThan(0);
  });
});
