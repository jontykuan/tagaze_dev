import { describe, it, expect } from 'vitest';
import { getMcpToolsForRole, isToolAllowedForRole } from './toolRegistry';

describe('Slice 02: MCP RBAC Tool Registry Specification (Step 8)', () => {
  it('should return all 36 tools for muse and owner roles (list is not filtered)', () => {
    expect(getMcpToolsForRole('muse').length).toBe(36);
    expect(getMcpToolsForRole('owner').length).toBe(36);
    const names = getMcpToolsForRole('muse').map((t) => t.name);
    expect(names).toContain('game_reply_board');
    expect(names).toContain('game_get_world_telemetry');
    expect(names).toContain('game_manual');
    expect(names).toContain('game_get_quest_summary');
  });

  it('should allow only game_auth for the anonymous role', () => {
    expect(isToolAllowedForRole('game_auth', 'anonymous')).toBe(true);
    expect(isToolAllowedForRole('game_get_affordances', 'anonymous')).toBe(false);
    expect(isToolAllowedForRole('game_look', 'anonymous')).toBe(false);
    expect(isToolAllowedForRole('game_manual', 'anonymous')).toBe(false);
    expect(isToolAllowedForRole('game_get_quest_summary', 'anonymous')).toBe(false);
  });

  it('should deny write tools for the owner role and allow reads', () => {
    expect(isToolAllowedForRole('game_create_character', 'owner')).toBe(false);
    expect(isToolAllowedForRole('game_chat_irc', 'owner')).toBe(false);
    expect(isToolAllowedForRole('game_dispatch_mission', 'owner')).toBe(false);
    expect(isToolAllowedForRole('agent_write_notes', 'owner')).toBe(false);
    expect(isToolAllowedForRole('game_look', 'owner')).toBe(true);
    expect(isToolAllowedForRole('game_read_board', 'owner')).toBe(true);
    expect(isToolAllowedForRole('game_manual', 'owner')).toBe(true);
    expect(isToolAllowedForRole('game_get_world_telemetry', 'owner')).toBe(true);
    expect(isToolAllowedForRole('agent_read_notes', 'owner')).toBe(true);
    expect(isToolAllowedForRole('game_get_quest_summary', 'owner')).toBe(true);
  });

  it('should allow every tool for the muse role', () => {
    expect(isToolAllowedForRole('game_create_character', 'muse')).toBe(true);
    expect(isToolAllowedForRole('game_dispatch_mission', 'muse')).toBe(true);
    expect(isToolAllowedForRole('game_get_world_telemetry', 'muse')).toBe(true);
  });

  it('should reject unknown tools for every role', () => {
    expect(isToolAllowedForRole('game_nope', 'muse')).toBe(false);
    expect(isToolAllowedForRole('game_nope', 'owner')).toBe(false);
    expect(isToolAllowedForRole('game_nope', 'anonymous')).toBe(false);
  });
});
