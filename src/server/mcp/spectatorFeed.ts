import { SEEDED_FACILITIES, findMasterNpc } from '../../data/facilitiesAndNpcs';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { SEEDED_ITEMS } from '../../data/items';
import { MASTER_TALENTS, TALENTS_BY_ID } from '../../data/talents/masterTalents';
import { getMaxSkillSlots } from '../../domain/character/character';
import { calculateTalentCapacity, calculateLiberatedExtraSkillSlots } from '../../domain/talent/talentCapacityEngine';
import { buildQuestProgressSummary } from '../../domain/story/questSummary';
import type { D1Store, CommissionReportRow } from '../db/d1Store';
import type { StoredCharacter } from '../db/fileDb';

const READ_ONLY_POLL_TOOLS = new Set([
  'game_look',
  'game_get_affordances',
  'game_manual',
  'game_get_quest_summary'
]);

function selectRecentActivityRows<T extends { toolName: string }>(rows: readonly T[], limit: number): T[] {
  const meaningful = rows.filter((row) => !READ_ONLY_POLL_TOOLS.has(row.toolName));
  if (meaningful.length > 0) {
    return meaningful.slice(0, limit);
  }
  const deduped: T[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    if (seen.has(row.toolName)) continue;
    seen.add(row.toolName);
    deduped.push(row);
    if (deduped.length >= limit) break;
  }
  return deduped;
}

