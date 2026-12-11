import { describe, it, expect } from 'vitest';
import { getMcpToolsForRole, isToolAllowedForRole } from './toolRegistry';

describe('Slice 02: MCP RBAC Tool Registry Specification', () => {
  it('should return exactly 14 tools for adventurer role and hide telemetry', () => {
    const tools = getMcpToolsForRole('adventurer');
    expect(tools.length).toBe(14);
    const names = tools.map(t => t.name);
    expect(names).toContain('game_get_affordances');
    expect(names).toContain('game_create_character');
    expect(names).toContain('game_form_party');
    expect(names).toContain('game_dispatch_mission');
    expect(names).toContain('game_advance_story');
    expect(names).toContain('game_look');
    expect(names).toContain('game_act');
    expect(names).toContain('agent_read_notes');
    expect(names).toContain('agent_write_notes');
    expect(names).not.toContain('game_get_world_telemetry');
  });

  it('should return all 15 tools for admin_tester role including telemetry', () => {
    const tools = getMcpToolsForRole('admin_tester');
    expect(tools.length).toBe(15);
    const names = tools.map(t => t.name);
    expect(names).toContain('game_get_world_telemetry');
  });

  it('should correctly evaluate isToolAllowedForRole for both roles', () => {
    expect(isToolAllowedForRole('game_visit_facility', 'adventurer')).toBe(true);
    expect(isToolAllowedForRole('game_get_world_telemetry', 'adventurer')).toBe(false);
    expect(isToolAllowedForRole('game_get_world_telemetry', 'admin_tester')).toBe(true);
  });
});
