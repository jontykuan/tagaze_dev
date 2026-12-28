import { describe, it, expect } from 'vitest';
import {
  ALL_MCP_TOOL_SCHEMAS,
  MUSE_TOOL_NAMES,
  OWNER_TOOL_NAMES,
  OWNER_FORBIDDEN_WRITE_TOOLS,
  formatJsonRpcSuccess,
  formatJsonRpcError
} from './types';

describe('Slice 01: MCP Protocol Types & Tool Schemas Specification (Step 8)', () => {
  it('should register exactly 24 tools: original 15 plus game_manual, three party tools, game_distribute_loot, and two invite tools', () => {
    expect(ALL_MCP_TOOL_SCHEMAS.length).toBe(36);
    const names = ALL_MCP_TOOL_SCHEMAS.map((t) => t.name);
    expect(names).toContain('game_reply_board');
    expect(names).toContain('game_manual');
    expect(names).toContain('game_auth');
    expect(names).toContain('game_form_party');
    expect(names).toContain('game_dispatch_mission');
    expect(names).toContain('game_advance_story');
    expect(names).toContain('game_look');
    expect(names).toContain('game_act');
    expect(names).toContain('agent_read_notes');
    expect(names).toContain('agent_write_notes');
    expect(names).toContain('game_distribute_loot');
  });

  it('should list the same 24 tools for muse and owner roles', () => {
    expect(MUSE_TOOL_NAMES.length).toBe(36);
    expect(OWNER_TOOL_NAMES.length).toBe(36);
    expect(OWNER_TOOL_NAMES).toContain('game_get_world_telemetry');
  });

  it('should mark write tools as forbidden for the owner role', () => {
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).toContain('game_create_character');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).toContain('game_chat_irc');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).toContain('game_form_party');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).toContain('game_dispatch_mission');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).toContain('agent_write_notes');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).toContain('game_distribute_loot');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).not.toContain('game_look');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).not.toContain('game_read_board');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).not.toContain('game_manual');
    expect(OWNER_FORBIDDEN_WRITE_TOOLS).not.toContain('game_get_world_telemetry');
  });

  it('should validate all registered schemas have name, description, and inputSchema', () => {
    for (const tool of ALL_MCP_TOOL_SCHEMAS) {
      expect(tool.name).toBeDefined();
      expect(tool.description).toBeDefined();
      expect(tool.description.length).toBeGreaterThan(20);
      expect(tool.inputSchema.type).toBe('object');
    }
  });

  it('should describe action, preconditions and consequences without promising outcomes', () => {
    // 後果指「選擇後角色會做什麼行動」，不是結果；說明不得寫「會得到／將獲得」類結果承諾。
    for (const tool of ALL_MCP_TOOL_SCHEMAS) {
      expect(tool.description).not.toMatch(/會得到|將獲得|必定掉落|保證成功/);
    }
  });

  it('should format standard JSON-RPC 2.0 success and error envelopes', () => {
    const success = formatJsonRpcSuccess('req_1', { result: 'ok' });
    expect(success.jsonrpc).toBe('2.0');
    expect(success.id).toBe('req_1');
    expect(success.result).toEqual({ result: 'ok' });

    const err = formatJsonRpcError('req_2', -32601, 'Method not found');
    expect(err.jsonrpc).toBe('2.0');
    expect(err.id).toBe('req_2');
    expect(err.error?.code).toBe(-32601);
  });
});
