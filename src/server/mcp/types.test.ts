import { describe, it, expect } from 'vitest';
import {
  ALL_MCP_TOOL_SCHEMAS,
  ADVENTURER_TOOL_NAMES,
  ADMIN_TOOL_NAMES,
  formatJsonRpcSuccess,
  formatJsonRpcError
} from './types';

describe('Slice 01: MCP Protocol Types & Tool Schemas Specification', () => {
  it('should register exactly 14 tools for adventurer role and 15 tools for admin role', () => {
    expect(ADVENTURER_TOOL_NAMES.length).toBe(14);
    expect(ADMIN_TOOL_NAMES.length).toBe(15);
    expect(ADMIN_TOOL_NAMES).toContain('game_get_world_telemetry');
    expect(ADVENTURER_TOOL_NAMES).not.toContain('game_get_world_telemetry');
    expect(ADVENTURER_TOOL_NAMES).toContain('game_form_party');
    expect(ADVENTURER_TOOL_NAMES).toContain('game_dispatch_mission');
    expect(ADVENTURER_TOOL_NAMES).toContain('game_advance_story');
    expect(ADVENTURER_TOOL_NAMES).toContain('game_look');
    expect(ADVENTURER_TOOL_NAMES).toContain('game_act');
    expect(ADVENTURER_TOOL_NAMES).toContain('agent_read_notes');
    expect(ADVENTURER_TOOL_NAMES).toContain('agent_write_notes');
  });

  it('should validate all registered schemas have name, description, and inputSchema', () => {
    expect(ALL_MCP_TOOL_SCHEMAS.length).toBe(15);
    for (const tool of ALL_MCP_TOOL_SCHEMAS) {
      expect(tool.name).toBeDefined();
      expect(tool.description).toBeDefined();
      expect(tool.inputSchema.type).toBe('object');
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
