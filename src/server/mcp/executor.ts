import { isToolAllowedForRole } from './toolRegistry';
import type { McpCallerRole } from './toolRegistry';
import { gameDataRepo } from '../db/repository';
import { fileDb } from '../db/fileDb';
import { formatCompressedViewport } from '../../domain/viewport/viewportFormatter';
import { checkActionAffordance } from '../../domain/affordance/actionPermissionGate';
import { globalAgentScratchpad } from '../agent/agentScratchpad';

export interface McpExecutionResult {
  content: Array<{ type: 'text'; text: string }>;
  isError: boolean;
}

export async function executeMcpTool(
  name: string,
  args: any,
  role: McpCallerRole = 'adventurer'
): Promise<McpExecutionResult> {
  if (!isToolAllowedForRole(name, role)) {
    return {
      content: [{ type: 'text', text: `[PERMISSION_DENIED] Role "${role}" is not authorized to call tool "${name}".` }],
      isError: true
    };
  }

  try {
    let resultPayload: any = {};

    switch (name) {
      case 'game_get_affordances':
        resultPayload = {
          currentLocation: args.location || 'ankala_city',
          semanticDescription: 'Current location: Ankala City. Districts: Upper District, Lower District, Suburban Canal.',
          availableActions: [
            { action: 'visit_facility', target: 'blacksmith', label: '前往中央鍛造鋪', purpose: '裝備修理、重鑄強化與防具鍛造' },
            { action: 'visit_facility', target: 'tavern', label: '前往公會酒館', purpose: '冒險者交流、組隊招募與接洽公會委託' },
            { action: 'visit_facility', target: 'training_ground', label: '前往衛隊訓練場', purpose: '研習各職業專屬戰技' },
            { action: 'visit_facility', target: 'infirmary', label: '前往醫務所', purpose: '解酒藥劑與生命治癒泉源' }
          ]
        };
        break;

      case 'game_form_party': {
        const partyId = `party_${Date.now()}`;
        const members = args.members || [];
        resultPayload = {
          success: true,
          partyId,
          leaderId: args.leaderId,
          memberCount: members.length,
          members,
          message: `[PARTY_FORMED] Party "${partyId}" formed with ${members.length} members.`
        };
        break;
      }

      case 'game_dispatch_mission': {
        const commissionId = args.commissionId || 'CM40001';
        const partyPositions = args.partyPositions || [];
        if (commissionId === 'CM40001') {
          const hasVanguard = partyPositions.includes('vanguard');
          const hasSupport = partyPositions.includes('support');
          const missingRoles: string[] = [];
          if (!hasVanguard) missingRoles.push('vanguard');
          if (!hasSupport) missingRoles.push('support');
          if (missingRoles.length > 0) {
            return {
              content: [{
                type: 'text',
                text: `[PARTY_QUOTA_UNMET] Commission "${commissionId}" requires at least 1 vanguard and 1 support. Missing: ${missingRoles.join(', ')}.`
              }],
              isError: true
            };
          }
        }
        resultPayload = {
          success: true,
          status: 'DISPATCHED',
          commissionId,
          departureSnapshotCreated: true,
          townInventoryLockFree: true,
          message: `[MISSION_DISPATCHED] Commission "${commissionId}" dispatched. Departure snapshot created. Town inventory lock-free. Background simulation running.`
        };
        break;
      }

      case 'game_advance_story': {
        const actId = args.actId || 'act_00';
        const choiceIndex = args.choiceIndex ?? 0;
        resultPayload = {
          success: true,
          actId,
          choiceIndex,
          message: `[STORY_ADVANCED] Act "${actId}" advanced successfully. Choice index: ${choiceIndex}.`
        };
        break;
      }

      case 'game_get_world_telemetry':
        resultPayload = {
          telemetry: {
            serverStatus: 'online',
            totalCommissionCompletions: 120,
            inflationIndex: 1.02,
            activeNpcCount: 24
          }
        };
        break;

      case 'game_look': {
        const charId = args.characterId || 'default_char';
        const viewport = formatCompressedViewport({
          statusText: `冒險者: ${charId} | 等級 1 | 體力: 100/100 | 銀幣: 50`,
          locationText: '聖都安迦羅 - 中央廣場',
          dialogueText: '無對話',
          ircLines: ['[公頻] 守衛: 願群星庇佑安迦羅。'],
          actionList: ['tab:story', 'tab:action', 'tab:party', 'facility:blacksmith', 'facility:tavern']
        });
        resultPayload = { viewport };
        break;
      }

      case 'game_act': {
        const action = args.action || '';
        const allowed = ['tab:story', 'tab:action', 'tab:party', 'facility:blacksmith', 'facility:tavern', 'choose:1', 'choose:2'];
        const gateRes = checkActionAffordance(action, allowed);
        if (!gateRes.allowed) {
          const freshViewport = formatCompressedViewport({
            statusText: `冒險者: ${args.characterId || 'default'} | 等級 1`,
            locationText: '聖都安迦羅 - 中央廣場',
            dialogueText: '無對話',
            ircLines: [],
            actionList: allowed
          });
          return {
            content: [{
              type: 'text',
              text: JSON.stringify({
                error: 'ACTION_NOT_AFFORDED',
                message: '[拒絕] 當前狀態無法執行該操作。',
                viewport: freshViewport
              })
            }],
            isError: true
          };
        }
        resultPayload = {
          success: true,
          action,
          message: `[ACTION_EXECUTED] 動作 ${action} 執行成功。`
        };
        break;
      }

      case 'agent_read_notes': {
        const notes = globalAgentScratchpad.readNotes(args.characterId || '');
        resultPayload = { success: true, characterId: args.characterId, notes };
        break;
      }

      case 'agent_write_notes': {
        globalAgentScratchpad.writeNotes(args.characterId || '', args.content || '');
        resultPayload = { success: true, characterId: args.characterId, length: (args.content || '').length };
        break;
      }

      default:
        resultPayload = { success: true, tool: name, message: `Tool ${name} executed successfully.` };
        break;
    }

    return {
      content: [{ type: 'text', text: JSON.stringify(resultPayload) }],
      isError: false
    };
  } catch (err: any) {
    return {
      content: [{ type: 'text', text: `[MCP SYSTEM ERROR] ${err.message || String(err)}` }],
      isError: true
    };
  }
}
