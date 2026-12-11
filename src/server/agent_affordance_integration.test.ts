import { describe, it, expect } from 'vitest';
import { server } from './index';
import { executeMcpTool } from './mcp/executor';
import type { McpCaller } from './mcp/types';
import { createTestStore, makeTestDeps, parseResult, TEST_AUTH_SALT } from './mcp/testUtils';
import { hashPassword } from './utils/cryptoAuth';
import { claimMuseToken } from './mcp/identity';

describe('End-to-End Agent Affordance Gating & Viewport Auto-Healing Integration', () => {
  it('rejects un-afforded REST action, returns 403 with auto-healing viewport, and succeeds on valid retry', async () => {
    // 1. Agent submits un-afforded scoped action to REST endpoint
    const rejectRes = await server.inject({
      method: 'POST',
      url: '/api/game/action',
      payload: {
        characterId: 'agent_e2e_01',
        action: 'hack_bank_vault'
      }
    });

    expect(rejectRes.statusCode).toBe(403);
    const rejectBody = JSON.parse(rejectRes.payload);
    expect(rejectBody.error).toBe('ACTION_NOT_AFFORDED');
    expect(rejectBody.message).toBe('[拒絕] 當前狀態無法執行該操作。');
    expect(rejectBody.viewport).toContain('=== [STATUS] ===');
    expect(rejectBody.viewport).toContain('=== [ACTIONS] ===');
    expect(rejectBody.viewport).toContain('[facility:blacksmith]');

    // 2. Agent parses available action from fresh auto-healing viewport and retries
    const retryRes = await server.inject({
      method: 'POST',
      url: '/api/game/action',
      payload: {
        characterId: 'agent_e2e_01',
        action: 'facility:blacksmith'
      }
    });

    expect(retryRes.statusCode).toBe(200);
    const retryBody = JSON.parse(retryRes.payload);
    expect(retryBody.success).toBe(true);
    expect(retryBody.action).toBe('facility:blacksmith');
  });

  it('MCP tool execution supports game_look, gated game_act, and private scratchpad roundtrip', async () => {
    // [STEP8] 舊版以假角色 id 與行程內筆記本測試；改寫後 MCP 接 D1 真實
    // 操作，須先以配對 Muse 建角，再以真實角色 id 呼叫。
    const store = createTestStore();
    const deps = makeTestDeps(store);
    const owner = await store.createUser('agent@example.com', await hashPassword('pw123456', TEST_AUTH_SALT));
    const { museId } = await claimMuseToken(store, owner.id, 'MUSE_E2E_KEY', ['MUSE_E2E_KEY']);
    const created = await executeMcpTool(
      'game_create_character',
      { playerName: 'e2e冒險者', race: 'human', gender: 'male' },
      { role: 'muse', museId },
      deps
    );
    expect(created.isError).toBe(false);
    const charId = parseResult(created).character.id as string;
    const caller: McpCaller = { role: 'muse', museId, characterId: charId };

    // 1. Agent senses environment
    const lookRes = await executeMcpTool('game_look', { characterId: charId }, caller, deps);
    expect(lookRes.isError).toBe(false);
    const lookData = JSON.parse(lookRes.content[0].text);
    expect(lookData.viewport).toContain('=== [LOCATION & VIEW] ===');
    expect(lookData.viewport).toContain('=== [ACTIONS] ===');

    // 2. Agent attempts invalid action via MCP
    const actFail = await executeMcpTool('game_act', { characterId: charId, action: 'invalid_jump' }, caller, deps);
    expect(actFail.isError).toBe(true);
    const actFailData = JSON.parse(actFail.content[0].text);
    expect(actFailData.error).toBe('ACTION_NOT_AFFORDED');
    expect(actFailData.viewport).toBeDefined();

    // 3. Agent executes valid action
    const actSuccess = await executeMcpTool('game_act', { characterId: charId, action: 'tab:party' }, caller, deps);
    expect(actSuccess.isError).toBe(false);
    const actSuccessData = JSON.parse(actSuccess.content[0].text);
    expect(actSuccessData.success).toBe(true);

    // 4. Agent writes reasoning note to scratchpad
    await executeMcpTool('agent_write_notes', {
      characterId: charId,
      content: '[Plan] Form party at tavern and explore Lower District.'
    }, caller, deps);

    // 5. Agent retrieves note in next turn
    const readNotes = await executeMcpTool('agent_read_notes', { characterId: charId }, caller, deps);
    expect(readNotes.isError).toBe(false);
    const noteData = JSON.parse(readNotes.content[0].text);
    expect(noteData.notes).toBe('[Plan] Form party at tavern and explore Lower District.');
  });
});
