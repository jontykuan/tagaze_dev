import { describe, it, expect } from 'vitest';
import { server } from './index';
import { executeMcpTool } from './mcp/executor';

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
    // 1. Agent senses environment
    const lookRes = await executeMcpTool('game_look', { characterId: 'agent_e2e_02' }, 'adventurer');
    expect(lookRes.isError).toBe(false);
    const lookData = JSON.parse(lookRes.content[0].text);
    expect(lookData.viewport).toContain('=== [LOCATION & VIEW] ===');
    expect(lookData.viewport).toContain('=== [ACTIONS] ===');

    // 2. Agent attempts invalid action via MCP
    const actFail = await executeMcpTool('game_act', { characterId: 'agent_e2e_02', action: 'invalid_jump' }, 'adventurer');
    expect(actFail.isError).toBe(true);
    const actFailData = JSON.parse(actFail.content[0].text);
    expect(actFailData.error).toBe('ACTION_NOT_AFFORDED');
    expect(actFailData.viewport).toBeDefined();

    // 3. Agent executes valid action
    const actSuccess = await executeMcpTool('game_act', { characterId: 'agent_e2e_02', action: 'tab:party' }, 'adventurer');
    expect(actSuccess.isError).toBe(false);
    const actSuccessData = JSON.parse(actSuccess.content[0].text);
    expect(actSuccessData.success).toBe(true);

    // 4. Agent writes reasoning note to scratchpad
    await executeMcpTool('agent_write_notes', {
      characterId: 'agent_e2e_02',
      content: '[Plan] Form party at tavern and explore Lower District.'
    }, 'adventurer');

    // 5. Agent retrieves note in next turn
    const readNotes = await executeMcpTool('agent_read_notes', { characterId: 'agent_e2e_02' }, 'adventurer');
    expect(readNotes.isError).toBe(false);
    const noteData = JSON.parse(readNotes.content[0].text);
    expect(noteData.notes).toBe('[Plan] Form party at tavern and explore Lower District.');
  });
});
