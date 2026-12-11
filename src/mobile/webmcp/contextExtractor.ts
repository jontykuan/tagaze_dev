import type { TerminalStore } from '../store/terminalStore';
import { formatCompressedViewport } from '../../domain/viewport/viewportFormatter';
import { SEEDED_REGIONS } from '../../data/regionsAndTowns';
import { CANONICAL_MARK_LABELS } from '../../data/navigation';
import { createDefaultNounRegistry } from '../../data/nounDataAggregator';
import { compileNounTemplate } from '../../domain/text/nounCompiler';

const defaultNounRegistry = createDefaultNounRegistry();

export interface SemanticGameContext {
  currentScreen: string;
  activeTopTab?: string;
  activeMenuSubTab?: string;
  activeObjective?: string | null;
  boardCommissions?: Array<{ id: string; title: string; dangerTier?: string; description?: string }>;
  facilityDetails?: Array<{
    facilityId: string;
    name: string;
    npcs: Array<{ id: string; name: string; role: string; services?: string[] }>;
  }>;
  character: {
    id: string;
    name: string;
    level: number;
    silver: number;
    hp: number;
    maxHp: number;
    mp: number;
    maxMp: number;
    equippedGear?: Array<{ slot?: string; itemId: string; name: string }>;
    learnedSkills?: Array<{ id: string; name: string }>;
  } | null;
  currentLocation: {
    town: string;
    regionId: string;
    district?: string;
    facility?: string;
  };
  currentStoryAct: string;
  currentStoryNodeIndex: number;
  availableActions: string[];
  commissionProgress?: {
    questId: string;
    questTitle: string;
    currentTick: number;
    totalTicks: number;
    tokenPool: {
      environmentTokens: number;
      entityTokens: number;
      settlementMarks: Record<string, number>;
    };
    activeVoting?: {
      title: string;
      options: Array<{ id: string; text: string; voteCount: number }>;
    } | null;
    tickLogs?: string[];
  } | null;
}

