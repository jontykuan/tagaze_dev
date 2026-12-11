export interface McpToolSchema {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties?: Record<string, any>;
    required?: string[];
  };
}

export const ALL_MCP_TOOL_SCHEMAS: McpToolSchema[] = [
  {
    name: 'game_auth',
    description: '使用電子郵件與密碼登入冒險者帳號，獲取 Session Token',
    inputSchema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } }, required: ['email', 'password'] }
  },
  {
    name: 'game_get_affordances',
    description: '感知當前所在城鎮/設施、周遭環境語義說明，以及當前可執行的合法動作（含目的說明）',
    inputSchema: { type: 'object', properties: { location: { type: 'string' } } }
  },
  {
    name: 'game_create_character',
    description: '在指定槽位創建新冒險者。種族必須為安迦羅 6 大種族之一 (human, highlander, half_elf, halfling, swamp_kin, beast_kin)',
    inputSchema: { type: 'object', properties: { playerName: { type: 'string' }, race: { type: 'string' }, gender: { type: 'string', enum: ['male', 'female'] } }, required: ['playerName', 'race'] }
  },
  {
    name: 'game_visit_facility',
    description: '在聖都各行政區移動並進入指定設施 (blacksmith, tavern, training_ground, infirmary, noble_mansion, sewer_entrance, pigeon_hideout)',
    inputSchema: { type: 'object', properties: { facilityId: { type: 'string' } }, required: ['facilityId'] }
  },
  {
    name: 'game_interact_npc',
    description: '與設施內的 NPC 對話、接洽委託任務或研習戰技',
    inputSchema: { type: 'object', properties: { npcId: { type: 'string' }, actionType: { type: 'string' } }, required: ['npcId'] }
  },
  {
    name: 'game_chat_irc',
    description: '在公開頻道路由發布戰術或社交留言（受 3 秒發言冷卻約束）',
    inputSchema: { type: 'object', properties: { channel: { type: 'string' }, content: { type: 'string' } }, required: ['channel', 'content'] }
  },
  {
    name: 'game_read_board',
    description: '查閱公會 BBS 公告看板、拍賣行行情或招募資訊（唯讀）',
    inputSchema: { type: 'object', properties: { boardId: { type: 'string' } } }
  },
  {
    name: 'game_form_party',
    description: '組建 5 崗位冒險隊伍，指派隊長、成員崗位 (vanguard, support, guerrilla, midfielder, rearguard) 與戰術策略',
    inputSchema: {
      type: 'object',
      properties: {
        leaderId: { type: 'string' },
        members: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              characterId: { type: 'string' },
              position: { type: 'string', enum: ['vanguard', 'support', 'guerrilla', 'midfielder', 'rearguard'] }
            },
            required: ['characterId', 'position']
          }
        },
        departureMode: { type: 'string', enum: ['manual_captain', 'full_ready_auto', 'fill_wait'] }
      },
      required: ['leaderId', 'members']
    }
  },
  {
    name: 'game_dispatch_mission',
    description: '派遣隊伍出擊指定委託副本。出發瞬間建立不可變深拷貝快照，城鎮角色本體完全無鎖，委託在後台獨立模擬推進',
    inputSchema: {
      type: 'object',
      properties: {
        commissionId: { type: 'string' },
        partyId: { type: 'string' }
      },
      required: ['commissionId']
    }
  },
  {
    name: 'game_advance_story',
    description: '在設施或主線節點觸發劇情對話推進與分支抉擇，推進 Act 章節或解鎖新地標',
    inputSchema: {
      type: 'object',
      properties: {
        actId: { type: 'string' },
        choiceIndex: { type: 'number' },
        npcId: { type: 'string' }
      },
      required: ['actId']
    }
  },
  {
    name: 'game_get_world_telemetry',
    description: '[管理與蒙地卡羅專用] 獲取全服委託通關率、銀幣經濟通膨指標與 NPC 派駐狀態',
    inputSchema: { type: 'object', properties: { filterRegion: { type: 'string' } } }
  },
  {
    name: 'game_look',
    description: '觀察當前環境與狀態，回傳 5-Block 壓縮感官視窗 ([STATUS], [LOCATION], [DIALOGUE], [IRC], [ACTIONS])',
    inputSchema: { type: 'object', properties: { characterId: { type: 'string' } } }
  },
  {
    name: 'game_act',
    description: '執行經語義合法性閘門校驗的作用域動作 (Scoped Action，如 choose:1, facility:blacksmith, tab:story)',
    inputSchema: { type: 'object', properties: { characterId: { type: 'string' }, action: { type: 'string' } }, required: ['action'] }
  },
  {
    name: 'agent_read_notes',
    description: '讀取冒險者私人記憶筆記本 (最長 16KB 純文字)',
    inputSchema: { type: 'object', properties: { characterId: { type: 'string' } }, required: ['characterId'] }
  },
  {
    name: 'agent_write_notes',
    description: '覆寫冒險者私人記憶筆記本 (最長 16KB 純文字)',
    inputSchema: { type: 'object', properties: { characterId: { type: 'string' }, content: { type: 'string' } }, required: ['characterId', 'content'] }
  }
];

export const ADVENTURER_TOOL_NAMES = [
  'game_auth',
  'game_get_affordances',
  'game_create_character',
  'game_visit_facility',
  'game_interact_npc',
  'game_chat_irc',
  'game_read_board',
  'game_form_party',
  'game_dispatch_mission',
  'game_advance_story',
  'game_look',
  'game_act',
  'agent_read_notes',
  'agent_write_notes'
];

export const ADMIN_TOOL_NAMES = [
  ...ADVENTURER_TOOL_NAMES,
  'game_get_world_telemetry'
];

export function formatJsonRpcSuccess(id: string | number, result: any) {
  return { jsonrpc: '2.0', id, result };
}

export function formatJsonRpcError(id: string | number, code: number, message: string) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}
