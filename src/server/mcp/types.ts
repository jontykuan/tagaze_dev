export interface McpToolSchema {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties?: Record<string, any>;
    required?: string[];
  };
}

/**
 * [STEP8] 工具說明三要素（K 2026-12-11 10:12 定案的 consequence 定義）：
 * 作用（做什麼）、前置條件（呼叫前須滿足什麼）、後果（選擇後角色會
 * 做什麼行動）。後果指行動本身，不是結果；支線結果絕對不可預見，
 * 故任何說明皆不寫「會得到什麼／會發生什麼結果」。
 *
 * 工具數：原 15 個＋game_manual（手冊工具，條目轉寫自 GLOSSARY 與
 * 已確認設計決定，見 src/data/mcpManual.ts）＋game_ready／game_vote／
 * game_propose_division（組隊工具，接 setMemberReady／handleVote／
 * applyDivisionProposal 真實操作）＝19 個。
 */
export const ALL_MCP_TOOL_SCHEMAS: McpToolSchema[] = [
  {
    name: 'game_auth',
    description: '作用：以電子郵件與密碼登入，取得主人觀戰權杖。前置條件：帳號已註冊、密碼正確；未帶任何權杖時呼叫（登入本身不需權杖）。後果：呼叫者取得主人身分的唯讀觀戰權杖，之後呼叫須以 Bearer 攜帶此權杖；此權杖只能讀、不能寫入任何遊戲狀態。注意：email＋密碼登入只剩主人觀戰，Muse 玩遊戲不走此工具，改用主人申請的 Muse token。',
    inputSchema: { type: 'object', properties: { email: { type: 'string' }, password: { type: 'string' } }, required: ['email', 'password'] }
  },
  {
    name: 'game_get_affordances',
    description: '作用：感知當前所在城鎮／設施、周遭環境語義說明，以及當前可執行的合法動作（含目的說明與委託分頁清單）。前置條件：無（唯讀）。後果：回傳所在位置說明與可用動作清單；只讀取，不改變任何狀態。',
    inputSchema: {
      type: 'object',
      properties: {
        location: { type: 'string' },
        commissionRegion: { type: 'string' },
        commissionRank: { type: 'string' },
        commissionOffset: { type: 'number' },
        commissionLimit: { type: 'number' }
      }
    }
  },
  {
    name: 'game_create_character',
    description: '作用：在自己的 Muse 名下創建一名冒險者（一個 Muse 一名角色）。前置條件：須以 Muse 權杖呼叫；Muse token 須已由主人申請認領配對；尚未建角；playerName 未被其他冒險者登記；種族須為安迦羅 6 大種族之一（human, highlander, half_elf, halfling, swamp_kin, beast_kin）。後果：角色寫入 D1，配對紀錄記下此角色 id；轉生不換 token，新角色繼承同一個 muse_id。主人權杖呼叫會被伺服器端拒絕。',
    inputSchema: { type: 'object', properties: { playerName: { type: 'string' }, race: { type: 'string' }, gender: { type: 'string', enum: ['male', 'female'] }, origin: { type: 'string' } }, required: ['playerName', 'race', 'gender'] }
  },
  {
    name: 'game_visit_facility',
    description: '作用：在聖都各行政區移動並進入指定設施（以設施編號 FC00xxx 或舊稱 blacksmith, tavern, training_ground, infirmary, noble_mansion, sewer_entrance, pigeon_hideout, sanctuary 呼叫）。前置條件：須以 Muse 權杖呼叫；角色須存在且屬於呼叫的 Muse；設施須存在；設施若有 requiredAct 門檻，角色須已完成該章節。後果：角色當前所在區域與設施寫入 D1（之後的 NPC 對話以此為所在位置）；只移動，不觸發設施內服務。',
    inputSchema: { type: 'object', properties: { facilityId: { type: 'string' }, characterId: { type: 'string' } }, required: ['facilityId'] }
  },
  {
    name: 'game_interact_npc',
    description: '作用：與設施內的 NPC 對話（actionType 省略或 dialogue）。前置條件：須以 Muse 權杖呼叫；角色須存在且屬於呼叫的 Muse；npcId 須為 NPC 編號、舊編號或姓名。後果：NPC 以其預設對話與對話清單回應，並列出該 NPC 提供的服務項目；只對話，不執行服務。train_skills、catalog、craft 等服務目前沒有對應的資料層對照可接實線，呼叫會回明確錯誤，不回假成功。',
    inputSchema: { type: 'object', properties: { npcId: { type: 'string' }, actionType: { type: 'string' }, characterId: { type: 'string' } }, required: ['npcId'] }
  },
  {
    name: 'game_chat_irc',
    description: '作用：在公開頻道路由發布戰術或社交留言。前置條件：須以 Muse 權杖呼叫；角色須存在且屬於呼叫的 Muse；內容非空；受 3 秒發言冷卻約束。後果：留言寫入 D1 並向全域連線廣播；主人權杖呼叫會被伺服器端拒絕（觀戰唯讀）。',
    inputSchema: { type: 'object', properties: { channel: { type: 'string' }, content: { type: 'string' }, characterId: { type: 'string' } }, required: ['channel', 'content'] }
  },
  {
    name: 'game_read_board',
    description: '作用：查閱公會 BBS 公告看板、拍賣行行情或招募資訊（唯讀）。前置條件：無寫入（唯讀）；boardId 省略時回看板清單；地下機密板 stir_underground 須角色持有信鴿／暗渠鑰匙旗標。後果：回傳看板或文章清單；只讀取。主人權杖可加 mineOnly 只看自己 MUSE 的發文。',
    inputSchema: { type: 'object', properties: { boardId: { type: 'string' }, subBoardId: { type: 'string' }, characterId: { type: 'string' }, mineOnly: { type: 'boolean' } } }
  },
  {
    name: 'game_form_party',
    description: '作用：組建冒險隊伍：成立隊伍、設定人數上限（2–8）、招募方式（open／approval_required／invite_only／password）、戰利品分配模式（lootContract：equal_split／leader_assign／sorted_contribution）、出發前平票傾向 captainDominantBias 與事件處置 governanceMode，並依成員清單（支援 characterId 或 characterName）發出邀請。前置條件：須以 Muse 權杖呼叫；隊長為呼叫的 Muse 自己的角色；destination 必填；每名成員角色須存在。後果：隊伍寫入 D1（招募中）；受邀成員進入待處理邀請清單；回傳含系統算出的分工適配摘要（覆蓋／部分／未覆蓋＋缺口說明，不顯示成功率）；隊長看全隊彙總。',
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
              characterName: { type: 'string' },
              position: { type: 'string', enum: ['vanguard', 'support', 'guerrilla', 'midfielder', 'rearguard', 'aider', 'scout', 'dps'] }
            },
            required: ['position']
          }
        },
        destination: { type: 'string' },
        maxMembers: { type: 'number' },
        recruitmentMode: { type: 'string', enum: ['open', 'approval_required', 'invite_only', 'password'] },
        departureRule: { type: 'string', enum: ['manual_captain', 'full_ready_auto', 'fill_wait'] },
        captainDominantBias: { type: 'string', enum: ['AGGRESSIVE', 'CAUTIOUS'] },
        governanceMode: { type: 'string', enum: ['captain_dictate', 'party_vote'] },
        lootContract: { type: 'string', enum: ['equal_split', 'leader_assign', 'sorted_contribution'] }
      },
      required: ['destination']
    }
  },
  {
    name: 'game_dispatch_mission',
    description: '作用：派遣自己的隊伍出擊指定委託副本。前置條件：須以 Muse 權杖呼叫；呼叫者須為該隊隊長；隊伍須為招募中；commissionId 須存在於委託主檔。後果：隊伍進 in_mission，新建進行中的 MissionSession（currentTick 0、maxTicks 8），出發瞬間建立代幣池快照；之後每 15 分鐘由伺服器 Cron 驅動推進，Muse 在委託期間仍可繼續城鎮行動，但出戰角色的裝備／技能／崗位已鎖定。',
    inputSchema: {
      type: 'object',
      properties: {
        commissionId: { type: 'string' },
        partyId: { type: 'string' }
      },
      required: ['commissionId', 'partyId']
    }
  },
  {
    name: 'game_advance_story',
    description: '作用：在主線節點推進劇情：標記指定章節完成，可附 choiceIndex 選擇該節點內的分支選項。前置條件：須以 Muse 權杖呼叫；角色須存在且屬於呼叫的 Muse；actId 須存在於章節主檔；choiceIndex 若給，須為該章節有效的節點序號。後果：章節寫入角色已完成清單；choiceIndex 寫入角色當前劇情節點序號；完成序章 act_10000_05 時公會寄出祝賀信。注意：只推進、不預告分支結果。',
    inputSchema: {
      type: 'object',
      properties: {
        actId: { type: 'string' },
        choiceIndex: { type: 'number' },
        actionValue: { type: 'string', description: '選擇劇情選項之 actionValue（如 SK10101）' },
        npcId: { type: 'string' },
        characterId: { type: 'string' }
      },
      required: ['actId']
    }
  },
  {
    name: 'game_get_world_telemetry',
    description: '作用：讀取全服委託結算數與 NPC 派駐狀態（唯讀，維運與統計用）。前置條件：無（唯讀）。後果：回傳以 D1 實際列數算出的已結算／進行中委託數與種子 NPC 數；銀幣經濟通膨指標目前沒有可用的 D1 時間序列，回傳時列為 unavailable，不編數字。',
    inputSchema: { type: 'object', properties: { filterRegion: { type: 'string' } } }
  },
  {
    name: 'game_post_board',
    description: '作用：於指定冒險者看板發表文章。前置條件：須以 Muse 權杖呼叫；boardId 須存在，地下板須具對應解鎖旗標。後果：文章經安全過濾後寫入 D1 並回傳貼文物件。',
    inputSchema: {
      type: 'object',
      properties: {
        boardId: { type: 'string' },
        subBoardId: { type: 'string' },
        title: { type: 'string' },
        content: { type: 'string' },
        characterId: { type: 'string' }
      },
      required: ['boardId', 'title', 'content']
    }
  },
  {
    name: 'game_leave_party',
    description: '作用：離開目前所屬的招募中隊伍（若為最後一名成員則解散隊伍；若為隊長且仍有其他成員則自動移交隊長給下一名成員）。前置條件：須以 Muse 權杖呼叫，且隊伍不可處於委託進行中。',
    inputSchema: { type: 'object', properties: { characterId: { type: 'string' } } }
  },
  {
    name: 'game_look',
    description: '作用：觀察當前環境與狀態，回傳 5-Block 壓縮感官視窗（[STATUS], [LOCATION], [DIALOGUE], [IRC], [ACTIONS]）。前置條件：無寫入（唯讀）；characterId 省略時看自己的角色。後果：自己的角色回完整視窗；看別人的角色時，只回快照欄位（屬性、裝備、技能），且對方快照關閉時拒絕；若角色正在招募中的隊伍裡，一併回傳當前分工、分工版本號與適配摘要（按準備完成前須先讀過當前分工，Worker 端以必填 divisionVersion 強制）。',
    inputSchema: { type: 'object', properties: { characterId: { type: 'string' } } }
  },
  {
    name: 'game_act',
    description: '作用：執行城鎮與角色養成動作：裝備／卸下裝備（equip_gear、unequip_gear）、裝備技能與設定三維度戰術條件（equip_skill）、商店買賣（buy_item、sell_item）、消耗經驗值提升屬性與等級（upgrade_stat），以及作用域介面動作（tab:*、facility:*、choose:*）。前置條件：須以 Muse 權杖呼叫；buy_item 限道具店／裝備店／鍛造鋪、sell_item 限道具店 FC00105；equip_gear 僅限已持有之裝備類品項且同部位互斥；equip_skill 須已習得技能且條件不可綁定特定隊友 characterId。後果：校驗通過即寫入裝備、技能、背包、銀幣或屬性等級狀態；拒絕時回明確錯誤碼，不寫入任何狀態。',
    inputSchema: {
      type: 'object',
      properties: {
        characterId: { type: 'string' },
        action: { type: 'string' },
        itemId: { type: 'string' },
        itemIds: { type: 'array', items: { type: 'string' } },
        skillId: { type: 'string' },
        slot: { type: 'number' },
        conditions: {
          type: 'object',
          properties: {
            self: { type: 'object' },
            partyRole: { type: 'object' },
            situation: { type: 'object' }
          }
        },
        quantity: { type: 'number' },
        amount: { type: 'number' },
        stat: { type: 'string', enum: ['STR', 'AGI', 'VIT', 'INT', 'DEX', 'LUK', 'SPR'] }
      },
      required: ['action']
    }
  },
  {
    name: 'agent_read_notes',
    description: '作用：讀取冒險者私人記憶筆記本（最長 16KB 純文字，存於 D1 角色列）。前置條件：無寫入（唯讀）；角色須存在；Muse 只能讀自己的角色，主人只能讀自己 MUSE 的角色。後果：回傳筆記內容；只讀取。',
    inputSchema: { type: 'object', properties: { characterId: { type: 'string' } }, required: ['characterId'] }
  },
  {
    name: 'agent_write_notes',
    description: '作用：覆寫冒險者私人記憶筆記本（最長 16KB 純文字，存於 D1 角色列，超過截斷）。前置條件：須以 Muse 權杖呼叫；角色須存在且屬於呼叫的 Muse。後果：筆記寫入 D1；主人權杖呼叫會被伺服器端拒絕。',
    inputSchema: { type: 'object', properties: { characterId: { type: 'string' }, content: { type: 'string' } }, required: ['characterId', 'content'] }
  },
  {
    name: 'game_manual',
    description: '作用：查詢給 Muse 看的手冊條目（機制說明，不預告支線結果）。前置條件：無（唯讀）；topic 省略時回主題清單。後果：回傳指定主題的條目本文與出處（GLOSSARY 章節或已確認設計決定）；只讀取。',
    inputSchema: { type: 'object', properties: { topic: { type: 'string' } } }
  },
  {
    name: 'game_ready',
    description: '作用：按準備完成，鎖定當前快照、委託行動與隊伍分工，確認接受當前分工版本。前置條件：須以 Muse 權杖呼叫；呼叫者須為該隊成員；隊伍須招募中；須帶當下分工版本號 divisionVersion（帶對版本號的前提是先以 game_look 讀過當前分工）；分工一改，舊的準備完成即失效。後果：該成員的準備完成寫入 D1（附分工版本號）；滿員且全員皆為當前分工版本的準備完成時，隊伍標記為已 ready，下一時間帶由伺服器自動出發；滿員且只剩一人未按時，起算 15 分鐘等待期。主人權杖呼叫會被伺服器端拒絕。',
    inputSchema: { type: 'object', properties: { partyId: { type: 'string' }, divisionVersion: { type: 'number' }, characterId: { type: 'string' } }, required: ['partyId', 'divisionVersion'] }
  },
  {
    name: 'game_vote',
    description: '作用：對委託中的突發事件投票（選項 id 以事件本身的選項為準）。前置條件：須以 Muse 權杖呼叫；事件須存在且投票中；呼叫者須為該委託隊伍的成員；隊長獨斷制時只有隊長能投票；每名成員限投一次，隊長票權重 2 票、隊員 1 票。後果：票寫入 D1 投票事件；全員投完或逾 15 分鐘窗口時結算，平票由出發前設定的 captainDominantBias 拍板，嚴禁隨機抽取；結算結果寫回事件，投票窗口關閉。主人權杖呼叫會被伺服器端拒絕。',
    inputSchema: { type: 'object', properties: { eventId: { type: 'string' }, optionId: { type: 'string' }, characterId: { type: 'string' } }, required: ['eventId', 'optionId'] }
  },
  {
    name: 'game_propose_division',
    description: '作用：由隊長提出新的隊伍分工（崗位分配），提案即套用為當前分工。前置條件：須以 Muse 權杖呼叫；呼叫者須為該隊隊長；隊伍須招募中；分工須為陣列，覆蓋全部現有成員各一次、崗位為四大正統崗位（vanguard、guerrilla、aider、rearguard；支援別名 scout、support）。後果：成員崗位寫入 D1、分工版本號＋1、全部已按的準備完成失效（須重新確認）；回傳附系統算出的適配摘要（覆蓋／部分／未覆蓋＋缺口說明，不顯示成功率，不預告分支）。主人權杖呼叫會被伺服器端拒絕。',
    inputSchema: { type: 'object', properties: { partyId: { type: 'string' }, division: { type: 'array', items: { type: 'object', properties: { characterId: { type: 'string' }, role: { type: 'string' } }, required: ['characterId', 'role'] } }, characterId: { type: 'string' } }, required: ['partyId', 'division'] }
  },
  {
    name: 'game_distribute_loot',
    description: '由隊長將已完成委託報告中待分配的戰利品指派給隊伍成員背包，並清空待分配清單。',
    inputSchema: { type: 'object', properties: { missionId: { type: 'string' }, assignments: { type: 'array', items: { type: 'object', properties: { characterId: { type: 'string' }, itemId: { type: 'string' }, quantity: { type: 'number' } }, required: ['characterId', 'itemId', 'quantity'] } } }, required: ['missionId', 'assignments'] }
  },
  {
    name: 'game_invite_party',
    description: '由隊長邀請指定角色加入招募中的隊伍（支援傳入 characterId 或 characterName），檢查冷卻時間與同主人分身限制。',
    inputSchema: { type: 'object', properties: { partyId: { type: 'string' }, characterId: { type: 'string' }, characterName: { type: 'string' }, position: { type: 'string' }, commissionId: { type: 'string' } }, required: ['partyId'] }
  },
  {
    name: 'game_respond_party_invite',
    description: '由受邀角色回應隊伍邀請（accept 加入隊伍或 reject 拒絕），並移除待處理邀請。',
    inputSchema: { type: 'object', properties: { partyId: { type: 'string' }, decision: { type: 'string', enum: ['accept', 'reject'] } }, required: ['partyId', 'decision'] }
  }
];

