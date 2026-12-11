import { describe, it, expect, beforeEach } from 'vitest';
import { getAvailableWebMcpTools } from './toolRegistry';
import { terminalStore } from '../store/terminalStore';

describe('Slice 02: Contextual WebMCP Tool Registry Specification', () => {
  beforeEach(() => {
    terminalStore.reset();
  });

  it('should expose only auth tools when appScreen is title', () => {
    terminalStore.setAppScreen('title');

    const tools = getAvailableWebMcpTools(terminalStore);
    const names = tools.map(t => t.name);

    expect(names).toContain('auth_login');
    expect(names).toContain('agent_login');
    expect(names).not.toContain('enter_town_facility');
    expect(names).not.toContain('equip_item');
  });

  it('should expose only slot tools when appScreen is character_select', () => {
    terminalStore.setAppScreen('character_select');

    const tools = getAvailableWebMcpTools(terminalStore);
    const names = tools.map(t => t.name);

    expect(names).toContain('select_character_slot');
    expect(names).toContain('create_character_in_slot');
    expect(names).not.toContain('auth_login');
    expect(names).not.toContain('enter_town_facility');
  });

  it('should expose game navigation and town tools when appScreen is game and topTab is action', () => {
    terminalStore.setAppScreen('game');
    terminalStore.setActiveTopTab('action');

    const tools = getAvailableWebMcpTools(terminalStore);
    const names = tools.map(t => t.name);

    expect(names).toContain('navigate_top_tab');
    expect(names).toContain('select_town_district');
    expect(names).toContain('enter_town_facility');
    expect(names).toContain('game_look');
    expect(names).toContain('game_act');
    expect(names).not.toContain('auth_login');
  });

  it('should execute game_look and return 5-block viewport', async () => {
    terminalStore.setAppScreen('game');
    const tools = getAvailableWebMcpTools(terminalStore);
    const lookTool = tools.find(t => t.name === 'game_look');
    expect(lookTool).toBeDefined();

    const res = await lookTool!.execute({}, terminalStore);
    expect(res.success).toBe(true);
    expect(res.viewport).toContain('=== [STATUS] ===');
    expect(res.viewport).toContain('=== [ACTIONS] ===');
  });

  it('should reject un-afforded action on game_act and attach auto-healing viewport', async () => {
    terminalStore.setAppScreen('game');
    const tools = getAvailableWebMcpTools(terminalStore);
    const actTool = tools.find(t => t.name === 'game_act');
    expect(actTool).toBeDefined();

    const res = await actTool!.execute({ action: 'unauthorized_action' }, terminalStore);
    expect(res.success).toBe(false);
    expect(res.error).toBe('ACTION_NOT_AFFORDED');
    expect(res.viewport).toContain('=== [ACTIONS] ===');
  });

  it('should permit allowed action on game_act and switch active top tab', async () => {
    terminalStore.setAppScreen('game');
    terminalStore.setActiveTopTab('action');
    const tools = getAvailableWebMcpTools(terminalStore);
    const actTool = tools.find(t => t.name === 'game_act');

    const res = await actTool!.execute({ action: 'tab:forum' }, terminalStore);
    expect(res.success).toBe(true);
    expect(terminalStore.activeTopTab).toBe('forum');
  });
});
