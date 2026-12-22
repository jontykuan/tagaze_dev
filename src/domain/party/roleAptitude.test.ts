import { describe, it, expect } from 'vitest';
import { inferBestRoleForCharacter, computeOpenRolesForParty } from './roleAptitude';
import { executeMcpTool } from '../../server/mcp/executor';
import { createTestStore, makeTestDeps, parseResult, TEST_AUTH_SALT } from '../../server/mcp/testUtils';
import { hashPassword } from '../../server/utils/cryptoAuth';
import { claimMuseToken } from '../../server/mcp/identity';
import type { McpCaller } from '../../server/mcp/types';
import { MCP_MANUAL_ENTRIES } from '../../data/mcpManual';

const KEY_1 = 'MUSE_T32_KEY_1';
const KEY_2 = 'MUSE_T32_KEY_2';
const ALL_KEYS = [KEY_1, KEY_2];

describe('Ticket 32: Role Aptitude Auto-Selection, Organic Recruitment Discovery & IRC Guide', () => {
  it('infers guerrilla for high AGI+DEX character without preferredRoles', () => {
    expect(
      inferBestRoleForCharacter({ STR: 4, VIT: 4, AGI: 12, DEX: 11, INT: 5, SPR: 5 })
    ).toBe('guerrilla');
  });

  it('prefers best uncovered role from preferredRoles when provided', () => {
    expect(
      inferBestRoleForCharacter({ STR: 10, VIT: 10, AGI: 8, DEX: 8, INT: 4, SPR: 4 }, ['guerrilla', 'aider'])
    ).toBe('guerrilla');
  });

  it('breaks exact score ties deterministically in order guerrilla > vanguard > aider > rearguard', () => {
    expect(
      inferBestRoleForCharacter({ STR: 7, VIT: 7, AGI: 7, DEX: 7, INT: 7, SPR: 7 })
    ).toBe('guerrilla');
    expect(
      inferBestRoleForCharacter({ STR: 7, VIT: 7, AGI: 7, DEX: 7, INT: 7, SPR: 7 }, ['rearguard', 'aider', 'vanguard'])
    ).toBe('vanguard');
  });

  it('computes open roles from requiredRoles and existing members', () => {
    expect(
      computeOpenRolesForParty({ vanguard: 1, guerrilla: 1, aider: 1 }, [{ role: 'vanguard' }])
    ).toEqual(['guerrilla', 'aider']);
  });

  it('auto-selects leader role by aptitude in game_form_party when leaderPosition is omitted', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('t32_leader@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, KEY_1, ALL_KEYS);
    const created = parseResult(
      await executeMcpTool(
        'game_create_character',
        { playerName: '疾風隊長', race: 'halfling', gender: 'male' },
        { role: 'muse', museId },
        deps
      )
    );
    const charId = created.character.id as string;
    const ch = (await store.getCharacterById(charId))!;
    ch.attributes = { STR: 4, VIT: 4, AGI: 14, DEX: 13, INT: 5, SPR: 5, LUK: 10 } as any;
    await store.saveCharacter(ch);

    const caller: McpCaller = { role: 'muse', museId, characterId: charId };
    const formRes = await executeMcpTool('game_form_party', { destination: 'CM40201' }, caller, deps);
    expect(formRes.isError).toBe(false);
    const parsed = parseResult(formRes);
    expect(parsed.party.members[0].role).toBe('guerrilla');
  });

  it('surfaces openRecruitingParties in game_look and joins by leaderName in uncovered role without partyId/position', async () => {
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner1 = await store.createUser('t32_o1@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const owner2 = await store.createUser('t32_o2@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId: m1 } = await claimMuseToken(store, owner1.id, KEY_1, ALL_KEYS);
    const { museId: m2 } = await claimMuseToken(store, owner2.id, KEY_2, ALL_KEYS);

    const c1 = parseResult(
      await executeMcpTool('game_create_character', { playerName: '芙蕾', race: 'highlander', gender: 'female' }, { role: 'muse', museId: m1 }, deps)
    ).character.id as string;
    const c2 = parseResult(
      await executeMcpTool('game_create_character', { playerName: '游擊旅人', race: 'halfling', gender: 'male' }, { role: 'muse', museId: m2 }, deps)
    ).character.id as string;

    const caller1: McpCaller = { role: 'muse', museId: m1, characterId: c1 };
    const caller2: McpCaller = { role: 'muse', museId: m2, characterId: c2 };

    const formRes = await executeMcpTool(
      'game_form_party',
      { destination: 'CM40201', leaderPosition: 'vanguard', recruitmentMode: 'open' },
      caller1,
      deps
    );
    expect(formRes.isError).toBe(false);

    const look1 = parseResult(await executeMcpTool('game_look', {}, caller1, deps));
    expect(look1.party.members[0].recommendedRole).toBeDefined();

    const look2 = parseResult(await executeMcpTool('game_look', {}, caller2, deps));
    expect(Array.isArray(look2.openRecruitingParties)).toBe(true);
    const fuleiParty = look2.openRecruitingParties.find((p: { leaderName: string }) => p.leaderName === '芙蕾');
    expect(fuleiParty).toBeDefined();
    expect(fuleiParty.openRoles).toContain('guerrilla');

    const applyRes = await executeMcpTool('game_apply_party', { leaderName: '芙蕾' }, caller2, deps);
    expect(applyRes.isError).toBe(false);
    const applied = parseResult(applyRes);
    expect(applied.status).toBe('joined');
    const joinedMember = applied.party.members.find((m: { characterId: string }) => m.characterId === c2);
    expect(joinedMember.role).toBe('guerrilla');
  });

  it('social_etiquette manual entry guides agents to stay in-character in IRC', () => {
    const entry = MCP_MANUAL_ENTRIES.find((e) => e.topic === 'social_etiquette');
    expect(entry).toBeDefined();
    expect(entry!.body).toContain('角色扮演');
  });
});