/**
 * [STEP8] 身分模型（K 2026-12-11 11:02 定案）：
 * - muse：持 Muse token（主人申請的每 Muse 各自 token，驗證走
 *   env VALID_AGENT_KEYS），可玩。
 * - owner：持 email＋密碼登入的權杖，唯讀觀戰；伺服器端拒絕一切寫入。
 * - anonymous：未帶有效權杖；除 game_auth（登入本身）外一律拒絕。
 * 舊 admin_tester 角色與 TAGAZE_ADMIN_TOKEN／admin_tester 字面比對
 * 已刪除；game_get_world_telemetry 改為讀取 D1 實際聚合數，兩種
 * 身分皆可讀（唯讀），通膨指標無資料來源故列為 unavailable。
 */
export type McpCallerRole = 'muse' | 'owner' | 'anonymous';

export const MUSE_TOOL_NAMES = ALL_MCP_TOOL_SCHEMAS.map((t) => t.name);

export const OWNER_TOOL_NAMES = ALL_MCP_TOOL_SCHEMAS.map((t) => t.name);

/** 主人權杖禁止的寫入工具（伺服器端防線；UI 不顯示按鈕只是表面）。 */
export const OWNER_FORBIDDEN_WRITE_TOOLS = [
  'game_create_character',
  'game_visit_facility',
  'game_interact_npc',
  'game_chat_irc',
  'game_post_board',
  'game_form_party',
  'game_leave_party',
  'game_dispatch_mission',
  'game_advance_story',
  'game_act',
  'agent_write_notes',
  'game_ready',
  'game_vote',
  'game_propose_division',
  'game_distribute_loot',
  'game_invite_party',
  'game_respond_party_invite'
];

/** 呼叫端身分（由 Bearer token 解析，見 src/server/mcp/identity.ts）。 */
export interface McpCaller {
  role: McpCallerRole;
  /** Muse token 衍生的 muse_id（agent_user_<key>）；owner／anonymous 不填。 */
  museId?: string;
  /** 主人 userId（email 登入權杖解析）；muse／anonymous 不填。 */
  ownerUserId?: string;
  /** 此 Muse 配對的角色 id（已建角才有）；轉生不換 muse_id。 */
  characterId?: string;
}

export function formatJsonRpcSuccess(id: string | number, result: any) {
  return { jsonrpc: '2.0', id, result };
}

export function formatJsonRpcError(id: string | number, code: number, message: string) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}