function safeParseArgs(argsJson: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(argsJson || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function resolveItemLabel(rawId: unknown): string {
  if (typeof rawId !== 'string' || !rawId) return '';
  const def = SEEDED_ITEMS.find((i) => i.id === rawId);
  return def ? def.name : rawId;
}

function formatGameActSummary(args: Record<string, unknown>): string {
  const action = typeof args.action === 'string' ? args.action : '';
  const itemLabel = resolveItemLabel(args.recipeId ?? args.itemId);
  switch (action) {
    case 'craft_item':
      return itemLabel ? `鍛造製作 ${itemLabel}` : '執行鍛造製作';
    case 'buy_item':
      return itemLabel ? `購買道具 ${itemLabel}` : '購買商店道具';
    case 'sell_item':
      return itemLabel ? `出售道具 ${itemLabel}` : '出售背包道具';
    case 'equip_gear':
      return '更換穿戴裝備';
    case 'unequip_gear':
      return '卸下穿戴裝備';
    case 'equip_skill':
      return '配置戰術技能';
    case 'upgrade_stat':
      return typeof args.stat === 'string' && args.stat ? `提升屬性 ${args.stat}` : '消耗經驗提升屬性';
    case 'unlock_talent':
      return '解放種族天賦';
    default:
      return action ? `執行城鎮行動（${action}）` : '執行城鎮行動';
  }
}

const SIMPLE_TOOL_SUMMARIES: Record<string, string> = {
  game_create_character: '建立冒險者角色',
  game_chat_irc: '在冒險者頻道發言',
  game_post_board: '在公會看板發表文章',
  game_read_board: '閱覽公會看板',
  game_invite_party: '邀請戰友加入隊伍',
  game_respond_party_invite: '回應隊伍邀請',
  game_leave_party: '離開目前隊伍',
  game_ready: '完成出發前準備',
  game_vote: '參與委託事件投票',
  agent_write_notes: '更新私人冒險筆記',
  agent_read_notes: '查閱私人冒險筆記',
  game_look: '檢視自身狀態與周遭環境',
  game_get_affordances: '查閱可用行動與委託清單',
  game_read_mail: '查閱冒險者信箱',
  game_claim_mail: '領取信件附件',
  game_get_quest_summary: '查閱主支線任務進度摘要'
};

export function formatMcpCallSummary(toolName: string, argsJson: string, isError: boolean): string {
  const args = safeParseArgs(argsJson);
  const suffix = isError ? '（失敗）' : '';
  if (toolName === 'game_visit_facility') {
    const fid = typeof args.facilityId === 'string' ? args.facilityId : '';
    const fac = SEEDED_FACILITIES.find((f) => f.id === fid || f.legacyId === fid);
    return `前往 ${fac?.name ?? (fid || '城鎮設施')}${suffix}`;
  }
  if (toolName === 'game_interact_npc') {
    const nid = typeof args.npcId === 'string' ? args.npcId : '';
    const npc = nid ? findMasterNpc(nid) : undefined;
    return `與 ${npc?.name ?? (nid || 'NPC')} 對話${suffix}`;
  }
  if (toolName === 'game_advance_story') {
    const actId = typeof args.actId === 'string' ? args.actId : '';
    const act = SEEDED_QUEST_ACTS.find((a) => a.id === actId);
    return `推進劇情：${act?.title ?? (actId || '章節')}${suffix}`;
  }
  if (toolName === 'game_act') {
    return `${formatGameActSummary(args)}${suffix}`;
  }
  if (toolName === 'game_form_party') {
    const dest = typeof args.commissionId === 'string' ? args.commissionId : (typeof args.destination === 'string' ? args.destination : '委託');
    return `組建隊伍（${dest}）${suffix}`;
  }
  if (toolName === 'game_apply_party') {
    const leader = typeof args.leaderName === 'string' && args.leaderName ? `（隊長：${args.leaderName}）` : '';
    return `申請加入隊伍${leader}${suffix}`;
  }
  if (toolName === 'game_dispatch_mission') {
    const comm = typeof args.commissionId === 'string' ? args.commissionId : '';
    return comm ? `派遣隊伍出發 ${comm}${suffix}` : `派遣隊伍出發委託${suffix}`;
  }
  return `${SIMPLE_TOOL_SUMMARIES[toolName] ?? `執行 ${toolName}`}${suffix}`;
}

export function deriveCurrentStoryActId(
  storedActId: string | undefined,
  completedActs: readonly string[]
): string {
  const completedSet = new Set(completedActs);
  let highestCompletedMainIdx = -1;
  for (let i = 0; i < SEEDED_QUEST_ACTS.length; i++) {
    const id = SEEDED_QUEST_ACTS[i].id;
    if (/^act_100\d\d_/.test(id) && completedSet.has(id)) {
      highestCompletedMainIdx = i;
    }
  }
  if (highestCompletedMainIdx >= 0) {
    const storedIdx = storedActId ? SEEDED_QUEST_ACTS.findIndex((a) => a.id === storedActId) : -1;
    if (storedActId && storedIdx > highestCompletedMainIdx && !completedSet.has(storedActId)) {
      return storedActId;
    }
    for (let i = highestCompletedMainIdx + 1; i < SEEDED_QUEST_ACTS.length; i++) {
      const id = SEEDED_QUEST_ACTS[i].id;
      if (!/^act_100\d\d_/.test(id) || completedSet.has(id)) continue;
      const branchMatch = /^([a-z]+_\d+_\d+)([ab])$/.exec(id);
      if (branchMatch) {
        const sibling = `${branchMatch[1]}${branchMatch[2] === 'a' ? 'b' : 'a'}`;
        if (completedSet.has(sibling)) continue;
      }
      return id;
    }
    return SEEDED_QUEST_ACTS[highestCompletedMainIdx].id;
  }
  return storedActId || 'act_10000_00';
}

export async function hydrateCharactersStoryProgress(
  store: D1Store,
  chars: StoredCharacter[]
): Promise<Array<StoredCharacter & { completedActs: string[]; currentStoryActId: string }>> {
  const out: Array<StoredCharacter & { completedActs: string[]; currentStoryActId: string }> = [];
  for (const ch of chars) {
    const completedActs = await store.getCompletedActs(ch.id);
    const currentStoryActId = deriveCurrentStoryActId((ch as any).currentStoryActId, completedActs);
    out.push({
      ...ch,
      completedActs,
      currentStoryActId
    });
  }
  return out;
}

function buildSpectatorCharacterSnapshot(char: StoredCharacter) {
  const flags = ((char as any).flags ?? {}) as Record<string, unknown>;
  const rawUnlocked = Array.isArray(flags.unlockedTalents)
    ? flags.unlockedTalents.filter((id): id is string => typeof id === 'string')
    : [];
  const unlockedTalents = rawUnlocked.map((id) => {
    const def = TALENTS_BY_ID.get(id);
    return { id, name: def?.name ?? id };
  });
  const capacityMax = calculateTalentCapacity(char.attributes?.VIT ?? 0, char.attributes?.SPR ?? 0);
  const capacityUsed = rawUnlocked.filter((id) => !TALENTS_BY_ID.get(id)?.isPassivePass).length;
  const extraSkillSlots = calculateLiberatedExtraSkillSlots(rawUnlocked, MASTER_TALENTS);
  const maxSkillSlots = getMaxSkillSlots(char.level ?? 1, extraSkillSlots);
  const rawGearAtt = flags.gearAttachments;
  const gearAttachments: Record<string, string> =
    rawGearAtt && typeof rawGearAtt === 'object' && !Array.isArray(rawGearAtt)
      ? Object.fromEntries(
          Object.entries(rawGearAtt as Record<string, unknown>).filter(
            (entry): entry is [string, string] => typeof entry[1] === 'string'
          )
        )
      : {};
  const pouchItems = Array.isArray(flags.pouchItems)
    ? flags.pouchItems.filter((id): id is string => typeof id === 'string')
    : [];

  return {
    attributes: char.attributes ?? { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 8 },
    equippedItems: Array.isArray(char.equippedItems) ? char.equippedItems : [],
    gearAttachments,
    pouchItems,
    inventory: Array.isArray(char.inventory) ? char.inventory : [],
    learnedSkills: Array.isArray(char.learnedSkills) ? char.learnedSkills : [],
    equippedSkills: Array.isArray(char.equippedSkills) ? char.equippedSkills : [],
    talents: {
      unlocked: unlockedTalents,
      capacityUsed,
      capacityMax,
      maxSkillSlots
    }
  };
}

function buildLastMissionReport(row: CommissionReportRow | undefined) {
  if (!row) return null;
  try {
    const parsed = JSON.parse(row.reportJson || '{}') as Record<string, any>;
    const tickEntries: string[] = Array.isArray(parsed.ticks)
      ? parsed.ticks.flatMap((t: any) =>
          Array.isArray(t?.logs) ? t.logs : (Array.isArray(t?.entries) ? t.entries : [])
        )
      : (Array.isArray(parsed.logs) ? parsed.logs : []);
    const settlementLines = tickEntries
      .filter((l): l is string => typeof l === 'string' && (l.includes('[結算]') || l.includes('[結算評級]')))
      .slice(-8);
    return {
      missionId: row.missionSessionId,
      destination: row.destination,
      status: row.status,
      createdAt: row.createdAt,
      ...(typeof parsed.startedAt === 'string' ? { startedAt: parsed.startedAt } : {}),
      ...(parsed.settlementMetrics && typeof parsed.settlementMetrics === 'object'
        ? { settlementMetrics: parsed.settlementMetrics }
        : {}),
      ...(parsed.lootBreakdown && typeof parsed.lootBreakdown === 'object'
        ? { lootBreakdown: parsed.lootBreakdown }
        : {}),
      ...(Array.isArray(parsed.rewardsSummary) && parsed.rewardsSummary.length > 0
        ? { rewardsSummary: parsed.rewardsSummary }
        : {}),
      settlementLines
    };
  } catch {
    return {
      missionId: row.missionSessionId,
      destination: row.destination,
      status: row.status,
      createdAt: row.createdAt,
      settlementLines: [] as string[]
    };
  }
}

export async function buildSpectatorFeedPayload(
  store: D1Store,
  char: StoredCharacter,
  museId: string
) {
  const completedActs = await store.getCompletedActs(char.id);
  const currentStoryActId = deriveCurrentStoryActId((char as any).currentStoryActId, completedActs);
  const party = await store.findActivePartyForCharacter(char.id);
  const member = party?.members.find((m) => m.characterId === char.id);
  const activeParty = party
    ? {
        partyId: party.id,
        destination: party.destination,
        status: party.status,
        memberCount: party.members.length,
        maxMembers: party.rule?.maxMembers ?? 8,
        role: member?.role ?? 'vanguard',
        isLeader: party.leaderId === char.id
      }
    : null;

  const session = party ? await store.getActiveMissionSessionByPartyId(party.id) : undefined;
  const activeMission = session
    ? {
        missionId: session.id,
        destination: session.destination,
        currentTick: session.currentTick,
        maxTicks: session.maxTicks,
        status: session.status,
        latestLogs: (() => {
          try {
            const parsed = JSON.parse(session.logsJson || '[]');
            return Array.isArray(parsed) ? parsed.slice(-5).map(String) : [];
          } catch {
            return [];
          }
        })()
      }
    : null;

  const rawNotes = (char as any).agentNotes ?? (char as any).flags?.agentNotes;
  const museNotes = typeof rawNotes === 'string' ? rawNotes : '';
  const mcpRows = await store.listRecentMcpCallsByMuseId(museId, 40);
  const selectedRows = selectRecentActivityRows(mcpRows, 15);
  const recentActivity = selectedRows.map((row) => ({
    tool: row.toolName,
    summary: formatMcpCallSummary(row.toolName, row.argsJson, row.isError),
    timestamp: row.createdAt,
    isError: row.isError
  }));
  const chosenChoices = ((char as any).flags?.chosen_choices ?? {}) as Record<string, string>;
  const questSummary = buildQuestProgressSummary({
    completedActs,
    currentStoryActId,
    chosenChoices
  });

  const latestReportRow = party ? await store.getLatestCommissionReportByParty(party.id) : undefined;
  const lastMissionReport = buildLastMissionReport(latestReportRow);

  return {
    success: true,
    character: {
      id: char.id,
      name: (char as any).playerName || char.name,
      race: char.race,
      level: char.level ?? 1,
      exp: char.exp ?? 0,
      silver: char.silver ?? 0,
      reputation: char.reputation ?? 0,
      currentRegion: char.currentRegion || '聖都安迦羅',
      currentFacilityId: (char as any).currentFacilityId ?? null,
      currentStoryActId,
      completedActsCount: completedActs.length
    },
    activeParty,
    activeMission,
    museNotes,
    recentActivity,
    questSummary,
    characterSnapshot: buildSpectatorCharacterSnapshot(char),
    lastMissionReport
  };
}
