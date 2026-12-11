import type { TerminalStore } from '../store/terminalStore';
import { extractCompressedViewport } from './contextExtractor';
import { checkActionAffordance } from '../../domain/affordance/actionPermissionGate';
import { parseScopedAction } from '../../domain/affordance/scopedActionParser';

export interface WebMcpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, any>;
  execute: (params: any, store: TerminalStore) => Promise<any>;
}

export const TITLE_TOOLS: WebMcpToolDefinition[] = [
  {
    name: 'auth_login',
    description: '使用電子郵件與密碼登入遊戲帳號',
    inputSchema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } } },
    execute: async (params, store) => { store.setAppScreen('character_select'); return { success: true }; }
  },
  {
    name: 'agent_login',
    description: '使用開發者金鑰 AGENT_KEY 登入 Agent 專屬帳號',
    inputSchema: { type: 'object', properties: { apiKey: { type: 'string' } } },
    execute: async (params, store) => { store.setAppScreen('character_select'); return { success: true }; }
  }
];

export const CHARACTER_SELECT_TOOLS: WebMcpToolDefinition[] = [
  {
    name: 'select_character_slot',
    description: '選擇指定槽位 (0~2) 的冒險者進入遊戲',
    inputSchema: { type: 'object', properties: { slotIndex: { type: 'number', minimum: 0, maximum: 2 } } },
    execute: async (params, store) => { store.selectCharacterSlot(params.slotIndex); return { success: true }; }
  },
  {
    name: 'create_character_in_slot',
    description: '在指定空的槽位建立新冒險者',
    inputSchema: { type: 'object', properties: { slotIndex: { type: 'number' } } },
    execute: async (params, store) => { store.createCharacterInSlot(params.slotIndex); return { success: true }; }
  }
];

export const GAME_ACTION_TOOLS: WebMcpToolDefinition[] = [
  {
    name: 'navigate_top_tab',
    description: '切換頂部主分頁 (story / action / party / menu / chat / forum)',
    inputSchema: { type: 'object', properties: { tab: { type: 'string' } } },
    execute: async (params, store) => { store.setActiveTopTab(params.tab); return { success: true }; }
  },
  {
    name: 'select_town_district',
    description: '選擇城鎮行政區 (outskirts / lower / upper)',
    inputSchema: { type: 'object', properties: { districtId: { type: 'string' } } },
    execute: async () => ({ success: true })
  },
  {
    name: 'enter_town_facility',
    description: '進入指定城鎮設施 (blacksmith / tavern / training / infirmary / estate)',
    inputSchema: { type: 'object', properties: { facilityId: { type: 'string' } } },
    execute: async () => ({ success: true })
  },
  {
    name: 'game_look',
    description: '觀察當前環境與狀態，回傳 5-Block 壓縮感官視窗',
    inputSchema: { type: 'object', properties: {} },
    execute: async (_params, store) => ({ success: true, viewport: extractCompressedViewport(store) })
  },
  {
    name: 'game_act',
    description: '執行經語義合法性閘門校驗的作用域動作 (Scoped Action)',
    inputSchema: { type: 'object', properties: { action: { type: 'string' } }, required: ['action'] },
    execute: async (params, store) => {
      const allowedActions = [
        'tab:story', 'tab:action', 'tab:party', 'tab:menu', 'tab:chat', 'tab:forum',
        'facility:blacksmith', 'facility:tavern', 'facility:training_ground', 'facility:infirmary'
      ];
      const gateRes = checkActionAffordance(params.action, allowedActions);
      if (!gateRes.allowed) {
        return {
          success: false,
          error: 'ACTION_NOT_AFFORDED',
          message: '[拒絕] 當前狀態無法執行該操作。',
          viewport: extractCompressedViewport(store)
        };
      }
      const parsed = parseScopedAction(params.action);
      if (parsed?.namespace === 'tab') {
        store.setActiveTopTab(parsed.target as any);
      }
      return { success: true, action: params.action };
    }
  }
];

export function getAvailableWebMcpTools(store: TerminalStore): WebMcpToolDefinition[] {
  if (store.appScreen === 'title') {
    return [...TITLE_TOOLS];
  }
  if (store.appScreen === 'character_select') {
    return [...CHARACTER_SELECT_TOOLS];
  }
  if (store.appScreen === 'game') {
    return [...GAME_ACTION_TOOLS];
  }
  return [];
}