export function extractGameContext(store: TerminalStore): SemanticGameContext {
  const isTitle = store.appScreen === 'title';
  const isCharSelect = store.appScreen === 'character_select';
  const hasChar = !isTitle && !isCharSelect && !!(store.character && store.character.id && store.character.name !== '未知');

  let actions: string[] = [];
  if (isTitle) {
    actions = ['login', 'agent_login', 'register'];
  } else if (isCharSelect) {
    actions = ['select_character_slot', 'create_character_in_slot', 'delete_character_in_slot'];
  } else {
    actions = ['navigate_top_tab', 'select_menu_subtab', 'select_town_district', 'enter_town_facility'];
    if (store.activeTopTab === 'action') {
      actions.push('interact_npc');
    }
    if (store.activeVotingEvent) {
      actions.push('cast_incident_vote', 'resolve_incident_voting');
    }
  }

  const region = SEEDED_REGIONS.find(r => r.id === store.currentRegion) || SEEDED_REGIONS[0];

  const charStats = store.character?.combatStats;
  const currentHp = typeof charStats?.hp === 'number' ? charStats.hp : (charStats?.maxHp || 100);
  const maxHp = charStats?.maxHp || 100;
  const currentMp = typeof charStats?.mp === 'number' ? charStats.mp : (charStats?.maxMp || 50);
  const maxMp = charStats?.maxMp || 50;

  const equippedGear = (store.inventory || [])
    .filter((item: any) => item.isEquipped)
    .map((item: any) => ({ slot: item.slot, itemId: item.id, name: item.name }));

  const learnedSkills = (store.equippedSkills || [])
    .map((s: any) => ({ id: s.id, name: s.name }));

  const commissionSession = store.commissionSession;
  const activeVoting = store.activeVotingEvent;

  const curLock = typeof store.getCurrentEventLock === 'function' ? store.getCurrentEventLock() : null;
  const rawPrompt = curLock?.eventLock?.promptText;
  const activeObjective = rawPrompt ? compileNounTemplate(rawPrompt, defaultNounRegistry).text : null;

  const boardCommissions = store.activeTopTab === 'party'
    ? (store.availableCommissions || []).map((c: any) => ({
        id: c.id,
        title: c.title,
        dangerTier: c.dangerTier,
        description: c.description
      }))
    : undefined;

  const facilityDetails = store.activeTopTab === 'action'
    ? (store.dbFacilities || [])
        .filter(f => !f.regionId || f.regionId === region.id)
        .map(f => ({
          facilityId: f.id,
          name: f.name,
          npcs: (store.getFacilityNpcs?.(f.id) || f.npcs || []).map((n: any) => ({
            id: n.id,
            name: n.name,
            role: n.role,
            services: (n.services || []).map((s: any) => s.label)
          }))
        }))
    : undefined;

  const commissionProgress = commissionSession ? {
    questId: commissionSession.questId,
    questTitle: commissionSession.questTitle,
    currentTick: commissionSession.currentTick,
    totalTicks: commissionSession.totalTicks,
    tokenPool: {
      environmentTokens: commissionSession.tokenPool?.environmentTokens || 0,
      entityTokens: commissionSession.tokenPool?.entityTokens || 0,
      settlementMarks: commissionSession.tokenPool?.settlementMarks || {}
    },
    activeVoting: activeVoting ? {
      title: activeVoting.title,
      options: activeVoting.options.map((o: any) => ({ id: o.id, text: o.text, voteCount: o.voteCount }))
    } : null,
    tickLogs: commissionSession.tickLogs || []
  } : null;

  return {
    currentScreen: store.appScreen,
    activeTopTab: store.activeTopTab,
    activeMenuSubTab: store.activeMenuSubTab,
    activeObjective,
    boardCommissions,
    facilityDetails,
    character: hasChar ? {
      id: store.character.id,
      name: store.character.name,
      level: store.character.level || 1,
      silver: store.character.silver || 0,
      hp: currentHp,
      maxHp,
      mp: currentMp,
      maxMp,
      equippedGear,
      learnedSkills
    } : null,
    currentLocation: {
      town: region.name,
      regionId: region.id
    },
    currentStoryAct: store.currentStoryActId || 'act_10000_00',
    currentStoryNodeIndex: store.currentStoryNodeIndex || 0,
    availableActions: actions,
    commissionProgress
  };
}

export function extractCompressedViewport(store: TerminalStore): string {
  const ctx = extractGameContext(store);
  let statusText = ctx.character
    ? `冒險者: ${ctx.character.name} (Lv.${ctx.character.level}) | 銀幣: ${ctx.character.silver} | HP: ${ctx.character.hp}/${ctx.character.maxHp} | MP: ${ctx.character.mp}/${ctx.character.maxMp}`
    : `畫面: ${ctx.currentScreen}`;

  if (ctx.character?.equippedGear && ctx.character.equippedGear.length > 0) {
    statusText += ` | 裝備: ${ctx.character.equippedGear.map(g => `[${g.name}]`).join('')}`;
  }

  let locationText = ctx.currentLocation.town;
  if (ctx.commissionProgress) {
    locationText += ` (委託探索: ${ctx.commissionProgress.questTitle} [${ctx.commissionProgress.currentTick}/${ctx.commissionProgress.totalTicks}])`;
    const marks = Object.entries(ctx.commissionProgress.tokenPool.settlementMarks)
      .map(([k, v]) => `[${CANONICAL_MARK_LABELS[k] || k}]x${v}`)
      .join(' ');
    if (marks) locationText += ` | 標記: ${marks}`;
    if (ctx.commissionProgress.activeVoting) {
      locationText += ` | 投票警報: ${ctx.commissionProgress.activeVoting.title}`;
    }
  }

  const dialogueText = store.activeTopTab === 'story' ? ((store as any).currentDialogue || (store as any).storySlice?.currentDialogueNode)?.text || '無對話' : '無對話';
  const ircLines = ((store as any).messages || (store as any).chatMessages || []).slice(-3).map((m: any) => `[${m.channel}] ${m.sender}: ${m.content}`);
  return formatCompressedViewport({
    statusText,
    locationText,
    dialogueText,
    ircLines,
    actionList: ctx.availableActions
  });
}
