import { describe, it, expect } from 'vitest';
import { executeMcpTool } from './executor';

describe('Slice 03: MCP Tool Executor Specification', () => {
  it('should execute game_get_affordances and return semantic actions', async () => {
    const res = await executeMcpTool('game_get_affordances', {}, 'adventurer');
    expect(res.isError).toBe(false);
    expect(res.content?.[0]?.type).toBe('text');
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.semanticDescription).toContain('Ankala City');
    expect(Array.isArray(parsed.availableActions)).toBe(true);
    expect(parsed.availableActions.length).toBeGreaterThan(0);
  });

  it('should reject unauthorized tool execution for adventurer role', async () => {
    const res = await executeMcpTool('game_get_world_telemetry', {}, 'adventurer');
    expect(res.isError).toBe(true);
    expect(res.content?.[0]?.text).toContain('PERMISSION_DENIED');
  });

  it('should permit telemetry tool execution for admin_tester role', async () => {
    const res = await executeMcpTool('game_get_world_telemetry', {}, 'admin_tester');
    expect(res.isError).toBe(false);
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.telemetry).toBeDefined();
    expect(parsed.telemetry.serverStatus).toBe('online');
  });

  it('should execute game_form_party and return party summary', async () => {
    const res = await executeMcpTool('game_form_party', {
      leaderId: 'char_1',
      members: [
        { characterId: 'char_1', position: 'vanguard' },
        { characterId: 'npc_hiruru', position: 'support' }
      ]
    }, 'adventurer');

    expect(res.isError).toBe(false);
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.partyId).toBeDefined();
    expect(parsed.memberCount).toBe(2);
  });

  it('should reject game_dispatch_mission when party quota is unmet', async () => {
    const res = await executeMcpTool('game_dispatch_mission', {
      commissionId: 'CM40001',
      partyPositions: ['vanguard'] // missing support
    }, 'adventurer');

    expect(res.isError).toBe(true);
    expect(res.content[0].text).toContain('PARTY_QUOTA_UNMET');
    expect(res.content[0].text).toContain('support');
  });

  it('should dispatch mission successfully when quota is met with immutable snapshot', async () => {
    const res = await executeMcpTool('game_dispatch_mission', {
      commissionId: 'CM40001',
      partyPositions: ['vanguard', 'support']
    }, 'adventurer');

    expect(res.isError).toBe(false);
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.status).toBe('DISPATCHED');
    expect(parsed.departureSnapshotCreated).toBe(true);
    expect(parsed.townInventoryLockFree).toBe(true);
  });

  it('should return 5-block compressed viewport when executing game_look', async () => {
    const res = await executeMcpTool('game_look', { characterId: 'hero_test' }, 'adventurer');
    expect(res.isError).toBe(false);
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.viewport).toContain('=== [STATUS] ===');
    expect(parsed.viewport).toContain('=== [LOCATION & VIEW] ===');
    expect(parsed.viewport).toContain('=== [ACTIONS] ===');
    expect(parsed.viewport).toContain('hero_test');
  });

  it('should reject un-afforded action and return fresh viewport on game_act', async () => {
    const res = await executeMcpTool('game_act', { characterId: 'hero_test', action: 'steal_dragon_egg' }, 'adventurer');
    expect(res.isError).toBe(true);
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.error).toBe('ACTION_NOT_AFFORDED');
    expect(parsed.viewport).toContain('=== [ACTIONS] ===');
  });

  it('should execute allowed action successfully on game_act', async () => {
    const res = await executeMcpTool('game_act', { characterId: 'hero_test', action: 'facility:blacksmith' }, 'adventurer');
    expect(res.isError).toBe(false);
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.success).toBe(true);
    expect(parsed.action).toBe('facility:blacksmith');
  });

  it('should read and write scratchpad notes via agent_write_notes and agent_read_notes', async () => {
    await executeMcpTool('agent_write_notes', { characterId: 'hero_mem', content: 'Met Foca at forge.' }, 'adventurer');
    const readRes = await executeMcpTool('agent_read_notes', { characterId: 'hero_mem' }, 'adventurer');
    expect(readRes.isError).toBe(false);
    const parsed = JSON.parse(readRes.content[0].text);
    expect(parsed.notes).toBe('Met Foca at forge.');
  });
});
