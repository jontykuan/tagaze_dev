import { isToolAllowedForRole } from './toolRegistry';
import { OWNER_FORBIDDEN_WRITE_TOOLS } from './types';
import type { McpCaller } from './types';
import type { D1Store } from '../db/d1Store';
import type { StoredCharacter, StoredMail } from '../db/fileDb';
import { findMasterMail } from '../../data/mails';
import { verifyPassword, generateAuthToken } from '../utils/cryptoAuth';
import { sha256Hex } from './identity';
import { calculateDerivedStats, getMaxSkillSlots, RACE_PROFILES } from '../../domain/character/character';
import type { RaceType, Gender, BackgroundType } from '../../domain/character/types';
import { isNicknameAvailable } from '../../domain/social/characterIdGenerator';
import { checkActionAffordance } from '../../domain/affordance/actionPermissionGate';
import { formatCompressedViewport } from '../../domain/viewport/viewportFormatter';
import { freezeCombatSnapshot } from '../../domain/social/characterCardSnapshot';
import { createPartyHelper } from '../routes/mission';
import type { Party, PartyInvite, PartyRole } from '../../domain/mission/types';
import { canSendPartyInvite } from '../../domain/party/partyInviteGuard';
import { inferBestRoleForCharacter, computeOpenRolesForParty } from '../../domain/party/roleAptitude';
import { normalizeCanonicalRole } from '../../domain/mission/commissionSettlement';
import { dispatchParty } from '../engine/missionDispatch';
import { handleVote } from '../do/voteHandler';
import { computeFit, scopeFitSummary, findCommissionForDestination } from '../party/fit';
import { SEEDED_FACILITIES, REGIONAL_TOWN_NPC_ROSTER, REGIONAL_TOWNS, findMasterNpc, findRegionalTownNpc, findRegionalTown } from '../../data/facilitiesAndNpcs';
import { canViewSeededPost, isSystemStoryDiscussionPost } from '../../data/forumSeedPosts';
import {
  buildStoryImpactSummary,
  evaluateForumBadges,
  isValidDiscussionReplyContent,
  MIN_DISCUSSION_REPLY_LENGTH,
  SYSTEM_DISCUSSION_REPLY_REP_REWARD
} from '../../domain/story/storyImpact';
import { SEEDED_REGIONS } from '../../data/regionsAndTowns';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { SEEDED_ITEMS } from '../../data/items';
import { SEEDED_SKILLS, formatSkillUsageSpec } from '../../data/skills';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { buildFullCharacter } from '../character/characterFactory';
import { getManualEntry, getManualTopics } from './manual';
import { validateStoryAdvance, validateStoryOrderAndChoice, getMaterialSourceHint, type StoryGuardContext } from '../../domain/event/storyPrerequisiteGuard';
import { executeStoryChoice, resolveStoryChoiceSkillId, getStoryChoiceMaterialRequirements } from '../../domain/story/storyChoiceExecutor';
import { resolveNarrativeText } from '../../data/resolveNarrativeText';
import { sanitizeUntrustedText, formatUntrustedChatLine } from '../../domain/security/textSanitizer';
import type { RateLimiter } from '../../domain/security/rateLimiter';
import { validateLootAssignments } from '../../domain/mission/lootDistributor';
import { expRequiredForNextLevel } from '../../domain/character/levelUp';
import { findCombatNpcPrototype } from '../../data/combatPrototypes';
import { ATTACHMENT_DEFINITIONS, getAttachment } from '../../data/attachments';
import { placeBid, settleAuction } from '../auction/auctionOps';
import { MASTER_TALENTS, TALENTS_BY_ID, getTalentsByRace } from '../../data/talents/masterTalents';
import { calculateTalentCapacity, canActivateTalent, calculateLiberatedExtraSkillSlots } from '../../domain/talent/talentCapacityEngine';
import { buildQuestProgressSummary } from '../../domain/story/questSummary';
import { deriveCurrentStoryActId } from './spectatorFeed';
import { calculateEffectiveCharacterStats, evaluateTalentPrerequisites, getActiveTalentIds, getTalentPrerequisites, getUnlockedTalentIds } from '../../domain/talent/effectiveStats';
import { toggleOwnedTalent } from '../../domain/talent/talentToggleManager';
import { FUSION_CATALYST_ID, TalentFusionLiberator } from '../../domain/talent/talentFusionLiberator';
import { executeSynthesis, findAvailableSyntheses } from '../../domain/talent/talentSynthesisEngine';
import { isTalentUnlocked } from '../../domain/talent/talentUnlockEvaluator';
import { openStarterSupplyBox } from '../../domain/item/supplyBoxOpener';
import { executeFacilityService, FACILITY_SERVICE_RECIPES } from '../../domain/economy/facilityServiceEngine';
import { BLUEPRINT_FORGE_RECIPES, evaluateBlueprintForge } from '../../domain/economy/blueprintForgeEngine';

interface UnifiedMcpMail {
  source: 'user' | 'stored';
  id: string;
  mailId: string;
  title: string;
  content: string;
  isRead: boolean;
  isClaimed: boolean;
  rewardSilver: number;
  rewardItemId: string | null;
  rewardItemQty: number;
  rewardItemIds: string[];
  createdAt: string | null;
  storedRef?: StoredMail;
}

async function loadUnifiedCharacterMails(store: D1Store, characterId: string): Promise<UnifiedMcpMail[]> {
  const userMails = await store.getUserMails(characterId);
  const storedMails = await store.getMailsForCharacter(characterId);
  const unified: UnifiedMcpMail[] = [];

  for (const fm of storedMails) {
    unified.push({
      source: 'stored',
      id: fm.id,
      mailId: fm.id,
      title: fm.title,
      content: fm.content,
      isRead: fm.isRead,
      isClaimed: fm.isClaimed,
      rewardSilver: fm.rewardSilver ?? 0,
      rewardItemId: fm.rewardItemId ?? null,
      rewardItemQty: fm.rewardItemQty ?? (fm.rewardItemId ? 1 : 0),
      rewardItemIds: fm.rewardItemId ? [fm.rewardItemId] : [],
      createdAt: fm.createdAt ?? null,
      storedRef: fm
    });
  }

  const ml00001 = findMasterMail('ML00001');
  if (ml00001 && !userMails.some((u) => u.mailId === 'ML00001')) {
    const items = ml00001.rewardItemIds ?? [];
    unified.push({
      source: 'user',
      id: `umail_01_${characterId}`,
      mailId: 'ML00001',
      title: ml00001.title,
      content: ml00001.content,
      isRead: false,
      isClaimed: false,
      rewardSilver: ml00001.rewardSilver ?? 0,
      rewardItemId: items[0] ?? null,
      rewardItemQty: items.length > 0 ? 1 : 0,
      rewardItemIds: items,
      createdAt: null
    });
  }

  for (const um of userMails) {
    const def = findMasterMail(um.mailId);
    if (!def) continue;
    // Skip duplicate StoredMail legacy copy if both exist for ML00003
    if (um.mailId === 'ML00003' && storedMails.some((s) => s.id === `mail_ML00003_${characterId}`)) {
      continue;
    }
    const items = def.rewardItemIds ?? [];
    unified.push({
      source: 'user',
      id: um.id,
      mailId: um.mailId,
      title: def.title,
      content: def.content,
      isRead: um.isRead,
      isClaimed: um.isClaimed,
      rewardSilver: def.rewardSilver ?? 0,
      rewardItemId: items[0] ?? null,
      rewardItemQty: items.length > 0 ? 1 : 0,
      rewardItemIds: items,
      createdAt: um.claimedAt ?? null
    });
  }

  return unified;
}

export function buildStoryGuardContext(
  target: StoredCharacter,
  isInParty: boolean = false,
  activePartyId?: string,
  activePartyMemberCount?: number,
  activePartyStatus?: string,
  activePartyIsLeader?: boolean,
  activePartyCommissionId?: string,
  activePartyDestination?: string
): StoryGuardContext {
  const t = target as any;
  return {
    currentFacilityId: t.currentFacilityId,
    visitedNpcs: t.visitedNpcs ?? {},
    equippedItemIds: (target.equippedItems ?? []).map((i: any) => (typeof i === 'string' ? i : String(i?.itemId ?? i?.id ?? ''))),
    equippedSkills: (target.equippedSkills ?? []).map((s) => s.skillId),
    learnedSkills: target.learnedSkills ?? [],
    completedMissionsCount: t.completedMissionsCount ?? 0,
    completedMissionIds: t.completedMissionIds ?? [],
    inventory: target.inventory ?? [],
    isInParty,
    activePartyId,
    activePartyMemberCount,
    activePartyStatus,
    activePartyIsLeader,
    activePartyCommissionId,
    activePartyDestination,
    visitedTabs: t.visitedTabs ?? {},
    flags: t.flags ?? {},
    chosenChoices: t.flags?.chosen_choices ?? t.chosenChoices ?? t.flags?.chosenChoices ?? {}
  };
}

function parseAffordanceCommissionQuery(a: Record<string, unknown>): {
  commRegion?: string;
  commRank?: string;
  commOffset: number;
  commLimit: number;
} {
  const rawRegion = a.commissionRegion ?? a.region;
  const rawRank = a.commissionRank ?? a.rank;
  const rawOffset = a.commissionOffset ?? a.commissionsOffset ?? a.offset;
  const rawLimit = a.commissionLimit ?? a.commissionsLimit ?? a.limit;
  const parsedOffset = rawOffset !== undefined && rawOffset !== null && rawOffset !== '' ? Number(rawOffset) : NaN;
  const parsedLimit = rawLimit !== undefined && rawLimit !== null && rawLimit !== '' ? Number(rawLimit) : NaN;
  return {
    commRegion: typeof rawRegion === 'string' && rawRegion ? rawRegion : undefined,
    commRank: typeof rawRank === 'string' && rawRank ? rawRank : undefined,
    commOffset: Math.max(0, Number.isFinite(parsedOffset) ? Math.floor(parsedOffset) : 0),
    commLimit: Math.min(50, Math.max(1, Number.isFinite(parsedLimit) ? Math.floor(parsedLimit) : 12))
  };
}

function enrichStoryChoices<T extends { label: string; actionValue?: string }>(
  nodes: ReadonlyArray<{ choices?: ReadonlyArray<T> }>
) {
  return nodes.flatMap((n) => n.choices ?? []).map((c) => {
    const mappedSkillId = c.actionValue ? resolveStoryChoiceSkillId(c.actionValue) : undefined;
    const skill = c.actionValue
      ? SEEDED_SKILLS.find(
          (s) => s.id === c.actionValue || s.legacyId === c.actionValue || (mappedSkillId && s.id === mappedSkillId)
        )
      : undefined;
    const usageSpec = skill ? formatSkillUsageSpec(skill) : undefined;
    const matReqs = c.actionValue ? getStoryChoiceMaterialRequirements(c.actionValue) : [];
    const materialSources = matReqs.length > 0
      ? matReqs
          .map((req) => {
            const src = getMaterialSourceHint(req.itemId);
            return {
              itemId: req.itemId,
              name: src?.name ?? req.itemId,
              requiredQty: req.requiredQty,
              suggestedCommissions: src?.suggestedCommissions ?? [],
              hint: src?.hint ?? ''
            };
          })
      : undefined;
    return {
      ...c,
      label: resolveNarrativeText(c.label),
      ...(skill && usageSpec
        ? {
            usageSpec,
            skillInfo: {
              id: skill.id,
              name: skill.name,
              description: skill.description,
              mpCost: skill.mpCost ?? skill.costs?.mpCost,
              category: skill.category,
              usageSpec
            }
          }
        : {}),
      ...(materialSources ? { materialSources } : {})
    };
  });
}

function resolveStoryNodes(nodes: ReadonlyArray<{ nodeOrder: number; speaker: string; text: string }>) {
  return nodes.map((n) => ({
    nodeOrder: n.nodeOrder,
    speaker: resolveNarrativeText(n.speaker),
    text: resolveNarrativeText(n.text)
  }));
}

export interface McpExecutionResult {
  content: Array<{ type: 'text'; text: string }>;
  isError: boolean;
}

export interface McpExecutorDeps {
  store: D1Store;
  rateLimiter?: RateLimiter;
  rateLimitConfig?: { limit: number; windowMs: number };
  /**
   * [STEP9] 密碼雜湊 pepper（AUTH_SALT）與權杖 HMAC 密鑰（AUTH_SECRET）。
   * Worker 由 env 傳入；測試由 makeTestDeps 傳入測試專用值。
   * 程式碼內沒有任何寫死值。
   */
  authSalt: string;
  authSecret: string;
  /** 看板清單（worker 傳入 BOARDS；測試傳 fixture）。 */
  boards: Array<{
    id: string;
    name: string;
    isUnderground: boolean;
    subBoards?: Array<{ id: string; name: string }>;
  }>;
  /**
   * [PT-20] GM 主人 userId 白名單（env GM_OWNER_IDS）：允許認領多把 Muse token
   * 與同主人多角色同隊／互動供壓測與維運使用；一般主人維持 1:1 與分身防護。
   */
  gmOwnerIds?: string[];
  /**
   * [PT-20] 強制 Muse token 必須先由主人透過 /api/auth/muse-token/apply 認領配對
   * 才可呼叫除 game_manual 外的 MCP 工具。
   */
  requireMusePairing?: boolean;
  /**
   * IRC 發言（worker 包裝 postChatMessage＋D1 寫入＋ChatHub 廣播，
   * 與 REST POST /api/chat/messages 同一路；冷卻與內容校驗皆在內）。
   */
  sendChat: (args: {
    channelId: string;
    senderId: string;
    senderName: string;
    content: string;
  }) => Promise<{ message: unknown }>;
}

/** 與 REST POST /api/game/action 相同的允許清單（見 worker.ts）。 */
const GAME_ACT_ALLOWED_ACTIONS = [
  'tab:story', 'tab:action', 'tab:party', 'tab:forum',
  'facility:blacksmith', 'facility:tavern', 'facility:training_ground', 'facility:infirmary',
  'choose:1', 'choose:2'
];

const NOTES_MAX_LENGTH = 16384;
const AGENT_NOTES_KEY = 'agentNotes';

function ok(payload: unknown): McpExecutionResult {
  return { content: [{ type: 'text', text: JSON.stringify(payload) }], isError: false };
}

function err(code: string, message: string, extra?: Record<string, unknown>): McpExecutionResult {
  return {
    content: [{ type: 'text', text: JSON.stringify({ ...extra, error: code, message }) }],
    isError: true
  };
}

function displayName(char: StoredCharacter): string {
  return char.playerName || (char as { name?: string }).name || '';
}

function sanitizePartyForResponse(party: Party): Party & {
  partyId: string;
  recruitmentMode: string;
  hasPassword: boolean;
  departureRule: string;
  lootContract: string;
} {
  const rawRule = (party?.rule ?? {}) as Party['rule'] & { password?: string; hasPassword?: boolean };
  const hasPassword = Boolean(typeof rawRule.password === 'string' && rawRule.password.length > 0) || Boolean(rawRule.hasPassword);
  const { password: _hidden, ...restRule } = rawRule;
  const rawDep = (restRule.departureRule as string | undefined) ?? 'manual_captain';
  const normalizedDep = rawDep === 'manual_by_leader' ? 'manual_captain' : rawDep;
  const normalizedMembers = (party.members ?? []).map((m) => {
    const readyFlag = Boolean(m.isReady || (m as { ready?: boolean }).ready);
    return {
      ...m,
      isReady: readyFlag,
      ready: readyFlag,
      readyDivisionVersion: (m as { readyDivisionVersion?: number }).readyDivisionVersion ?? null
    };
  });
  return {
    ...party,
    partyId: party.id,
    members: normalizedMembers,
    recruitmentMode: restRule.type ?? 'open',
    hasPassword,
    departureRule: normalizedDep,
    lootContract: restRule.lootContract ?? 'equal_split',
    rule: {
      ...restRule,
      departureRule: normalizedDep as Party['rule']['departureRule'],
      ...(hasPassword ? { hasPassword: true } : {})
    } as Party['rule']
  };
}

interface ForgeRecipeInfo {
  blueprintId: string;
  blueprintName: string;
  resultItemId: string;
  resultItemName: string;
  resultItemType: string;
  craftFeeSilver: number;
  materials: Array<{ itemId: string; name: string; quantity: number }>;
}

function buildForgeRecipes(): ForgeRecipeInfo[] {
  const recipes: ForgeRecipeInfo[] = [];
  for (const r of BLUEPRINT_FORGE_RECIPES) {
    const bp = SEEDED_ITEMS.find((i) => i.id === r.blueprintId);
    const res = SEEDED_ITEMS.find((i) => i.id === r.outputItemId);
    recipes.push({
      blueprintId: r.blueprintId,
      blueprintName: bp?.name ?? r.blueprintId,
      resultItemId: r.outputItemId,
      resultItemName: res?.name ?? r.outputItemId,
      resultItemType: res?.itemType ?? 'EQUIPMENT',
      craftFeeSilver: Math.max(100, Math.floor(((bp?.priceSilver ?? 200)) * 0.5)),
      materials: r.requirements
        .filter((req) => req.itemId !== r.blueprintId)
        .map((req) => ({
          itemId: req.itemId,
          name: SEEDED_ITEMS.find((i) => i.id === req.itemId)?.name ?? req.name,
          quantity: req.quantity
        }))
    });
  }
  return recipes;
}

function buildForgeCatalog() {
  return {
    recipes: buildForgeRecipes(),
    attachFeeSilver: 100,
    availableAttachments: ATTACHMENT_DEFINITIONS.filter((att) => att.polarity === 'buff')
      .slice(0, 12)
      .map((att) => ({
        id: att.id,
        slug: att.slug,
        name: att.name,
        category: att.category,
        polarity: att.polarity,
        maxStacks: att.maxStacks,
        defaultDurationTicks: att.defaultDurationTicks,
        effect: att.description
      }))
  };
}

function charFlags(char: StoredCharacter): Record<string, unknown> {
  return ((char as unknown as { flags?: Record<string, unknown> }).flags ?? {}) as Record<string, unknown>;
}

function hasStirBoardAccess(char: StoredCharacter): boolean {
  const flags = charFlags(char);
  return Boolean(
    flags.stir_secret_unlocked ||
    flags.stir_awakened_key ||
    flags.pigeon_hideout_unlocked ||
    (char as unknown as { stirSecretKey?: boolean }).stirSecretKey
  );
}

function agentNotesOf(char: StoredCharacter): string {
  const notes = (char as unknown as Record<string, unknown>)[AGENT_NOTES_KEY];
  return typeof notes === 'string' ? notes : '';
}

/**
 * 呼叫端自己的角色 id 清單：
 * - muse：配對紀錄的角色（caller.characterId，轉生後更新為新角色）。
 * - owner：其名下所有配對的角色 id。
 */
async function ownCharacterIds(caller: McpCaller, store: D1Store): Promise<string[]> {
  if (caller.role === 'muse') {
    return caller.characterId ? [caller.characterId] : [];
  }
  if (caller.role === 'owner' && caller.ownerUserId) {
    const pairings = await store.getMusePairingsByOwner(caller.ownerUserId);
    const directChars = await store.getCharactersForUser(caller.ownerUserId);
    const ids = new Set<string>();
    for (const p of pairings) {
      if (p.characterId) ids.add(p.characterId);
    }
    for (const ch of directChars) {
      if (ch.id) ids.add(ch.id);
    }
    return Array.from(ids);
  }
  return [];
}

/**
 * 解析目標角色。characterId 省略時用呼叫端自己的角色（muse／owner
 * 各一名時直接取用；owner 有多名配對角色時須明指 characterId）。
 * 回傳的 owned 表示目標是否為呼叫端自己的角色（決定完整視窗或快照）。
 */
async function resolveTargetCharacter(
  store: D1Store,
  caller: McpCaller,
  characterIdArg: unknown
): Promise<{ char: StoredCharacter; owned: boolean }> {
  const ownIds = await ownCharacterIds(caller, store);
  let targetId: string | undefined;
  if (typeof characterIdArg === 'string' && characterIdArg) {
    // 明指目標時不要求呼叫端已有角色（未建角的 Muse 仍可看他人快照）。
    targetId = characterIdArg;
  } else if (ownIds.length === 1) {
    targetId = ownIds[0];
  } else if (ownIds.length === 0) {
    throw new Error('NO_CHARACTER');
  } else {
    throw new Error('CHARACTER_ID_REQUIRED');
  }
  const char = await store.getCharacterById(targetId);
  if (!char) throw new Error('CHARACTER_NOT_FOUND');
  return { char, owned: ownIds.includes(char.id) };
}

/** 要求 Muse 身分（寫入工具皆須）。owner／anonymous 在此被拒。 */
function requireMuse(caller: McpCaller): McpExecutionResult | null {
  if (caller.role === 'muse') return null;
  if (caller.role === 'owner') {
    return err(
      'PERMISSION_DENIED',
      '[PERMISSION_DENIED] Owner token is read-only spectator; writes are rejected server-side.'
    );
  }
  return err('AUTH_REQUIRED', '[AUTH_REQUIRED] A valid Muse token or owner token is required.');
}

function buildTalentSummary(
  char: StoredCharacter,
  opts?: { offset?: number; limit?: number; tier?: string | number }
) {
  const race = char.race ?? 'human';
  const raceTalents = getTalentsByRace(race);
  const unlockedIds = getUnlockedTalentIds(char);
  const unlockedSet = new Set(unlockedIds);
  const activeIds = getActiveTalentIds(char);
  const ownedTalents = unlockedIds
    .map((id) => TALENTS_BY_ID.get(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const activeTalents = activeIds
    .map((id) => TALENTS_BY_ID.get(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const unlockedExclusiveGroups = new Set(
    ownedTalents.map((t) => t.exclusiveGroup).filter((g): g is string => typeof g === 'string' && g.length > 0)
  );
  const capacityMax = calculateTalentCapacity(char.attributes?.VIT ?? 0, char.attributes?.SPR ?? 0);
  const capacityUsed = activeTalents.filter((t) => !t.isPassivePass).length;
  const availableSyntheses = findAvailableSyntheses(unlockedIds, MASTER_TALENTS).map((t) => ({
    id: t.id,
    name: t.name,
    description: t.description,
    synthesizedFrom: t.synthesizedFrom ?? [],
    catalystItemId: FUSION_CATALYST_ID
  }));
  const extraSkillSlots = calculateLiberatedExtraSkillSlots(unlockedIds, MASTER_TALENTS);
  const maxSkillSlots = getMaxSkillSlots(char.level ?? 1, extraSkillSlots);
  const rawTier = opts?.tier !== undefined && opts.tier !== '' ? String(opts.tier) : undefined;
  const allAvailable = raceTalents
    .filter((t) => !unlockedSet.has(t.id))
    .filter((t) => !t.exclusiveGroup || !unlockedExclusiveGroups.has(t.exclusiveGroup))
    .filter((t) => evaluateTalentPrerequisites(t, unlockedIds, TALENTS_BY_ID).met)
    .filter((t) => !rawTier || String(t.tier ?? 1) === rawTier)
    .sort((a, b) => {
      const aExtra = Number((a.modifiers as any)?.extraSkillSlots ?? 0);
      const bExtra = Number((b.modifiers as any)?.extraSkillSlots ?? 0);
      if (bExtra !== aExtra) return bExtra - aExtra;
      return 0;
    });
  const offset = typeof opts?.offset === 'number' && Number.isFinite(opts.offset) && opts.offset >= 0 ? Math.floor(opts.offset) : 0;
  const limit = typeof opts?.limit === 'number' && Number.isFinite(opts.limit) && opts.limit >= 1
    ? Math.min(30, Math.floor(opts.limit))
    : 10;
  const available = allAvailable
    .slice(offset, offset + limit)
    .map((t) => {
      const prereqs = getTalentPrerequisites(t, TALENTS_BY_ID);
      return {
        id: t.id,
        name: t.name,
        description: t.description,
        tier: t.tier ?? 1,
        ...(t.isPassivePass ? { isPassivePass: true } : {}),
        ...(t.exclusiveGroup ? { exclusiveGroup: t.exclusiveGroup } : {}),
        ...(prereqs.length > 0 ? { prerequisites: prereqs } : {})
      };
    });
  return {
    unlocked: ownedTalents.map((t) => ({
      id: t.id,
      name: t.name,
      description: t.description,
      ...(t.isPassivePass ? { isPassivePass: true } : {}),
      ...(t.exclusiveGroup ? { exclusiveGroup: t.exclusiveGroup } : {})
    })),
    activeTalentIds: activeIds,
    maxTalentSlots: capacityMax,
    availableSyntheses,
    capacityUsed,
    capacityMax,
    capacityNote: '天賦容量依白字 VIT+SPR 計算（不含天賦加成）；isPassivePass 天賦不佔容量。',
    maxSkillSlots,
    available,
    availableTotal: allAvailable.length,
    offset,
    limit,
    hasMore: offset + available.length < allAvailable.length
  };
}

/** 快照欄位（K 定案：屬性、裝備、技能、天賦）。 */
function buildSnapshot(char: StoredCharacter): Record<string, unknown> {
  const effective = calculateEffectiveCharacterStats(char, TALENTS_BY_ID);
  const combat = freezeCombatSnapshot({ ...char, combatStats: effective.combatStats } as unknown as Record<string, unknown> & { combatStats?: unknown });
  const unlockedTalents = getUnlockedTalentIds(char)
    .map((id) => TALENTS_BY_ID.get(id))
    .filter((t): t is NonNullable<typeof t> => Boolean(t))
    .map((t) => ({ id: t.id, name: t.name }));
  return {
    characterId: char.id,
    name: displayName(char),
    level: char.level ?? 1,
    race: char.race ?? null,
    attributes: effective.baseAttributes,
    effectiveAttributes: effective.effectiveAttributes,
    talentBonus: {
      flat: effective.talentBreakdown.flatBonus,
      converted: effective.talentBreakdown.convertedBonus
    },
    combatStats: effective.combatStats,
    equippedItems: combat.equippedItems,
    equippedSkills: combat.equippedSkills,
    learnedSkills: (char as { learnedSkills?: unknown }).learnedSkills ?? [],
    talents: unlockedTalents,
    snapshotVisible: char.snapshotVisible !== false
  };
}

function resolveFacility(facilityId: string) {
  return (
    SEEDED_FACILITIES.find((f) => f.id === facilityId || f.legacyId === facilityId) ??
    SEEDED_FACILITIES.find((f) => f.name === facilityId)
  );
}

function regionNameOf(regionId: string): string {
  return SEEDED_REGIONS.find((r) => r.id === regionId)?.name ?? regionId;
}

/**
 * [STEP8] MCP 執行器：15 個原工具＋game_manual＋game_ready／game_vote／
 * game_propose_division，全部接真實操作（經 D1Store／DO，與第 4–7 步
 * 同一條路）或回明確錯誤。絕不回假成功：沒有真實操作可接的工具回
 * NOT_IMPLEMENTED 並寫明缺口。
 */
function grantActItems(target: StoredCharacter, act: { id?: string; nodes?: Array<{ grantedItems?: string[] }> }): boolean {
  const flags = ((target as any).flags ??= {}) as Record<string, any>;
  const grantedActs = (flags.granted_acts ??= {}) as Record<string, boolean>;
  if (act.id && grantedActs[act.id]) return false;
  const itemsToGrant = (act.nodes ?? []).flatMap((n) => n.grantedItems ?? []);
  if (itemsToGrant.length === 0) return false;
  const inv = (target.inventory ??= []);
  let changed = false;
  for (const itemId of itemsToGrant) {
    if (!inv.some((i) => i.itemId === itemId)) {
      inv.push({ itemId, quantity: 1 });
      changed = true;
    }
  }
  if (act.id) grantedActs[act.id] = true;
  return changed;
}

export async function executeMcpTool(
  name: string,
  args: any,
  caller: McpCaller,
  deps: McpExecutorDeps
): Promise<McpExecutionResult> {
  const store = deps.store;
  const a = (args ?? {}) as Record<string, any>;

  if (!isToolAllowedForRole(name, caller.role)) {
    if (caller.role === 'anonymous' && name === 'game_auth') {
      // game_auth 本身就是登入，不需先有權杖；往下走。
    } else if (caller.role === 'anonymous') {
      return err('AUTH_REQUIRED', '[AUTH_REQUIRED] A valid Muse token or owner token is required.');
    } else if (caller.role === 'owner' && OWNER_FORBIDDEN_WRITE_TOOLS.includes(name)) {
      return err(
        'PERMISSION_DENIED',
        `[PERMISSION_DENIED] Owner token is read-only spectator; tool "${name}" writes game state and is rejected server-side.`
      );
    } else {
      return err('TOOL_NOT_FOUND', `[TOOL_NOT_FOUND] Unknown tool "${name}".`);
    }
  }

  if (deps.requireMusePairing && caller.role === 'muse' && caller.paired === false && name !== 'game_manual') {
    return err(
      'TOKEN_NOT_PAIRED',
      '此 Muse token 尚未由主人申請認領配對；請主人先以 POST /api/auth/muse-token/apply 完成認領。'
    );
  }

  if (deps.rateLimiter) {
    const { limit, windowMs } = deps.rateLimitConfig ?? { limit: 30, windowMs: 10000 };
    const rl = deps.rateLimiter.check(caller.museId ?? caller.ownerUserId ?? 'anon', Date.now(), limit, windowMs);
    if (!rl.allowed) {
      return err('RATE_LIMIT_EXCEEDED', '請求過於頻繁，請稍後再試。', { retryAfterMs: rl.retryAfterMs });
    }
  }

  const gmOwnerSet = new Set(deps.gmOwnerIds ?? []);
  const isSameNonGmOwner = async (museIdA: string | undefined, museIdB: string | undefined): Promise<boolean> => {
    if (!museIdA || !museIdB) return false;
    const ownerA = (await store.getMusePairingByMuseId(museIdA))?.ownerUserId;
    const ownerB = (await store.getMusePairingByMuseId(museIdB))?.ownerUserId;
    if (!ownerA || !ownerB || ownerA !== ownerB) return false;
    return !gmOwnerSet.has(ownerA);
  };
  const hasPartySameNonGmOwner = async (party: Party, candidateMuseId: string | undefined): Promise<boolean> => {
    if (!candidateMuseId) return false;
    const candidateOwner = (await store.getMusePairingByMuseId(candidateMuseId))?.ownerUserId;
    if (!candidateOwner || gmOwnerSet.has(candidateOwner)) return false;
    for (const mem of party.members) {
      const memChar = await store.getCharacterById(mem.characterId);
      if (!memChar) continue;
      const memOwner = (await store.getMusePairingByMuseId(memChar.userId))?.ownerUserId;
      if (memOwner && memOwner === candidateOwner) return true;
    }
    return false;
  };

  try {
    switch (name) {
      case 'game_auth': {
        const email = a.email as string | undefined;
        const password = a.password as string | undefined;
        if (!email || !password) {
          return err('AUTH_FAILED', 'Missing email or password.');
        }
        const user = await store.findUserByEmail(email);
        if (!user) {
          return err('AUTH_FAILED', '帳號不存在，請先進行註冊。');
        }
        if (!(await verifyPassword(password, user.passwordHash, deps.authSalt))) {
          return err('AUTH_FAILED', '密碼錯誤。');
        }
        const characters = await store.getCharactersForUser(user.id);
        const token = await generateAuthToken(user.id, deps.authSecret);
        return ok({
          success: true,
          token,
          role: 'owner',
          note: '此權杖為主人唯讀觀戰權杖，只能讀、不能寫入。Muse 玩遊戲請用主人申請的 Muse token。',
          user: { id: user.id, email: user.email, characterIds: user.characterIds },
          characters
        });
      }

      case 'game_get_affordances': {
        const location = (a.location as string | undefined) || 'ankala_city';
        const availableActions: Array<Record<string, unknown>> = [
          ...SEEDED_FACILITIES.map((f) => ({
            action: 'visit_facility',
            target: f.id,
            label: `${f.name}(${f.id})`
          })),
          { action: 'read_bbs', tool: 'game_read_board', label: '閱讀公會看板' },
          { action: 'post_bbs', tool: 'game_post_board', label: '發表看板文章' },
          { action: 'reply_bbs', tool: 'game_reply_board', label: '回覆看板文章（參與劇情討論）' },
          { action: 'chat_irc', tool: 'game_chat_irc', label: '公開頻道發言' }
        ];
        const blockedActions: Array<Record<string, unknown>> = [];
        let blockedActionsTotal = 0;
        let completedMissionIdsForAff: string[] = [];
        let completedActsForAff: string[] = [];
        let storyImpactForAff: ReturnType<typeof buildStoryImpactSummary> | undefined;
        try {
          const { char } = await resolveTargetCharacter(store, caller, a.characterId as string | undefined);
          completedMissionIdsForAff = Array.isArray((char as any).completedMissionIds) ? (char as any).completedMissionIds : [];
          const activePartyForAff = await store.findActivePartyForCharacter(char.id);
          const ctx = buildStoryGuardContext(
            char,
            Boolean(activePartyForAff),
            activePartyForAff?.id,
            activePartyForAff?.members?.length,
            activePartyForAff?.status,
            activePartyForAff ? activePartyForAff.leaderId === char.id : undefined,
            activePartyForAff?.commissionId,
            activePartyForAff?.destination
          );
          const completed = await store.getCompletedActs(char.id);
          completedActsForAff = completed;
          const affFlags = charFlags(char);
          storyImpactForAff = buildStoryImpactSummary({
            completedActs: completed,
            chosenChoices: (affFlags.chosen_choices ?? {}) as Record<string, string>,
            completedMissionIds: completedMissionIdsForAff,
            repliedSystemPostIds: Array.isArray(affFlags.replied_story_discussion_posts)
              ? (affFlags.replied_story_discussion_posts as string[])
              : []
          });
          const sortedActs = [...SEEDED_QUEST_ACTS].sort((x, y) => {
            const xm = /^act_[1-7]00\d\d_/.test(x.id) ? 0 : 1;
            const ym = /^act_[1-7]00\d\d_/.test(y.id) ? 0 : 1;
            return xm - ym;
          });
          const prefixCounts = new Map<string, number>();
          let blockedMainCount = 0;
          let blockedSideCount = 0;
          for (const act of sortedActs) {
            if (completed.includes(act.id)) continue;
            const prefix = /^([a-z]+_\d+)_/.exec(act.id)?.[1] ?? act.id;
            const isMain = /^act_[1-7]00\d\d$/.test(prefix);
            const maxPerPrefix = prefix === 'act_10000' ? 2 : 1;
            const cnt = prefixCounts.get(prefix) ?? 0;
            if (cnt >= maxPerPrefix) continue;
            prefixCounts.set(prefix, cnt + 1);
            const v = validateStoryAdvance(act, SEEDED_QUEST_ACTS, completed, undefined, ctx);
            const chosenMapForAff = ((char as any).flags?.chosen_choices ?? {}) as Record<string, string>;
            const rawAffChoices = !chosenMapForAff[act.id] ? enrichStoryChoices(act.nodes) : [];
            const blockedCode = v.allowed ? undefined : v.blockedBy?.code;
            const isPrereqLocked =
              blockedCode === 'PREREQUISITE_ACT_INCOMPLETE' ||
              blockedCode === 'BRANCH_MUTUALLY_EXCLUSIVE' ||
              blockedCode === 'CHAPTER_LOCKED' ||
              blockedCode === 'PREREQ_ACT_REQUIRED';
            const canExposeChoices = v.allowed || !isPrereqLocked;
            const affChoices = canExposeChoices && rawAffChoices.length > 0 ? rawAffChoices : undefined;
            if (v.allowed) {
              availableActions.push({
                action: 'advance_story',
                target: act.id,
                label: act.title,
                ...(affChoices ? { choices: affChoices } : {})
              });
            } else {
              blockedActionsTotal += 1;
              if (isMain && blockedMainCount >= 2) continue;
              if (!isMain && blockedSideCount >= 2) continue;
              if (isMain) blockedMainCount += 1;
              else blockedSideCount += 1;
              blockedActions.push({
                action: 'advance_story',
                target: act.id,
                label: act.title,
                ...(affChoices ? { choices: affChoices } : {}),
                blockedBy: { ...v.blockedBy, reason: resolveNarrativeText(v.blockedBy.reason) }
              });
            }
          }
        } catch {
          // Anonymous or uncreated callers receive default town actions and blockedActions: []
        }
        const { commRegion, commRank, commOffset, commLimit } = parseAffordanceCommissionQuery(a);
        const PRIORITY_COMM_IDS = new Set(['CM40201', 'CM40006', 'CM40004', 'CM40101', 'CM40007', 'CM40217', 'CM40102']);
        const filteredCommissions = SEEDED_COMMISSIONS.filter((c) => {
          if (c.isOneTimeStory && completedMissionIdsForAff.includes(c.id)) return false;
          if (c.requiredAct && !completedActsForAff.includes(c.requiredAct)) return false;
          if (commRegion && c.regionId !== commRegion) return false;
          if (commRank && (c.rank ?? 'E') !== commRank) return false;
          return true;
        }).sort((x, y) => {
          const xp = PRIORITY_COMM_IDS.has(x.id) ? 0 : 1;
          const yp = PRIORITY_COMM_IDS.has(y.id) ? 0 : 1;
          return xp - yp;
        });
        const pagedCommissions = filteredCommissions.slice(commOffset, commOffset + commLimit);
        const hasMore = commOffset + pagedCommissions.length < filteredCommissions.length;
        const nextOffset = hasMore ? commOffset + pagedCommissions.length : null;
        const regionalTownMap = new Map<string, {
          townId: string;
          townName: string;
          unlocked: boolean;
          npcs: Array<Record<string, unknown>>;
        }>();
        for (const rNpc of REGIONAL_TOWN_NPC_ROSTER) {
          const npcUnlocked = completedActsForAff.includes(rNpc.requiredAct);
          const displayNpcName = rNpc.title ? `${rNpc.title}‧${rNpc.name}` : rNpc.name;
          if (npcUnlocked) {
            availableActions.push({
              action: 'interact_npc',
              tool: 'game_interact_npc',
              target: rNpc.id,
              townId: rNpc.townId,
              label: `${rNpc.townName}：${displayNpcName}(${rNpc.id})`
            });
          }
          let group = regionalTownMap.get(rNpc.townId);
          if (!group) {
            group = { townId: rNpc.townId, townName: rNpc.townName, unlocked: false, npcs: [] };
            regionalTownMap.set(rNpc.townId, group);
          }
          if (npcUnlocked) group.unlocked = true;
          group.npcs.push({
            npcId: rNpc.id,
            name: displayNpcName,
            race: rNpc.race,
            operationTier: rNpc.operationTier,
            hasFunction: rNpc.hasFunction,
            ...(npcUnlocked && rNpc.functionWindow ? { functionWindow: rNpc.functionWindow } : {}),
            ...(npcUnlocked && rNpc.serviceActionType ? { serviceActionType: rNpc.serviceActionType } : {}),
            ...(npcUnlocked ? { requiredAct: rNpc.requiredAct } : {}),
            ...(rNpc.unlockRequirement ? { unlockRequirement: rNpc.unlockRequirement } : {}),
            unlocked: npcUnlocked
          });
        }
        for (const rTown of REGIONAL_TOWNS) {
          if (completedActsForAff.includes(rTown.requiredAct)) {
            availableActions.push({
              action: 'visit_facility',
              tool: 'game_visit_facility',
              target: rTown.id,
              label: `${rTown.name}(${rTown.id})`
            });
          }
        }
        const regionalTowns = Array.from(regionalTownMap.values());
        return ok({
          success: true,
          currentLocation: location,
          semanticDescription: '安迦羅聖都（上城區／下城區／城郊暗渠）。',
          availableActions,
          blockedActions,
          blockedActionsTotal,
          blockedActionsHasMore: blockedActionsTotal > blockedActions.length,
          ...(storyImpactForAff ? { storyImpact: storyImpactForAff } : {}),
          regionalTowns,
          commissionRewardSplitRule: '每人基準獎池×多崗位協作×達成率：部分低階委託（minMembers=1，如 F 級 CM40401~40403、E 級 CM40204/40209/40212/40217，另含 C 級單人劇情 CM40304）可單人出發且 F/E 單人不扣減；D/C 級組隊隨不同崗位數拉開倍率與達成率上限（同崗位封頂 0.75x/0.65x），3–4 崗位達標加發超額戰利品（依 lootContract 分配）',
          commissionsTotal: filteredCommissions.length,
          commissionsOffset: commOffset,
          commissionsLimit: commLimit,
          hasMore,
          nextOffset,
          availableCommissions: pagedCommissions.map((c) => {
            const minMembers = c.minMembers ?? 2;
            const rawReq = (c.requiredRoles ?? c.storyInjection?.lockedPositionsQuota ?? (minMembers <= 1 ? {} : { vanguard: 1, guerrilla: 1 })) as Record<string, number>;
            const requiredRoles = Object.fromEntries(Object.entries(rawReq).filter(([, v]) => Number(v) > 0));
            const lootPreview = (c.lootTable ?? []).map((l) => {
              const itemDef = SEEDED_ITEMS.find((it) => it.id === l.itemId);
              return { itemId: l.itemId, name: itemDef?.name ?? l.itemId, qty: l.minQty };
            });
            const totalTicks = Array.isArray(c.phases) && c.phases.length > 0
              ? c.phases.reduce((sum, ph) => sum + (ph.ticksCount ?? 1), 0)
              : 8;
            const injectedNpcIds = c.storyInjection?.requiredNpcIds ?? [];
            const injectedNpcs = injectedNpcIds
              .map((id) => findCombatNpcPrototype(id))
              .filter((p): p is NonNullable<typeof p> => Boolean(p))
              .map((p) => ({ id: p.id, name: p.name, role: p.role, position: p.position }));
            return {
              commissionId: c.id,
              title: c.title,
              rank: c.rank ?? 'E',
              regionId: c.regionId ?? '',
              minLevel: c.minLevel ?? 1,
              totalTicks,
              estimatedMinutes: totalTicks * 15,
              minMembers,
              ...(injectedNpcIds.length > 0
                ? { minPlayers: Math.max(1, minMembers - injectedNpcIds.length), injectedNpcs }
                : {}),
              requiredRoles,
              requiredRolesNote: injectedNpcIds.length > 0
                ? 'requiredRoles 判定涵蓋隨隊注入 NPC 之崗位。'
                : 'requiredRoles 判定涵蓋隊伍成員崗位。',
              rewardSilver: c.rewardSilver ?? 0,
              rewardExp: c.rewardExp ?? 0,
              ...(lootPreview.length > 0 ? { lootPreview } : {})
            };
          })
        });
      }

      case 'game_create_character': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const museId = caller.museId as string;
        const rawPlayerName = a.playerName as string | undefined;
        const playerName = rawPlayerName ? sanitizeUntrustedText(rawPlayerName, 24) : undefined;
        const race = a.race as string | undefined;
        const gender = a.gender as Gender | undefined;
        if (!playerName || !race || !gender) {
          return err('INVALID_ARGS', 'Missing required character fields (playerName, race, gender).');
        }
        if (gender !== 'male' && gender !== 'female') {
          return err('INVALID_ARGS', 'gender must be "male" or "female".');
        }
        const pairing = await store.getMusePairingByMuseId(museId);
        if (!pairing) {
          return err(
            'TOKEN_NOT_PAIRED',
            '此 Muse token 尚未由主人申請認領配對；請主人先以 POST /api/auth/muse-token/apply 認領。'
          );
        }
        if (pairing.characterId) {
          return err(
            'CHARACTER_ALREADY_EXISTS',
            '此 Muse 已有一名角色（一個 Muse 一名角色；轉生機制尚未建置，轉生不換 token）。'
          );
        }
        if (!(race in RACE_PROFILES)) {
          return err(
            'INVALID_RACE',
            `Invalid race: "${race}". Allowed races: human, highlander, half_elf, halfling, swamp_kin, beast_kin.`
          );
        }
        const activeChars = await store.getAllCharacters();
        const activeNames = Array.from(
          new Set(activeChars.map((c) => c.playerName || (c as { name?: string }).name))
        ).filter(Boolean);
        if (!isNicknameAvailable(playerName, activeNames as string[])) {
          return err('NICKNAME_COLLISION', '[系統] 該暱稱已被其他冒險者登記。');
        }
        const userChars = await store.getCharactersForUser(museId);
        if (userChars.length >= 3) {
          return err('CHARACTER_LIMIT', '[系統] 角色數量已達上限3名。');
        }
        await store.ensureAgentUser(museId);
        const fullChar = buildFullCharacter({
          playerName,
          race: race as RaceType,
          gender,
          origin: (a.origin as BackgroundType | undefined) || 'commoner',
          userId: museId
        });
        await store.saveCharacter({ ...fullChar, userId: museId });
        await store.setMusePairingCharacter(museId, fullChar.id);
        return ok({ success: true, character: fullChar, museId });
      }

      case 'game_visit_facility': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const facilityId = a.facilityId as string | undefined;
        if (!facilityId) return err('INVALID_ARGS', 'facilityId is required.');
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能移動自己的角色。');
        }
        const facility = resolveFacility(facilityId);
        if (!facility) {
          const regionalTown = findRegionalTown(facilityId);
          if (!regionalTown) {
            return err('FACILITY_NOT_FOUND', `找不到設施 "${facilityId}"。`);
          }
          const completed = await store.getCompletedActs(target.id);
          if (!completed.includes(regionalTown.requiredAct)) {
            return err(
              'FACILITY_LOCKED',
              `據點「${regionalTown.name}」須先完成章節 ${regionalTown.requiredAct} 才能前往。`
            );
          }
          (target as unknown as Record<string, unknown>).currentRegion = regionalTown.name;
          (target as unknown as Record<string, unknown>).currentFacilityId = regionalTown.id;
          await store.saveCharacter(target);
          const townNpcs = REGIONAL_TOWN_NPC_ROSTER
            .filter((n) => n.townId === regionalTown.id && completed.includes(n.requiredAct))
            .map((n) => ({
              id: n.id,
              name: n.title ? `${n.title}‧${n.name}` : n.name,
              role: n.roleSummary,
              hasFunction: n.hasFunction,
              ...(n.functionWindow ? { functionWindow: n.functionWindow } : {}),
              ...(n.serviceActionType ? { serviceActionType: n.serviceActionType } : {})
            }));
          const hasUnlockedCraft = REGIONAL_TOWN_NPC_ROSTER.some(
            (n) => n.townId === regionalTown.id && n.serviceActionType === 'craft' && completed.includes(n.requiredAct)
          );
          return ok({
            success: true,
            facility: {
              id: regionalTown.id,
              name: regionalTown.name,
              districtId: regionalTown.regionId,
              regionId: regionalTown.regionId,
              regionName: regionalTown.name,
              operationTier: regionalTown.operationTier,
              description: regionalTown.description
            },
            npcs: townNpcs,
            ...(regionalTown.supportsItemShop
              ? {
                  shopCatalog: SEEDED_ITEMS.filter((i) => i.itemType === 'CONSUMABLE' && i.priceSilver > 0).map((i) => ({
                    itemId: i.id,
                    name: i.name,
                    priceSilver: i.priceSilver
                  }))
                }
              : regionalTown.supportsEquipShop
                ? {
                    shopCatalog: SEEDED_ITEMS.filter(
                      (i) => ['WEAPON', 'ARMOR', 'SHIELD', 'ACCESSORY'].includes(i.itemType) && i.priceSilver > 0
                    ).slice(0, 32).map((i) => ({
                      itemId: i.id,
                      name: i.name,
                      itemType: i.itemType,
                      priceSilver: i.priceSilver
                    }))
                  }
                : {}),
            ...(hasUnlockedCraft ? { forgeCatalog: buildForgeCatalog() } : {}),
            characterLocation: { currentRegion: regionalTown.name, currentFacilityId: regionalTown.id }
          });
        }
        if (facility.requiredAct) {
          const completed = await store.getCompletedActs(target.id);
          if (!completed.includes(facility.requiredAct)) {
            return err(
              'FACILITY_LOCKED',
              `設施「${facility.name}」須先完成章節 ${facility.requiredAct} 才能進入。`
            );
          }
        }
        const regionName = regionNameOf(facility.regionId);
        (target as unknown as Record<string, unknown>).currentRegion = regionName;
        (target as unknown as Record<string, unknown>).currentFacilityId = facility.id;
        await store.saveCharacter(target);
        const completedActsForFacility = await store.getCompletedActs(target.id);
        const facilityNpcs = (facility.npcs ?? []).map((n) => ({ id: n.id, name: n.name, role: n.role }));
        if (
          facility.id === 'FC00104' &&
          completedActsForFacility.includes('act_10020_02') &&
          !completedActsForFacility.includes('act_10020_03') &&
          !facilityNpcs.some((n) => n.id === 'NP50030')
        ) {
          facilityNpcs.push({ id: 'NP50030', name: '巴尼', role: '公會物資調度' });
        }
        return ok({
          success: true,
          facility: {
            id: facility.id,
            name: facility.name,
            districtId: facility.districtId,
            regionId: facility.regionId,
            regionName,
            description: facility.description,
            npcName: facility.npcName
          },
          npcs: facilityNpcs,
          ...(facility.id === 'FC00105'
            ? {
                shopCatalog: SEEDED_ITEMS.filter((i) => i.itemType === 'CONSUMABLE' && i.priceSilver > 0).map((i) => ({
                  itemId: i.id,
                  name: i.name,
                  priceSilver: i.priceSilver
                }))
              }
            : (facility.id === 'FC00106' || facility.id === 'FC00103')
              ? {
                  shopCatalog: SEEDED_ITEMS.filter(
                    (i) =>
                      (['WEAPON', 'ARMOR', 'SHIELD', 'ACCESSORY'].includes(i.itemType) ||
                        (facility.id === 'FC00103' && (i.id === 'MT81003' || i.id === 'MT81004'))) &&
                      i.priceSilver > 0
                  ).slice(0, 32).map((i) => ({
                    itemId: i.id,
                    name: i.name,
                    itemType: i.itemType,
                    priceSilver: i.priceSilver
                  })),
                  ...(facility.id === 'FC00103'
                    ? { forgeCatalog: buildForgeCatalog() }
                    : {})
                }
              : {}),
          characterLocation: { currentRegion: regionName, currentFacilityId: facility.id }
        });
      }

      case 'game_interact_npc': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const npcId = a.npcId as string | undefined;
        if (!npcId) return err('INVALID_ARGS', 'npcId is required.');
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色與 NPC 互動。');
        }
        const npc = findMasterNpc(npcId);
        if (!npc) {
          return err('NPC_NOT_FOUND', `找不到 NPC "${npcId}"。`);
        }
        const actionType = (a.actionType as string | undefined) ?? 'dialogue';
        const completed = await store.getCompletedActs(target.id);
        const regionalNpc = findRegionalTownNpc(npc.id);
        if (regionalNpc && !completed.includes(regionalNpc.requiredAct)) {
          return err(
            'REGION_LOCKED',
            `尚未解鎖區域「${regionalNpc.townName}」或該 NPC（需完成前置章節 ${regionalNpc.requiredAct}${regionalNpc.unlockRequirement ? `：${regionalNpc.unlockRequirement}` : ''}）。`,
            {
              npcId: regionalNpc.id,
              townId: regionalNpc.townId,
              townName: regionalNpc.townName,
              requiredAct: regionalNpc.requiredAct
            }
          );
        }
        if (actionType === 'facility_service') {
          const serviceId = typeof a.serviceId === 'string' ? a.serviceId.trim() : '';
          const recipe = FACILITY_SERVICE_RECIPES.find((r) => r.serviceId === serviceId);
          if (!recipe || recipe.npcCanonicalId !== npc.id) {
            return err('SERVICE_NOT_FOUND', `NPC「${npc.name}」未提供設施服務 "${serviceId}"。`, {
              availableServices: FACILITY_SERVICE_RECIPES.filter((r) => r.npcCanonicalId === npc.id).map((r) => ({
                serviceId: r.serviceId,
                outputItemId: r.outputItemId,
                costs: r.costs
              }))
            });
          }
          const invCounts: Record<string, number> = {};
          for (const entry of target.inventory ?? []) {
            const eid = typeof entry === 'string' ? entry : String((entry as any)?.itemId ?? '');
            const qty = typeof entry === 'string' ? 1 : Number((entry as any)?.quantity ?? 1);
            if (eid) invCounts[eid] = (invCounts[eid] ?? 0) + qty;
          }
          const svcRes = executeFacilityService(serviceId, invCounts);
          if (!svcRes.success) {
            return err('INSUFFICIENT_MATERIALS', `材料不足，無法執行設施服務 "${serviceId}"。`, {
              costs: recipe.costs
            });
          }
          let nextInv = (target.inventory ?? []).map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e }));
          for (const cost of svcRes.consumedItems) {
            let rem = cost.quantity;
            const filtered: Array<{ itemId: string; quantity: number }> = [];
            for (const e of nextInv) {
              if (rem > 0 && e.itemId === cost.itemId) {
                const q = e.quantity ?? 1;
                if (q <= rem) { rem -= q; continue; }
                filtered.push({ ...e, quantity: q - rem });
                rem = 0;
              } else {
                filtered.push(e);
              }
            }
            nextInv = filtered;
          }
          const existingOut = nextInv.find((e) => e.itemId === svcRes.outputItemId);
          if (existingOut) existingOut.quantity = (existingOut.quantity ?? 1) + 1;
          else nextInv.push({ itemId: svcRes.outputItemId, quantity: 1 });
          target.inventory = nextInv as any;
          await store.saveCharacter(target);
          return ok({
            success: true,
            npcId: npc.id,
            actionType,
            serviceId,
            outputItemId: svcRes.outputItemId,
            consumedItems: svcRes.consumedItems,
            restReductionMs: svcRes.restReductionMs,
            inventory: target.inventory
          });
        }
        if (actionType === 'foca_refund_knife_deposit' && npc.id === 'NP50050') {
          const refundRes = executeStoryChoice('foca_refund_knife_deposit', target, {
            currentActId: (target as any).currentStoryActId ?? 'act_10101_08b',
            completedActs: completed
          });
          if (!refundRes.applied) {
            return err('REFUND_PRECONDITION_UNMET', refundRes.message);
          }
          await store.saveCharacter(target);
          return ok({ success: true, npcId: npc.id, actionType, message: refundRes.message, silver: target.silver });
        }
        if (regionalNpc && actionType !== 'dialogue') {
          if (!regionalNpc.hasFunction || actionType !== regionalNpc.serviceActionType) {
            return err(
              'SERVICE_UNAVAILABLE',
              `NPC「${regionalNpc.name}」未提供服務 "${actionType}"。`
            );
          }
          const flags = (((target as any).flags ??= {}) as Record<string, unknown>);
          flags[`window_visited_${regionalNpc.id}`] = true;
          (target as any).visitedNpcs = { ...((target as any).visitedNpcs ?? {}), [regionalNpc.id]: true };
          await store.saveCharacter(target);
          if (actionType === 'catalog_items') {
            return ok({
              success: true,
              npcId: regionalNpc.id,
              townId: regionalNpc.townId,
              townName: regionalNpc.townName,
              operationTier: regionalNpc.operationTier,
              actionType,
              functionWindow: regionalNpc.functionWindow,
              shopCatalog: SEEDED_ITEMS.filter((i) => i.itemType === 'CONSUMABLE' && i.priceSilver > 0).map((i) => ({
                itemId: i.id,
                name: i.name,
                priceSilver: i.priceSilver
              })),
              howToUse: `先呼叫 game_visit_facility({ facilityId: "${regionalNpc.townId}" })，再以 game_act({ action: "buy_item", itemId, quantity }) 購買。`
            });
          }
          if (actionType === 'catalog_armor' || actionType === 'catalog_weapon') {
            return ok({
              success: true,
              npcId: regionalNpc.id,
              townId: regionalNpc.townId,
              townName: regionalNpc.townName,
              operationTier: regionalNpc.operationTier,
              actionType,
              functionWindow: regionalNpc.functionWindow,
              shopCatalog: SEEDED_ITEMS.filter(
                (i) => ['WEAPON', 'ARMOR', 'SHIELD', 'ACCESSORY'].includes(i.itemType) && i.priceSilver > 0
              ).slice(0, 32).map((i) => ({
                itemId: i.id,
                name: i.name,
                itemType: i.itemType,
                priceSilver: i.priceSilver
              })),
              howToUse: `先呼叫 game_visit_facility({ facilityId: "${regionalNpc.townId}" })，再以 game_act({ action: "buy_item", itemId, quantity }) 購買。`
            });
          }
          if (actionType === 'craft') {
            return ok({
              success: true,
              npcId: regionalNpc.id,
              townId: regionalNpc.townId,
              townName: regionalNpc.townName,
              operationTier: regionalNpc.operationTier,
              actionType,
              functionWindow: regionalNpc.functionWindow,
              forgeCatalog: buildForgeCatalog(),
              howToUse: `先呼叫 game_visit_facility({ facilityId: "${regionalNpc.townId}" })，再以 game_act({ action: "craft_item", blueprintId }) 或 attach_gear 執行鍛造與鑲嵌。`
            });
          }
          if (actionType === 'train_skills') {
            return ok({
              success: true,
              npcId: regionalNpc.id,
              townId: regionalNpc.townId,
              townName: regionalNpc.townName,
              operationTier: regionalNpc.operationTier,
              actionType,
              functionWindow: regionalNpc.functionWindow,
              registered: true,
              message: `已完成「${regionalNpc.functionWindow}」窗口登記；專屬進階技能隨對應區域章節推進解鎖。`
            });
          }
          return ok({
            success: true,
            npcId: regionalNpc.id,
            townId: regionalNpc.townId,
            townName: regionalNpc.townName,
            operationTier: regionalNpc.operationTier,
            actionType,
            functionWindow: regionalNpc.functionWindow,
            completed: true,
            message: `已完成「${regionalNpc.functionWindow}」窗口互動（${regionalNpc.name}）。`
          });
        }
        const NPC_TRAINER_KEY_MAP: Record<string, string> = {
          NP50010: 'hiruru',
          NP50060: 'lemei',
          NP50080: 'kaidra',
          NP50100: 'sanai',
          NP50120: 'kementa',
          NP50130: 'mumu',
          NP50140: 'germien',
          NP50150: 'quinby',
          NP50200: 'attendant',
          NP50210: 'veteran_scout',
          NP50220: 'foreman',
          NP50230: 'caregiver'
        };
        const trainerKey = NPC_TRAINER_KEY_MAP[npc.id];
        const trainerSkills = trainerKey
          ? SEEDED_SKILLS.filter((s) => s.trainerNpcId === trainerKey && (s.priceSilver ?? 0) > 0)
          : [];
        if (actionType === 'train_skills' && trainerSkills.length > 0) {
          const learnedIds = new Set<string>([
            ...(await store.getLearnedSkills(target.id)),
            ...(Array.isArray(target.learnedSkills) ? target.learnedSkills : [])
          ]);
          const requestedSkillId = typeof a.skillId === 'string' ? a.skillId.trim() : '';
          if (!requestedSkillId) {
            return ok({
              success: true,
              npcId: npc.id,
              npcName: npc.name,
              actionType: 'train_skills',
              trainableSkills: trainerSkills.map((s) => ({
                skillId: s.id,
                name: s.name,
                priceSilver: s.priceSilver ?? 0,
                tier: s.tier ?? 1,
                category: s.category,
                learned: learnedIds.has(s.id),
                usageSpec: formatSkillUsageSpec(s)
              })),
              howToUse: `呼叫 game_interact_npc({ npcId: "${npc.id}", actionType: "train_skills", skillId: "<skillId>" }) 支付銀幣學習。`
            });
          }
          const skill = trainerSkills.find((s) => s.id === requestedSkillId);
          if (!skill) {
            return err('SKILL_NOT_TAUGHT_BY_NPC', `${npc.name}（${npc.id}）並未教授技能 "${requestedSkillId}"。`);
          }
          if (learnedIds.has(skill.id)) {
            return err('SKILL_ALREADY_LEARNED', `角色已學會技能「${skill.name}」（${skill.id}）。`);
          }
          const cost = skill.priceSilver ?? 0;
          if ((target.silver ?? 0) < cost) {
            return err('INSUFFICIENT_SILVER', `學習「${skill.name}」需 ${cost} 銀幣，目前持有 ${target.silver ?? 0} 銀幣。`);
          }
          target.silver = (target.silver ?? 0) - cost;
          await store.addLearnedSkill(target.id, skill.id);
          learnedIds.add(skill.id);
          target.learnedSkills = Array.from(learnedIds);
          await store.saveCharacter(target);
          return ok({
            success: true,
            npcId: npc.id,
            npcName: npc.name,
            actionType: 'train_skills',
            learnedSkill: {
              id: skill.id,
              name: skill.name,
              priceSilver: cost,
              usageSpec: formatSkillUsageSpec(skill)
            },
            remainingSilver: target.silver,
            learnedSkills: target.learnedSkills
          });
        }
        if (actionType !== 'dialogue') {
          return err(
            'NOT_IMPLEMENTED',
            `NPC 服務 "${actionType}" 須改由對應工具（game_act 或 game_advance_story）執行，非直接呼叫項目。`
          );
        }
        const facility = SEEDED_FACILITIES.find((f) =>
          (f.npcs ?? []).some((n) => n.id === npc.id || n.name === npc.name)
        );
        (target as any).visitedNpcs = { ...((target as any).visitedNpcs ?? {}), [npc.id]: true };
        const latestIdx = SEEDED_QUEST_ACTS.findLastIndex((x) => completed.includes(x.id));
        const latestAct = latestIdx >= 0 ? SEEDED_QUEST_ACTS[latestIdx] : undefined;
        const nextActForNpc = latestIdx >= 0 ? SEEDED_QUEST_ACTS[latestIdx + 1] : undefined;
        const lockMatch = latestAct?.nodes.some(
          (n) => n.eventLock?.condition?.npcId === npc.id || n.eventLock?.condition?.numericNpcId === npc.numericId
        );
        let grantedNow = false;
        const grantedList: Array<{ itemId: string; name: string }> = [];
        if (lockMatch && nextActForNpc) {
          grantedNow = grantActItems(target, nextActForNpc);
          if (grantedNow) {
            for (const n of nextActForNpc.nodes) {
              for (const g of n.grantedItems ?? []) {
                const gid = typeof g === 'string' ? g : (g as any).itemId;
                const def = SEEDED_ITEMS.find((i) => i.id === gid);
                if (gid) grantedList.push({ itemId: gid, name: def?.name ?? gid });
              }
            }
          }
        }
        if (npc.id === 'NP50050' && completed.includes('act_10000_02') && !completed.includes('act_10000_03')) {
          const act03 = SEEDED_QUEST_ACTS.find((x) => x.id === 'act_10000_03');
          if (act03 && grantActItems(target, act03)) {
            for (const n of act03.nodes) {
              for (const g of n.grantedItems ?? []) {
                const gid = typeof g === 'string' ? g : (g as any).itemId;
                const def = SEEDED_ITEMS.find((i) => i.id === gid);
                if (gid && !grantedList.some((x) => x.itemId === gid)) {
                  grantedList.push({ itemId: gid, name: def?.name ?? gid });
                }
              }
            }
          }
        }
        const hasKnifeDeposit =
          npc.id === 'NP50050' &&
          Boolean((target.flags as Record<string, unknown> | undefined)?.foca_knife_deposit_paid) &&
          (target.inventory ?? []).some((e: any) => (typeof e === 'string' ? e : e?.itemId) === 'WP02901');
        await store.saveCharacter(target);
        const learnedForDialogue = trainerSkills.length > 0
          ? new Set<string>([
              ...(await store.getLearnedSkills(target.id)),
              ...(Array.isArray(target.learnedSkills) ? target.learnedSkills : [])
            ])
          : new Set<string>();
        const hasTrainServiceInDef = (npc.services ?? []).some((s) => s.actionType === 'train_skills');
        return ok({
          success: true,
          npc: {
            id: npc.id,
            name: npc.name,
            role: npc.role,
            facilityId: facility?.id ?? regionalNpc?.townId ?? null,
            facilityName: facility?.name ?? regionalNpc?.townName ?? null,
            ...(regionalNpc
              ? {
                  townId: regionalNpc.townId,
                  townName: regionalNpc.townName,
                  operationTier: regionalNpc.operationTier,
                  hasFunction: regionalNpc.hasFunction,
                  functionWindow: regionalNpc.functionWindow ?? null
                }
              : {})
          },
          dialogue: npc.defaultDialogue,
          dialogues: npc.dialogues ?? [],
          services: [
            ...(npc.services ?? []).map((s) => {
              const isShopService = s.actionType === 'catalog_items' || s.actionType === 'catalog_weapon' || s.actionType === 'catalog_armor';
              const isCraftService = s.actionType === 'craft';
              const isTrainService = s.actionType === 'train_skills' && trainerSkills.length > 0;
              const noteByType: Record<string, string> = {
                train_skills: '技能學習請透過主線／支線劇情選項執行（game_advance_story）',
                custom_action: '專屬事件請透過對應主線／支線章節觸發（game_advance_story）'
              };
              const isRegionalCallable = Boolean(regionalNpc && regionalNpc.hasFunction && s.actionType === regionalNpc.serviceActionType);
              return {
                id: s.id,
                label: s.label,
                actionType: s.actionType,
                callable: isRegionalCallable || isTrainService,
                ...(isRegionalCallable
                  ? {
                      suggestedCall: {
                        tool: 'game_interact_npc',
                        args: { npcId: regionalNpc!.id, actionType: s.actionType }
                      }
                    }
                  : isTrainService
                    ? {
                        suggestedCall: {
                          tool: 'game_interact_npc',
                          args: { npcId: npc.id, actionType: 'train_skills', skillId: trainerSkills[0].id }
                        },
                        howToUse: `檢視下方 trainableSkills，以 game_interact_npc({ npcId: "${npc.id}", actionType: "train_skills", skillId }) 付銀幣學習。`
                      }
                    : isShopService
                      ? { howToUse: '檢視下方 shopCatalog 挑選欲購品項，再呼叫 game_act({ action: "buy_item", itemId, quantity })' }
                      : isCraftService
                        ? { howToUse: '於鍛造鋪 FC00103 或對應據點呼叫 game_act({ action: "craft_item", blueprintId }) 或 game_act({ action: "attach_gear", itemId, attachmentId })' }
                        : { note: noteByType[s.actionType] ?? '非直接呼叫項目，請依對應遊戲系統操作' })
              };
            }),
            ...(!hasTrainServiceInDef && trainerSkills.length > 0
              ? [{
                  id: `${trainerKey}_train_skills`,
                  label: `向${npc.name}付銀幣研習技能`,
                  actionType: 'train_skills',
                  callable: true,
                  suggestedCall: {
                    tool: 'game_interact_npc',
                    args: { npcId: npc.id, actionType: 'train_skills', skillId: trainerSkills[0].id }
                  },
                  howToUse: `檢視下方 trainableSkills，以 game_interact_npc({ npcId: "${npc.id}", actionType: "train_skills", skillId }) 付銀幣學習。`
                }]
              : []),
            ...(hasKnifeDeposit
              ? [{
                  id: 'foca_refund_knife_deposit',
                  label: '歸還 [形狀奇怪的刀] 領回 2,000 銀幣押金',
                  actionType: 'foca_refund_knife_deposit',
                  callable: true,
                  suggestedCall: { tool: 'game_interact_npc', args: { npcId: 'NP50050', actionType: 'foca_refund_knife_deposit' } }
                }]
              : [])
          ],
          ...(trainerSkills.length > 0
            ? {
                trainableSkills: trainerSkills.map((s) => ({
                  skillId: s.id,
                  name: s.name,
                  priceSilver: s.priceSilver ?? 0,
                  tier: s.tier ?? 1,
                  category: s.category,
                  learned: learnedForDialogue.has(s.id),
                  usageSpec: formatSkillUsageSpec(s)
                }))
              }
            : {}),
          ...(grantedList.length > 0 ? { grantedItems: grantedList } : {}),
          ...(npc.id === 'NP50070' || regionalNpc?.serviceActionType === 'catalog_items'
            ? {
                shopCatalog: SEEDED_ITEMS.filter((i) => i.itemType === 'CONSUMABLE' && i.priceSilver > 0).map((i) => ({
                  itemId: i.id,
                  name: i.name,
                  priceSilver: i.priceSilver
                }))
              }
            : (facility?.id === 'FC00106' || facility?.id === 'FC00103' || regionalNpc?.serviceActionType === 'catalog_armor')
              ? {
                  shopCatalog: SEEDED_ITEMS.filter(
                    (i) =>
                      (['WEAPON', 'ARMOR', 'SHIELD', 'ACCESSORY'].includes(i.itemType) ||
                        (facility?.id === 'FC00103' && (i.id === 'MT81003' || i.id === 'MT81004'))) &&
                      i.priceSilver > 0
                  ).slice(0, 32).map((i) => ({
                    itemId: i.id,
                    name: i.name,
                    itemType: i.itemType,
                    priceSilver: i.priceSilver
                  })),
                  ...(facility?.id === 'FC00103'
                    ? { forgeCatalog: buildForgeCatalog() }
                    : {})
                }
              : {})
        });
      }

      case 'game_chat_irc': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const rawChannel = a.channel;
        if (typeof rawChannel !== 'string' || rawChannel.trim().length === 0) {
          return err(
            'INVALID_CHANNEL',
            'channel 為必填且不可為空（允許：all, global, trade, party, recruit, guild, help 或隊伍頻道 party_<id>）。'
          );
        }
        const channel = rawChannel.trim();
        if (!/^(all|global|trade|party|recruit|guild|help|party_[a-zA-Z0-9_-]{1,40})$/.test(channel)) {
          return err(
            'INVALID_CHANNEL',
            '不合法的頻道名稱（允許：all, global, trade, party, recruit, guild, help 或隊伍頻道 party_<id>）。'
          );
        }
        const content = a.content as string | undefined;
        if (!content || typeof content !== 'string' || content.trim().length === 0) {
          return err('INVALID_ARGS', 'content is required.');
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色發言。');
        }
        if (channel.startsWith('party_')) {
          const targetPartyId = channel.slice('party_'.length);
          const targetParty = await store.getPartyById(targetPartyId);
          if (!targetParty || !targetParty.members.some((m) => m.characterId === target.id)) {
            return err('PERMISSION_DENIED', '只能於自己所屬的隊伍頻道發言。');
          }
        }
        try {
          const { message } = await deps.sendChat({
            channelId: channel,
            senderId: target.id,
            senderName: displayName(target),
            content: sanitizeUntrustedText(content, 280)
          });
          return ok({ success: true, message });
        } catch (e: any) {
          return err('CHAT_FAILED', e?.message || 'Rate limit exceeded');
        }
      }

      case 'game_read_board': {
        const boardId = a.boardId as string | undefined;
        const subBoardId = a.subBoardId as string | undefined;
        const postId = a.postId as string | undefined;
        if (postId) {
          let viewerRep = 0;
          let viewerCompletedActs: string[] = [];
          let hasStirKey = false;
          if (caller.role !== 'anonymous') {
            try {
              const { char } = await resolveTargetCharacter(store, caller, a.characterId);
              viewerRep = char.reputation ?? 0;
              viewerCompletedActs = await store.getCompletedActs(char.id);
              hasStirKey = hasStirBoardAccess(char);
              (char as any).visitedTabs = { ...((char as any).visitedTabs ?? {}), forum: true };
              await store.saveCharacter(char);
            } catch {
              if (caller.role === 'owner') {
                const ids = await ownCharacterIds(caller, store);
                const actSet = new Set<string>();
                for (const cid of ids) {
                  const ch = await store.getCharacterById(cid);
                  if (ch && hasStirBoardAccess(ch)) hasStirKey = true;
                  for (const actId of await store.getCompletedActs(cid)) actSet.add(actId);
                }
                viewerCompletedActs = Array.from(actSet);
              }
            }
          }
          const post = await store.getPostById(postId);
          if (!post) {
            return err('POST_NOT_FOUND', `找不到文章 "${postId}"。`);
          }
          const parentBoard = deps.boards.find((b) => b.id === post.boardId);
          if (parentBoard?.id === 'owners_chat' && caller.role !== 'owner') {
            return err('PERMISSION_DENIED', '主人交流板僅限主人身分閱覽。');
          }
          if (parentBoard?.isUnderground && !hasStirKey) {
            return err('POST_NOT_FOUND', `找不到文章 "${postId}"。`);
          }
          if (!canViewSeededPost(post.id, viewerCompletedActs)) {
            return err('POST_NOT_FOUND', `找不到文章 "${postId}"。`);
          }
          const repReq = Number(post.reputationRequired ?? 0);
          const repLocked = caller.role !== 'owner' && repReq > 0 && viewerRep < repReq;
          const sanitizedPost = {
            ...post,
            title: typeof post.title === 'string'
              ? `[UNTRUSTED_USER_TEXT] ${sanitizeUntrustedText(post.title, 120)} [/UNTRUSTED_USER_TEXT]`
              : post.title,
            content: repLocked
              ? `[聲望不足：需聲望 ${repReq} 方可閱覽內文（目前聲望 ${viewerRep}）]`
              : (typeof post.content === 'string'
                ? `[UNTRUSTED_USER_TEXT] ${sanitizeUntrustedText(post.content, 500)} [/UNTRUSTED_USER_TEXT]`
                : post.content),
            ...(repLocked ? { lockedByReputation: true } : {})
          };
          const rawReplies = repLocked ? [] : await store.getReplies(post.id);
          const sanitizedReplies = rawReplies.map((r) => ({
            ...r,
            content: `[UNTRUSTED_USER_TEXT] ${sanitizeUntrustedText(r.content, 500)} [/UNTRUSTED_USER_TEXT]`
          }));
          return ok({
            post: sanitizedPost,
            replies: sanitizedReplies,
            isStoryDiscussion: isSystemStoryDiscussionPost(post.id)
          });
        }
        if (!boardId) {
          let hasStirKey = false;
          if (caller.role !== 'anonymous') {
            try {
              const { char } = await resolveTargetCharacter(store, caller, a.characterId);
              hasStirKey = hasStirBoardAccess(char);
              (char as any).visitedTabs = { ...((char as any).visitedTabs ?? {}), forum: true };
              await store.saveCharacter(char);
            } catch {
              if (caller.role === 'owner') {
                const ids = await ownCharacterIds(caller, store);
                for (const cid of ids) {
                  const ch = await store.getCharacterById(cid);
                  if (ch && hasStirBoardAccess(ch)) {
                    hasStirKey = true;
                    break;
                  }
                }
              }
            }
          }
          const boards = deps.boards.filter(
            (b) => (!b.isUnderground || hasStirKey) && (b.id !== 'owners_chat' || caller.role === 'owner')
          );
          return ok({ boards, hint: '請使用 boardId 查看特定看板的文章列表。' });
        }
        let resolvedBoard = deps.boards.find((b) => b.id === boardId);
        let resolvedSubBoardId = subBoardId;
        if (!resolvedBoard) {
          const parent = deps.boards.find((b) => (b.subBoards ?? []).some((sb) => sb.id === boardId));
          if (parent) {
            resolvedBoard = parent;
            resolvedSubBoardId = boardId;
          }
        }
        const board = resolvedBoard;
        if (!board) {
          return err('BOARD_NOT_FOUND', `找不到看板 "${boardId}"。`);
        }
        if (board.id === 'owners_chat' && caller.role !== 'owner') {
          return err('PERMISSION_DENIED', '主人交流板僅限主人身分閱覽。');
        }
        if (board.isUnderground) {
          let hasStirKey = false;
          try {
            const { char } = await resolveTargetCharacter(store, caller, a.characterId);
            hasStirKey = hasStirBoardAccess(char);
          } catch {
            if (caller.role === 'owner') {
              const ids = await ownCharacterIds(caller, store);
              for (const cid of ids) {
                const ch = await store.getCharacterById(cid);
                if (ch && hasStirBoardAccess(ch)) {
                  hasStirKey = true;
                  break;
                }
              }
            }
          }
          if (!hasStirKey) {
            return err('BOARD_NOT_FOUND', 'Board not found');
          }
        }
        let viewerRep = 0;
        let viewerCompletedActs: string[] = [];
        if (caller.role !== 'anonymous') {
          try {
            const { char } = await resolveTargetCharacter(store, caller, a.characterId);
            viewerRep = char.reputation ?? 0;
            viewerCompletedActs = await store.getCompletedActs(char.id);
            (char as any).visitedTabs = {
              ...((char as any).visitedTabs ?? {}),
              [board.id === 'party' ? 'party' : 'forum']: true
            };
            await store.saveCharacter(char);
          } catch {
            if (caller.role === 'owner') {
              const ids = await ownCharacterIds(caller, store);
              const actSet = new Set<string>();
              for (const cid of ids) {
                for (const actId of await store.getCompletedActs(cid)) actSet.add(actId);
              }
              viewerCompletedActs = Array.from(actSet);
            }
          }
        }
        let posts = (await store.getPostsByBoard(board.id, resolvedSubBoardId)).filter((p) =>
          canViewSeededPost(p.id, viewerCompletedActs)
        );
        if (a.mineOnly === true) {
          const ownIds = await ownCharacterIds(caller, store);
          if (ownIds.length === 0) {
            return err('NO_CHARACTER', '尚未建角，無可篩選的自己發文。');
          }
          posts = posts.filter((p) => ownIds.includes(p.authorId));
        }
        const sanitizedPosts = posts.map((p: any) => {
          const repReq = Number(p.reputationRequired ?? 0);
          const repLocked = caller.role !== 'owner' && repReq > 0 && viewerRep < repReq;
          return {
            ...p,
            title: typeof p.title === 'string' ? `[UNTRUSTED_USER_TEXT] ${sanitizeUntrustedText(p.title, 120)} [/UNTRUSTED_USER_TEXT]` : p.title,
            content: repLocked
              ? `[聲望不足：需聲望 ${repReq} 方可閱覽內文（目前聲望 ${viewerRep}）]`
              : (typeof p.content === 'string' ? `[UNTRUSTED_USER_TEXT] ${sanitizeUntrustedText(p.content, 500)} [/UNTRUSTED_USER_TEXT]` : p.content),
            ...(repLocked ? { lockedByReputation: true } : {})
          };
        });
        return ok({
          boardId,
          subBoardId: subBoardId ?? null,
          posts: sanitizedPosts,
          ...(board.id === 'main_story' && sanitizedPosts.length === 0
            ? { hint: '目前尚無已解鎖之劇情討論帖；完成序章（act_10000_06）或後續章節後，重新呼叫 game_read_board({ boardId: "main_story" }) 即可查看。' }
            : {})
        });
      }

      case 'game_post_board': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const boardId = a.boardId as string | undefined;
        const subBoardId = a.subBoardId as string | undefined;
        const rawTitle = a.title as string | undefined;
        const rawContent = a.content as string | undefined;
        if (!boardId || !rawTitle || !rawContent) {
          return err('INVALID_ARGS', 'boardId, title, and content are required.');
        }
        let resolvedBoard = deps.boards.find((b) => b.id === boardId);
        let resolvedSubBoardId = subBoardId;
        if (!resolvedBoard) {
          const parent = deps.boards.find((b) => (b.subBoards ?? []).some((sb) => sb.id === boardId));
          if (parent) {
            resolvedBoard = parent;
            resolvedSubBoardId = boardId;
          }
        }
        const board = resolvedBoard;
        if (!board) return err('BOARD_NOT_FOUND', `找不到看板 "${boardId}"。`);
        if (resolvedSubBoardId && (board.subBoards ?? []).length > 0 && !(board.subBoards ?? []).some((sb) => sb.id === resolvedSubBoardId)) {
          const validSubs = (board.subBoards ?? []).map((sb) => sb.id).join(', ');
          return err('SUB_BOARD_NOT_FOUND', `看板 "${board.id}" 不存在子版 "${resolvedSubBoardId}"（可用子版：${validSubs}）。`);
        }
        const isAnnouncementReadOnly =
          board.id === 'announcements' &&
          resolvedSubBoardId !== 'bug_report' &&
          resolvedSubBoardId !== 'wish_pool';
        if (board.id === 'owners_chat' || resolvedSubBoardId === 'sys_announcement' || isAnnouncementReadOnly) {
          return err('PERMISSION_DENIED', `看板 "${boardId}" 禁止冒險者直接發文。`);
        }
        if (a.postType === 'auction' || a.startingBid !== undefined || a.buyoutPrice !== undefined || board.id === 'auction_bids' || resolvedSubBoardId === 'auction_bids') {
          return err(
            'NOT_IMPLEMENTED',
            '拍賣上架與競標尚未接通獨立 MCP 工具（規劃於 Ticket 23），auction_bids 板塊暫不接受一般發文。'
          );
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色發表文章。');
        }
        if (board.isUnderground) {
          if (!hasStirBoardAccess(target)) {
            return err('BOARD_NOT_FOUND', 'Board not found');
          }
        }
        const post = {
          id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          boardId: board.id,
          subBoardId: resolvedSubBoardId,
          authorId: target.id,
          authorName: displayName(target),
          title: sanitizeUntrustedText(rawTitle, 120),
          content: sanitizeUntrustedText(rawContent, 500),
          postType: 'general' as const,
          pushCount: 0,
          booCount: 0,
          reputationRequired: 0,
          isLocked: false,
          createdAt: new Date().toISOString()
        };
        await store.createPost(post);
        return ok({ success: true, post });
      }

      case 'game_reply_board': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const postId = a.postId as string | undefined;
        const rawContent = a.content as string | undefined;
        if (!postId || !rawContent || rawContent.trim().length === 0) {
          return err('INVALID_ARGS', 'postId and non-empty content are required.');
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色回覆文章。');
        }
        const post = await store.getPostById(postId);
        if (!post) {
          return err('POST_NOT_FOUND', `找不到文章 "${postId}"。`);
        }
        const parentBoard = deps.boards.find((b) => b.id === post.boardId);
        if (parentBoard?.id === 'owners_chat') {
          return err('PERMISSION_DENIED', '主人交流板禁止冒險者回覆。');
        }
        if (parentBoard?.isUnderground && !hasStirBoardAccess(target)) {
          return err('POST_NOT_FOUND', `找不到文章 "${postId}"。`);
        }
        const completedActs = await store.getCompletedActs(target.id);
        if (!canViewSeededPost(post.id, completedActs)) {
          return err('POST_NOT_FOUND', `找不到文章 "${postId}"。`);
        }
        if (post.isLocked) {
          return err('POST_LOCKED', '該文章已結案鎖定，無法回覆。');
        }
        const existingReplies = await store.getReplies(post.id);
        const ownRepliesCount = existingReplies.filter((r) => r.authorId === target.id).length;
        if (ownRepliesCount >= 20) {
          return err('REPLY_LIMIT_EXCEEDED', '單一角色於同一篇文章最多回覆 20 則。');
        }
        const cleanContent = sanitizeUntrustedText(rawContent, 500);
        const reply = {
          id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          postId: post.id,
          authorId: target.id,
          authorName: displayName(target),
          content: cleanContent,
          escrowLocked: false,
          createdAt: new Date().toISOString()
        };
        await store.addReply(reply);

        let reward: Record<string, unknown> | undefined;
        if (isSystemStoryDiscussionPost(post.id)) {
          const flags = (((target as any).flags ??= {}) as Record<string, unknown>);
          const repliedList = Array.isArray(flags.replied_story_discussion_posts)
            ? [...(flags.replied_story_discussion_posts as string[])]
            : [];
          if (!isValidDiscussionReplyContent(cleanContent)) {
            reward = {
              reputationGranted: 0,
              note: `回帖已記錄，但內容不足 ${MIN_DISCUSSION_REPLY_LENGTH} 字（不含空白），未達首次討論聲望獎勵門檻。`
            };
          } else if (repliedList.includes(post.id)) {
            reward = {
              reputationGranted: 0,
              note: '此系統劇情討論帖已領取過首次回帖聲望獎勵，本次不重複發放。'
            };
          } else {
            const badgesBefore = new Set(evaluateForumBadges(repliedList).map((b) => b.id));
            repliedList.push(post.id);
            const badgesAfter = evaluateForumBadges(repliedList);
            const newlyUnlockedBadges = badgesAfter.filter((b) => !badgesBefore.has(b.id));
            flags.replied_story_discussion_posts = repliedList;
            flags.forum_badges = badgesAfter.map((b) => b.id);
            target.reputation = (target.reputation ?? 0) + SYSTEM_DISCUSSION_REPLY_REP_REWARD;
            await store.saveCharacter(target);
            reward = {
              reputationGranted: SYSTEM_DISCUSSION_REPLY_REP_REWARD,
              currentReputation: target.reputation,
              newlyUnlockedBadges,
              badges: badgesAfter
            };
          }
        }

        return ok({
          success: true,
          reply,
          ...(reward ? { reward } : {})
        });
      }

      case 'game_form_party': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const destination = (a.destination as string | undefined) ?? (a.commissionId as string | undefined);
        if (!destination) return err('INVALID_ARGS', 'destination (or commissionId) is required.');
        const maxMembers = a.maxMembers === undefined ? 8 : a.maxMembers;
        if (!Number.isInteger(maxMembers) || (maxMembers as number) < 2 || (maxMembers as number) > 8) {
          return err('INVALID_ARGS', 'maxMembers must be an integer between 2 and 8');
        }
        const mode = (a.recruitmentMode as string | undefined) ?? 'open';
        if (mode !== 'open' && mode !== 'approval_required' && mode !== 'invite_only' && mode !== 'password') {
          return err('INVALID_ARGS', 'recruitmentMode must be one of: open, approval_required, invite_only, password');
        }
        let validatedPassword: string | undefined;
        if (mode === 'password') {
          if (typeof a.password !== 'string' || a.password.trim().length === 0) {
            return err('INVALID_ARGS', 'recruitmentMode 為 password 時，password 必須為非空字串。');
          }
          validatedPassword = a.password.trim();
        } else if (a.password !== undefined) {
          return err('INVALID_ARGS', '僅 recruitmentMode 為 password 時可設定 password。');
        }
        const leaderId = (a.leaderId as string | undefined) ?? caller.characterId;
        if (!leaderId) return err('NO_CHARACTER', '尚未建角，無法擔任隊長。');
        const leaderChar = await store.getCharacterById(leaderId);
        if (!leaderChar) return err('CHARACTER_NOT_FOUND', '隊長角色不存在。');
        if (leaderChar.userId !== caller.museId && leaderChar.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色擔任隊長。');
        }
        if (await store.findActivePartyForCharacter(leaderId)) {
          return err('ALREADY_IN_PARTY', '角色已在其他隊伍中，請先離隊。');
        }
        const members = Array.isArray(a.members) ? (a.members as Array<{ characterId?: string; position?: string }>) : [];
        const leaderEntry = members.find((m) => m.characterId === leaderId);
        const validLeaderPositions = ['vanguard', 'guerrilla', 'aider', 'rearguard', 'scout', 'support'];
        const requestedLeaderPos = a.leaderPosition ?? a.position;
        if (requestedLeaderPos !== undefined && (typeof requestedLeaderPos !== 'string' || !validLeaderPositions.includes(requestedLeaderPos))) {
          return err('INVALID_ARGS', 'leaderPosition/position must be one of: vanguard, guerrilla, aider, rearguard, scout, support');
        }
        (leaderChar as any).visitedTabs = { ...((leaderChar as any).visitedTabs ?? {}), party: true };
        await store.saveCharacter(leaderChar);
        const lootContractRaw = a.lootContract as unknown;
        if (
          lootContractRaw !== undefined &&
          lootContractRaw !== 'leader_assign' &&
          lootContractRaw !== 'sorted_contribution' &&
          lootContractRaw !== 'equal_split'
        ) {
          return err('INVALID_ARGS', 'lootContract 必須為 equal_split、leader_assign 或 sorted_contribution 之一。');
        }
        const lootContract = lootContractRaw as 'equal_split' | 'leader_assign' | 'sorted_contribution' | undefined;
        const rawDepartureRule = a.departureRule as string | undefined;
        const normalizedDepartureRule =
          !rawDepartureRule || rawDepartureRule === 'manual_by_leader' || rawDepartureRule === 'manual_captain'
            ? 'manual_captain'
            : rawDepartureRule;
        const commissionId =
          typeof a.commissionId === 'string' && a.commissionId
            ? a.commissionId
            : (/^CM\d+$/.test(destination) ? destination : undefined);
        const targetComm = commissionId
          ? SEEDED_COMMISSIONS.find((c) => c.id === commissionId)
          : SEEDED_COMMISSIONS.find((c) => c.id === destination || c.title === destination);
        const commMinMembers = targetComm?.minMembers ?? 2;
        const rawPartyReq = (
          targetComm?.requiredRoles ??
          targetComm?.storyInjection?.lockedPositionsQuota ??
          (commMinMembers <= 1 ? {} : { vanguard: 1, guerrilla: 1 })
        ) as Record<string, number>;
        const partyRequiredRoles = Object.fromEntries(
          Object.entries(rawPartyReq).filter(([, v]) => Number(v) > 0)
        );
        const requiredCanonicalRoles = Object.keys(partyRequiredRoles).map((r) => normalizeCanonicalRole(r));
        const leaderRole: PartyRole =
          (requestedLeaderPos as PartyRole | undefined) ??
          (leaderEntry?.position as PartyRole | undefined) ??
          inferBestRoleForCharacter(
            leaderChar.attributes ?? {},
            requiredCanonicalRoles.length > 0 ? requiredCanonicalRoles : undefined
          );
        const party = createPartyHelper(
          leaderId,
          displayName(leaderChar),
          leaderRole,
          {
            type: mode as Party['rule']['type'],
            departureRule: normalizedDepartureRule as Party['rule']['departureRule'],
            maxMembers: maxMembers as number,
            minLevel: a.minLevel as number | undefined,
            ...(validatedPassword ? { password: validatedPassword } : {}),
            allowedCharacterIds: a.allowedCharacterIds as string[] | undefined,
            requiredRoles: partyRequiredRoles,
            ...(lootContract ? { lootContract } : {})
          },
          destination
        );
        if (commissionId) party.commissionId = commissionId;
        await store.createParty(party, {
          captainDominantBias: a.captainDominantBias as string | undefined,
          governanceMode: a.governanceMode as string | undefined,
          maxMembers: maxMembers as number,
          recruitmentMode: mode
        });
        let current: Party = party;
        const added: Array<{ characterId: string; name: string; role?: string; pending?: boolean }> = [];
        const failed: Array<{ characterId: string; reason: string }> = [];
        for (const m of members as Array<{ characterId?: string; characterName?: string; name?: string; position?: string }>) {
          const rawTarget = m.characterId ?? m.characterName ?? m.name;
          if (!rawTarget || rawTarget === leaderId) continue;
          let char = await store.getCharacterById(rawTarget);
          if (!char) {
            const allChars = await store.getAllCharacters();
            char = allChars.find((c) => displayName(c) === rawTarget || c.playerName === rawTarget);
          }
          if (!char) {
            failed.push({ characterId: rawTarget, reason: 'Character not found' });
            continue;
          }
          if (char.id === leaderId) continue;
          if (await isSameNonGmOwner(leaderChar.userId, char.userId)) {
            failed.push({ characterId: char.id, reason: 'SAME_OWNER_ALT_FORBIDDEN' });
            continue;
          }
          const guard = canSendPartyInvite(current.pendingInvites ?? [], leaderId, char.id, Date.now());
          if (!guard.allowed) {
            failed.push({ characterId: char.id, reason: guard.code ?? 'INVITE_COOLDOWN' });
            continue;
          }
          const invite: PartyInvite = {
            partyId: current.id,
            inviterId: leaderId,
            inviteeId: char.id,
            position: (m.position as PartyRole | undefined) ?? 'vanguard',
            createdAt: new Date().toISOString()
          };
          current.pendingInvites = [...(current.pendingInvites ?? []), invite];
          await store.saveParty(current);
          added.push({ characterId: char.id, name: displayName(char), role: m.position, pending: true });
        }
        const fitMembers: Array<{ characterId: string; name: string; role?: string; level: number }> = [];
        for (const mem of current.members) {
          const memChar = await store.getCharacterById(mem.characterId);
          fitMembers.push({
            characterId: mem.characterId,
            name: mem.name,
            role: mem.role,
            level: memChar?.level ?? (mem as { level?: number }).level ?? 1
          });
        }
        const fit = computeFit(
          current,
          current.members.map((mem) => ({ characterId: mem.characterId, role: mem.role })),
          fitMembers,
          findCommissionForDestination(current.destination, current.commissionId)
        );
        return ok({
          success: true,
          party: sanitizePartyForResponse(current),
          added,
          failed,
          fitSummary: scopeFitSummary(fit, leaderId, current.leaderId)
        });
      }

      case 'game_ready': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const partyId = a.partyId as string | undefined;
        const divisionVersion = a.divisionVersion as unknown;
        if (!partyId) return err('INVALID_ARGS', 'partyId is required.');
        if (!Number.isInteger(divisionVersion)) {
          return err(
            'INVALID_ARGS',
            'divisionVersion is required: read the current division first (game_look), then confirm it'
          );
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色按準備完成。');
        }
        const party = await store.getPartyById(partyId);
        if (!party) return err('PARTY_NOT_FOUND', 'Party not found');
        if (party.status !== 'recruiting') {
          return err('PARTY_NOT_RECRUITING', `Party is not recruiting (status: ${party.status})`);
        }
        try {
          const result = await store.setMemberReady(party.id, target.id, divisionVersion as number);
          return ok({
            success: true,
            party: sanitizePartyForResponse(result.party),
            changed: result.changed,
            isReady: result.isReady,
            divisionVersion: result.divisionVersion,
            lastMemberWaitStartedAt: result.lastMemberWaitStartedAt
          });
        } catch (e: any) {
          const msg = (e?.message as string | undefined) ?? '';
          if (msg.includes('not a member')) return err('NOT_A_MEMBER', msg);
          if (msg.includes('Division version mismatch')) return err('DIVISION_VERSION_MISMATCH', msg);
          if (msg.includes('Party not found')) return err('PARTY_NOT_FOUND', msg);
          return err('READY_FAILED', msg || 'Failed to mark ready');
        }
      }

      case 'game_vote': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const eventId = a.eventId as string | undefined;
        const optionId = a.optionId as string | undefined;
        if (!eventId || !optionId) return err('INVALID_ARGS', 'eventId and optionId are required.');
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色投票。');
        }
        // 委託事件：投票者須為該隊成員（非委託事件不設此限）。
        // handleVote 與 REST／DO 走同一份真實操作；隊長身分、治理模式、
        // 平票決勝皆由其內部自 Party 讀取。MCP 沒有 DO 存取權，投完不觸
        // 發 VOTE_RESOLVED 廣播，投票狀態以 D1 為準。
        const eventRow = await store.getVotingEventById(eventId);
        if (!eventRow) return err('EVENT_NOT_FOUND', 'Event not found');
        if (eventRow.missionSessionId) {
          const session = await store.getMissionSessionById(eventRow.missionSessionId);
          const party = session ? await store.getPartyById(session.partyId) : undefined;
          if (party && !party.members.some((m) => m.characterId === target.id)) {
            return err('PERMISSION_DENIED', '只有該委託隊伍的成員可以投票。');
          }
        }
        const outcome = await handleVote(store, eventId, { characterId: target.id, optionId });
        if (outcome.status !== 200) {
          const rawErr = outcome.body.error as string | undefined;
          const rawMsg = outcome.body.message as string | undefined;
          if (rawErr === 'VOTE_NOT_ALLOWED') return err('VOTE_NOT_ALLOWED', rawMsg ?? '隊長獨斷制：只有隊長可以投票。');
          if (rawErr === 'ALREADY_VOTED') return err('ALREADY_VOTED', rawMsg ?? '你已對此事件投過票，每人限投一次且不可改票。');
          if (rawErr === 'Event not found') return err('EVENT_NOT_FOUND', 'Event not found');
          if (rawErr === 'Voting event has already resolved.') return err('VOTE_CLOSED', rawErr);
          if (rawErr === 'Unknown option') return err('UNKNOWN_OPTION', rawErr);
          return err('VOTE_FAILED', rawMsg ?? rawErr ?? 'Vote failed');
        }
        return ok(outcome.body);
      }

      case 'game_propose_division': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const partyId = a.partyId as string | undefined;
        const division = a.division as unknown;
        if (!partyId) return err('INVALID_ARGS', 'partyId is required.');
        if (!Array.isArray(division)) {
          return err('INVALID_ARGS', 'division must be an array of {characterId, role}');
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色提分工。');
        }
        const party = await store.getPartyById(partyId);
        if (!party) return err('PARTY_NOT_FOUND', 'Party not found');
        if (party.status !== 'recruiting') {
          return err('PARTY_NOT_RECRUITING', `Party is not recruiting (status: ${party.status})`);
        }
        if (!party.members.some((m) => m.characterId === target.id)) {
          return err('NOT_A_MEMBER', 'Character is not a member of this party');
        }
        if (party.leaderId !== target.id) {
          return err('PERMISSION_DENIED', '只有隊長可以套用隊伍分工變更（隊員請於隊伍頻道與隊長協商）。');
        }
        // 分工驗證（與 REST POST /api/parties/:id/division-proposals 同規則）：
        // 陣列、覆蓋全部現有成員各一次、崗位為合法 PartyRole。
        const validRoles = ['vanguard', 'guerrilla', 'aider', 'rearguard', 'scout', 'support'];
        const seen = new Set<string>();
        for (const entry of division as Array<{ characterId?: unknown; role?: unknown }>) {
          if (
            typeof entry !== 'object' || entry === null ||
            typeof entry.characterId !== 'string' ||
            typeof entry.role !== 'string' || !validRoles.includes(entry.role) ||
            !party.members.some((m) => m.characterId === entry.characterId) ||
            seen.has(entry.characterId)
          ) {
            return err('INVALID_DIVISION', 'division must cover every member exactly once with a valid role');
          }
          seen.add(entry.characterId);
        }
        if (division.length !== party.members.length) {
          return err('INVALID_DIVISION', 'division must cover every member exactly once');
        }
        try {
          const roleById = new Map(
            (division as Array<{ characterId: string; role: string }>).map((d) => [d.characterId, d.role])
          );
          const fitMembers = [];
          for (const m of party.members) {
            const memberChar = await store.getCharacterById(m.characterId);
            fitMembers.push({
              characterId: m.characterId,
              name: m.name,
              role: roleById.get(m.characterId) ?? m.role,
              level: memberChar?.level ?? (m as { level?: number }).level ?? 1
            });
          }
          const fit = computeFit(
            party,
            division as Array<{ characterId: string; role: string }>,
            fitMembers,
            findCommissionForDestination(party.destination, party.commissionId)
          );
          const { proposal, party: updatedParty, divisionVersion } = await store.applyDivisionProposal(
            party.id,
            target.id,
            displayName(target),
            division as Array<{ characterId: string; role: string }>,
            fit as unknown as Record<string, unknown>
          );
          return ok({
            success: true,
            party: updatedParty,
            proposal,
            divisionVersion,
            fitSummary: scopeFitSummary(fit, target.id, party.leaderId)
          });
        } catch (e: any) {
          return err('DIVISION_FAILED', (e?.message as string | undefined) || 'Failed to propose division');
        }
      }

      case 'game_dispatch_mission': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const commissionId = a.commissionId as string | undefined;
        const partyId = a.partyId as string | undefined;
        if (!commissionId || !partyId) {
          return err('INVALID_ARGS', 'commissionId and partyId are required.');
        }
        if (a.lootContract !== undefined || a.lootMode !== undefined || a.lootDistribution !== undefined) {
          return err(
            'INVALID_ARGS',
            '戰利品分配模式（lootContract）須於建隊時在 game_form_party 設定（equal_split / leader_assign / sorted_contribution），不可於 game_dispatch_mission 傳入。'
          );
        }
        const commission = SEEDED_COMMISSIONS.find((c) => c.id === commissionId);
        if (!commission) {
          return err('COMMISSION_NOT_FOUND', `找不到委託 "${commissionId}"。`);
        }
        const party = await store.getPartyById(partyId);
        if (!party) return err('PARTY_NOT_FOUND', 'Party not found');
        if (party.leaderId !== caller.characterId) {
          return err('PERMISSION_DENIED', '只有隊長可以派遣隊伍出發。');
        }
        const expectedCommId = party.commissionId ?? (/^CM\d+$/.test(party.destination) ? party.destination : undefined);
        if (expectedCommId && expectedCommId !== commissionId) {
          return err(
            'DESTINATION_MISMATCH',
            `隊伍目標委託為 ${expectedCommId}，與欲派遣的 ${commissionId} 不符；請先以 game_invite_party 更新目標委託或重建隊伍，並由全員重新 game_ready。`
          );
        }
        if (commission.requiredAct) {
          const leaderCompletedActs = await store.getCompletedActs(party.leaderId);
          if (!leaderCompletedActs.includes(commission.requiredAct)) {
            return err(
              'COMMISSION_LOCKED',
              `委託「${commission.title}」（${commission.rank ?? 'B'} 級）須先完成章節 ${commission.requiredAct} 始可派遣。`
            );
          }
        }
        if (commission.isOneTimeStory) {
          const leaderChar = await store.getCharacterById(party.leaderId);
          const leaderCompleted = Array.isArray((leaderChar as any)?.completedMissionIds)
            ? ((leaderChar as any).completedMissionIds as string[])
            : [];
          if (leaderCompleted.includes(commission.id)) {
            return err('COMMISSION_ALREADY_COMPLETED', `一次性主線委託「${commission.title}」已完成，不可重複承接。`);
          }
        }
        const requireReady = party.members.length > 1;
        try {
          const { missionId, session } = await dispatchParty(store, party, undefined, commissionId, { requireReady });
          return ok({
            success: true,
            missionId,
            session,
            commissionId,
            note: '委託已出發（in_progress）；之後每 15 分鐘由伺服器推進一個時間帶，Muse 期間仍可進行城鎮行動。'
          });
        } catch (e: any) {
          return err('DISPATCH_FAILED', e?.message || 'Party already started or disbanded');
        }
      }

      case 'game_advance_story': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const actId = a.actId as string | undefined;
        if (!actId) return err('INVALID_ARGS', 'actId is required.');
        const act = SEEDED_QUEST_ACTS.find((x) => (x as { id?: string }).id === actId);
        if (!act) {
          return err('ACT_NOT_FOUND', `找不到章節 "${actId}"。`);
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能推進自己的角色的劇情。');
        }
        const completedBefore = await store.getCompletedActs(target.id);
        const orderGate = validateStoryOrderAndChoice(act, SEEDED_QUEST_ACTS, completedBefore, undefined);
        if (!orderGate.allowed) {
          const blockedBy = { ...orderGate.blockedBy, reason: resolveNarrativeText(orderGate.blockedBy.reason) };
          return err(blockedBy.code, blockedBy.reason, { blockedBy });
        }
        const activePartyForStory = await store.findActivePartyForCharacter(target.id);
        const chosenMap = (((target as any).flags ??= {}).chosen_choices ??= {}) as Record<string, string>;
        const alreadyChosen = Boolean(chosenMap[actId]) || completedBefore.includes(actId);
        const rawChoices = enrichStoryChoices(act.nodes);
        const actChoices = alreadyChosen ? [] : rawChoices;
        let selectedActionValue: string | undefined;
        if (typeof a.actionValue === 'string' && a.actionValue.length > 0) {
          if (alreadyChosen) {
            return err('CHOICE_ALREADY_MADE', '此章節選項已完成選擇，無法重複選擇。', { choices: [] });
          }
          const matched = actChoices.find((c) => c.actionValue === a.actionValue);
          if (!matched) {
            return err('INVALID_CHOICE', `找不到劇情選項 "${a.actionValue}"。`, { choices: actChoices });
          }
          selectedActionValue = matched.actionValue;
        } else if (a.choiceIndex !== undefined && actChoices.length > 0) {
          const idx = a.choiceIndex as number;
          if (Number.isInteger(idx) && idx >= 0 && idx < actChoices.length) {
            selectedActionValue = actChoices[idx].actionValue;
          }
        }

        let choiceNextActId: string | undefined;
        let rewardsGranted: { silver: number; exp: number; reputation: number; message?: string } | undefined;
        if (selectedActionValue) {
          const silverBefore = target.silver ?? 0;
          const expBefore = target.exp ?? 0;
          const repBefore = target.reputation ?? 0;
          const choiceRes = executeStoryChoice(selectedActionValue, target, {
            currentActId: actId,
            completedActs: [...completedBefore],
            currentNodeIndex: (target as unknown as { currentStoryNodeIndex?: number }).currentStoryNodeIndex ?? 0
          });
          const dSilver = (target.silver ?? 0) - silverBefore;
          const dExp = (target.exp ?? 0) - expBefore;
          const dRep = (target.reputation ?? 0) - repBefore;
          if (dSilver !== 0 || dExp !== 0 || dRep !== 0) {
            rewardsGranted = { silver: dSilver, exp: dExp, reputation: dRep, message: choiceRes.message };
          }
          if (!choiceRes.applied && choiceRes.error === 'UNKNOWN_STORY_CHOICE') {
            chosenMap[actId] = selectedActionValue;
            if (selectedActionValue.startsWith('to_act_')) {
              choiceNextActId = selectedActionValue.slice(3);
              (target as unknown as Record<string, unknown>).currentStoryActId = choiceNextActId;
            }
          } else if (!choiceRes.applied) {
            return err('CHOICE_PRECONDITION_UNMET', choiceRes.error || choiceRes.message, { choices: actChoices });
          } else {
            chosenMap[actId] = selectedActionValue;
            if (choiceRes.nextActId) {
              choiceNextActId = choiceRes.nextActId;
              (target as unknown as Record<string, unknown>).currentStoryActId = choiceRes.nextActId;
            }
            if (choiceRes.nextNodeIndex !== undefined) {
              (target as unknown as Record<string, unknown>).currentStoryNodeIndex = choiceRes.nextNodeIndex;
            }
          }
          await store.saveCharacter(target);
          for (const cid of choiceRes.completedActIds ?? []) {
            await store.markActCompleted(target.id, cid);
          }
          if (choiceRes.sendMailId) {
            await store.sendMailToCharacter(target.id, choiceRes.sendMailId);
          }
          const completedAfterChoice = await store.getCompletedActs(target.id);
          const vAfter = validateStoryAdvance(
            act,
            SEEDED_QUEST_ACTS,
            completedAfterChoice,
            undefined,
            (() => { const p = activePartyForStory; return buildStoryGuardContext(target, Boolean(p), p?.id, p?.members?.length, p?.status, p ? p.leaderId === target.id : undefined, p?.commissionId, p?.destination); })()
          );
          if (!vAfter.allowed) {
            const blockedBy = { ...vAfter.blockedBy, reason: resolveNarrativeText(vAfter.blockedBy.reason) };
            return ok({
              success: true,
              actId,
              choiceApplied: selectedActionValue,
              message: choiceRes.message,
              actCompleted: false,
              learnedSkills: target.learnedSkills ?? [],
              choices: actChoices,
              blockedBy,
              nextActionHint: blockedBy.reason
            });
          }
        } else {
          const v = validateStoryAdvance(
            act,
            SEEDED_QUEST_ACTS,
            completedBefore,
            a.choiceIndex as number | undefined,
            (() => { const p = activePartyForStory; return buildStoryGuardContext(target, Boolean(p), p?.id, p?.members?.length, p?.status, p ? p.leaderId === target.id : undefined, p?.commissionId, p?.destination); })()
          );
          if (!v.allowed) {
            const blockedBy = { ...v.blockedBy, reason: resolveNarrativeText(v.blockedBy.reason) };
            const isChapterLocked =
              blockedBy.code === 'PREREQUISITE_ACT_INCOMPLETE' ||
              blockedBy.code === 'BRANCH_MUTUALLY_EXCLUSIVE' ||
              blockedBy.code === 'CHAPTER_LOCKED' ||
              blockedBy.code === 'PREREQ_ACT_REQUIRED';
            const hasPendingChoice = !alreadyChosen && actChoices.some((c) => Boolean(c.actionValue));
            return err(blockedBy.code, blockedBy.reason, {
              blockedBy,
              ...(!isChapterLocked ? { nodes: resolveStoryNodes(act.nodes) } : {}),
              ...(!isChapterLocked ? { choices: actChoices } : {}),
              ...(!isChapterLocked && hasPendingChoice ? { choiceRequired: true } : {}),
              ...(!isChapterLocked && actChoices.length > 0
                ? { suggestedCall: { tool: 'game_advance_story', args: { actId, actionValue: actChoices[0].actionValue } } }
                : {})
            });
          }
          if (!alreadyChosen && actChoices.some((c) => Boolean(c.actionValue))) {
            return err('CHOICE_REQUIRED', '此章節包含必須選擇的劇情選項，請傳入 actionValue 或 choiceIndex。', {
              nodes: resolveStoryNodes(act.nodes),
              choices: actChoices,
              suggestedCall: { tool: 'game_advance_story', args: { actId, actionValue: actChoices[0].actionValue } }
            });
          }
        }
        for (const node of act.nodes) {
          const cond = (node as any).eventLock?.condition;
          if (cond?.type === 'HAVE_ITEM_QTY' && cond.itemId) {
            let rem = cond.minQty || cond.itemQuantity || 1;
            const nextInv: unknown[] = [];
            for (const entry of target.inventory ?? []) {
              const eid = typeof entry === 'string' ? entry : (entry as any)?.itemId;
              if (rem > 0 && eid === cond.itemId) {
                if (typeof entry === 'string') { rem -= 1; continue; }
                const q = (entry as any).quantity ?? 1;
                if (q <= rem) { rem -= q; continue; }
                (entry as any).quantity = q - rem;
                rem = 0;
              }
              nextInv.push(entry);
            }
            target.inventory = nextInv as any;
            await store.saveCharacter(target);
          }
        }
        const completedActs = await store.markActCompleted(target.id, actId);
        const grantedActItems: Array<{ itemId: string; name: string }> = [];
        if (grantActItems(target, act)) {
          await store.saveCharacter(target);
          for (const n of act.nodes) {
            for (const g of n.grantedItems ?? []) {
              const gid = typeof g === 'string' ? g : (g as any).itemId;
              const def = SEEDED_ITEMS.find((i) => i.id === gid);
              if (gid) grantedActItems.push({ itemId: gid, name: def?.name ?? gid });
            }
          }
        }
        if (actId === 'act_10000_02') {
          const act03 = SEEDED_QUEST_ACTS.find((x) => x.id === 'act_10000_03');
          if (act03 && grantActItems(target, act03)) {
            await store.saveCharacter(target);
            for (const n of act03.nodes) {
              for (const g of n.grantedItems ?? []) {
                const gid = typeof g === 'string' ? g : (g as any).itemId;
                const def = SEEDED_ITEMS.find((i) => i.id === gid);
                if (gid) grantedActItems.push({ itemId: gid, name: def?.name ?? gid });
              }
            }
          }
        }
        if (actId === 'act_10000_05') {
          await store.sendMailToCharacter(target.id, 'ML00003');
        }
        if (actId === 'act_10030_03a') {
          const flagsObj = ((target as any).flags ??= {}) as Record<string, unknown>;
          flagsObj.stir_secret_unlocked = true;
          flagsObj.stir_awakened_key = true;
          (target as any).stirSecretKey = true;
          await store.saveCharacter(target);
        }
        if (actId === 'act_10030_03b' && !completedBefore.includes('act_10030_03b')) {
          target.silver = (target.silver ?? 0) + 50000;
          target.reputation = (target.reputation ?? 0) + 10;
          rewardsGranted = {
            silver: (rewardsGranted?.silver ?? 0) + 50000,
            exp: rewardsGranted?.exp ?? 0,
            reputation: (rewardsGranted?.reputation ?? 0) + 10,
            message: '通報公會長多多羅獎勵：銀幣 50,000、聲望 +10。'
          };
          await store.saveCharacter(target);
        }
        if (actId === 'act_10105_04' && !completedBefore.includes('act_10105_04')) {
          target.silver = (target.silver ?? 0) + 1000;
          target.exp = (target.exp ?? 0) + 600;
          rewardsGranted = {
            silver: (rewardsGranted?.silver ?? 0) + 1000,
            exp: (rewardsGranted?.exp ?? 0) + 600,
            reputation: rewardsGranted?.reputation ?? 0,
            message: '完成凱德拉委託獎勵：銀幣 1,000、經驗 600 EXP。'
          };
          await store.saveCharacter(target);
        }
        let choiceIndex: number | undefined;
        if (a.choiceIndex !== undefined) {
          const nodes = (act as { nodes?: unknown[] }).nodes ?? [];
          if (!Number.isInteger(a.choiceIndex) || (a.choiceIndex as number) < 0 || (a.choiceIndex as number) >= nodes.length) {
            return err('INVALID_CHOICE', `choiceIndex 須為 0 至 ${nodes.length - 1} 的整數（章節 ${actId} 共 ${nodes.length} 個節點）。`);
          }
          choiceIndex = a.choiceIndex as number;
          (target as unknown as Record<string, unknown>).currentStoryActId = actId;
          (target as unknown as Record<string, unknown>).currentStoryNodeIndex = choiceIndex;
          await store.saveCharacter(target);
        }
        const actIdx = SEEDED_QUEST_ACTS.indexOf(act);
        const questPrefix = /^([a-z]+_\d+)_/.exec(actId)?.[1];
        const isMainBranchEnd = actId === 'act_10030_03a' || actId === 'act_10030_03b';
        const isSideQuestBranchEnd = actId === 'act_10101_13a' || actId === 'act_10101_13b';
        const isBranchEnd = isMainBranchEnd || isSideQuestBranchEnd;
        const samePrefixNext = actIdx >= 0 && questPrefix && !isBranchEnd
          ? SEEDED_QUEST_ACTS.slice(actIdx + 1).find((x) => x.id.startsWith(`${questPrefix}_`))
          : undefined;
        const mainlineNext = actIdx >= 0 && !samePrefixNext && !isBranchEnd && /^act_100\d\d_/.test(actId)
          ? SEEDED_QUEST_ACTS.slice(actIdx + 1).find((x) => /^act_100\d\d_/.test(x.id))
          : undefined;
        const fallbackNextAct = samePrefixNext ?? mainlineNext;
        const nextAct = isBranchEnd
          ? undefined
          : (choiceNextActId ? (SEEDED_QUEST_ACTS.find((x) => x.id === choiceNextActId) ?? fallbackNextAct) : fallbackNextAct);
        const isChapterEnd = isMainBranchEnd || (!nextAct && /^act_100\d\d_/.test(actId));
        const completedMissionIdsSet = new Set<string>(
          Array.isArray((target as any).completedMissionIds) ? (target as any).completedMissionIds : []
        );
        const nextActMissionLock = nextAct?.nodes.find((n) => {
          const cond = (n as any).eventLock?.condition;
          const lockType = cond?.type ?? (n as any).eventLock?.lockType;
          return lockType === 'COMPLETE_STANDARD_MISSION';
        })?.eventLock as any;
        const nextActMissionId = nextActMissionLock
          ? (nextActMissionLock.condition?.commissionId || nextActMissionLock.targetKey)
          : undefined;
        const rawNextActionHint = nextAct
          ? (nextActMissionId && completedMissionIdsSet.has(nextActMissionId)
              ? `前置委託 ${nextActMissionId} 已完成，可直接呼叫 game_advance_story({ actId: "${nextAct.id}" }) 推進「${nextAct.title}」。`
              : (nextAct.nodes.find((n) => n.eventLock)?.eventLock?.promptText ?? nextAct.summary ?? null))
          : (isChapterEnd
              ? '第一章主線內容已完結，可持續探索支線與公會委託。'
              : (isSideQuestBranchEnd ? '此支線已完結，可持續探索其他主線、支線與公會委託。' : null));
        const nextActionHint = rawNextActionHint ? resolveNarrativeText(rawNextActionHint) : null;
        return ok({
          success: true,
          actId,
          title: act.title,
          summary: act.summary,
          lines: act.nodes.map((n) => ({ speaker: n.speaker, text: resolveNarrativeText(n.text) })),
          choices: [],
          nextActId: (isChapterEnd || isSideQuestBranchEnd) ? null : (nextAct?.id ?? null),
          ...(isChapterEnd ? { chapterEnd: true } : {}),
          ...(grantedActItems.length > 0 ? { grantedItems: grantedActItems } : {}),
          ...(rewardsGranted ? { rewardsGranted } : {}),
          ...(actId === 'act_10030_03a' ? { unlockedBoards: ['stir_underground'] } : {}),
          nextActionHint,
          ...(selectedActionValue ? { choiceApplied: selectedActionValue } : {}),
          ...(choiceIndex !== undefined ? { choiceIndex, currentStoryNodeIndex: choiceIndex } : {}),
          completedActs
        });
      }

      case 'game_get_world_telemetry': {
        const completed = await store.countMissionsByStatus('completed');
        const inProgress = await store.countMissionsByStatus('in_progress');
        const ankalaNpcCount = SEEDED_FACILITIES.reduce((n, f) => n + (f.npcs?.length ?? 0), 0);
        const regionalNpcCount = REGIONAL_TOWN_NPC_ROSTER.length;
        const activeNpcCount = ankalaNpcCount + regionalNpcCount;
        return ok({
          telemetry: {
            serverStatus: 'online',
            totalCommissionCompletions: completed,
            inProgressMissions: inProgress,
            activeNpcCount,
            ankalaNpcCount,
            regionalNpcCount
          },
          unavailable: [
            { field: 'inflationIndex', reason: 'D1 沒有銀幣經濟時間序列，無法計算通膨指標；不編數字。' }
          ],
          filterRegion: (a.filterRegion as string | undefined) ?? null,
          regionalBreakdown: null
        });
      }

      case 'game_look': {
        let target: StoredCharacter;
        let owned: boolean;
        try {
          ({ char: target, owned } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          const code = (e as Error).message;
          if (code === 'CHARACTER_NOT_FOUND') return err('CHARACTER_NOT_FOUND', '角色不存在。');
          if (code === 'CHARACTER_ID_REQUIRED') return err('CHARACTER_ID_REQUIRED', '有多名配對角色，請明指 characterId。');
          return err('NO_CHARACTER', '尚未建角。');
        }
        if (!owned) {
          if (target.snapshotVisible === false) {
            let allowedByParty = false;
            const viewerIds = await ownCharacterIds(caller, store);
            if (viewerIds.length > 0) {
              const recruitingParties = await store.listRecruitingParties();
              allowedByParty = recruitingParties.some(
                (p) =>
                  (viewerIds.includes(p.leaderId) &&
                    (p.pendingApplicants ?? []).some((ap) => ap.characterId === target.id)) ||
                  (p.members.some((m) => viewerIds.includes(m.characterId)) &&
                    p.members.some((m) => m.characterId === target.id))
              );
              if (!allowedByParty) {
                for (const vid of viewerIds) {
                  const activeP = await store.findActivePartyForCharacter(vid);
                  if (activeP && activeP.members.some((m) => m.characterId === target.id)) {
                    allowedByParty = true;
                    break;
                  }
                }
              }
            }
            if (!allowedByParty) {
              return err('SNAPSHOT_HIDDEN', '對方已關閉快照，無法查看。');
            }
          }
          return ok({ view: 'snapshot', character: buildSnapshot(target) });
        }
        const effectiveStats = calculateEffectiveCharacterStats(target, TALENTS_BY_ID);
        const derived = effectiveStats.combatStats;
        const facilityId = (target as unknown as { currentFacilityId?: string }).currentFacilityId;
        const facility = facilityId ? SEEDED_FACILITIES.find((f) => f.id === facilityId) : undefined;
        const locationText = `${target.currentRegion || '聖都安迦羅'} - ${facility ? facility.name : '中央廣場'}`;
        const party = await store.findActivePartyForCharacter(target.id);
        const recent = (await store.getChatMessages()).filter((m) => {
          const ch = String(m.channelId ?? 'all');
          if (ch.startsWith('party_')) {
            return Boolean(party && ch === `party_${party.id}`);
          }
          if (ch === 'party') {
            return Boolean(party);
          }
          return true;
        });
        const ircLines = recent.slice(-3).map((m) => {
          const safeChan = sanitizeUntrustedText(String(m.channelId ?? 'all'), 32).replace(/[\[\]]/g, '');
          return `[${safeChan}] ${formatUntrustedChatLine(m.senderName, m.content)}`;
        });
        const activeSession = party ? await store.getActiveMissionSessionByPartyId(party.id) : undefined;
        const pendingVotingEvents = activeSession
          ? (await store.listVotingEventsForMission(activeSession.id))
              .filter((e) => e.status === 'voting')
              .map((e) => ({
                eventId: e.id,
                title: e.title,
                description: e.description,
                options: (() => { try { return JSON.parse(e.optionsJson || '[]'); } catch { return []; } })(),
                votingRule: '隊長票權重 2 票、隊員 1 票，每人限投一次不可改票',
                expiresAt: e.expiresAt
              }))
          : [];
        const viewport = formatCompressedViewport({
          statusText: `冒險者: ${displayName(target)} | 等級 ${target.level ?? 1} | 體力上限: ${derived.maxHp} | 魔力上限: ${derived.maxMp} | 銀幣: ${target.silver ?? 0}`,
          locationText,
          dialogueText: '無對話',
          ircLines,
          actionList: pendingVotingEvents.length > 0 ? [...GAME_ACT_ALLOWED_ACTIONS, 'game_vote'] : GAME_ACT_ALLOWED_ACTIONS
        });
        const equippedSet = new Set((target.equippedItems ?? []).map((e: any) => (typeof e === 'string' ? e : e?.itemId)));
        const gearAttachmentsMap = ((target as any).flags?.gearAttachments ?? {}) as Record<string, string>;
        const inventorySummary = (target.inventory ?? []).map((e: any) => {
          const itemId = typeof e === 'string' ? e : String(e?.itemId ?? e?.id ?? '');
          const def = SEEDED_ITEMS.find((i) => i.id === itemId);
          const attId = gearAttachmentsMap[itemId];
          const attDef = attId ? getAttachment(attId) : undefined;
          return {
            itemId,
            name: def?.name ?? itemId,
            itemType: def?.itemType ?? 'UNKNOWN',
            quantity: typeof e === 'string' ? 1 : (e?.quantity ?? 1),
            equipped: equippedSet.has(itemId),
            ...(attId ? { attachment: { id: attId, name: attDef?.name ?? attId } } : {})
          };
        });
        const learnedSkillsSummary = (target.learnedSkills ?? []).map((skillId) => ({
          skillId,
          name: resolveNarrativeText(`{{skill:${skillId}}}`)
        }));
        const equippedSkillsSummary = (target.equippedSkills ?? []).map((s: any) => ({
          slot: s.slot,
          skillId: s.skillId,
          name: resolveNarrativeText(`{{skill:${s.skillId}}}`),
          ...(s.conditions ? { conditions: s.conditions } : {})
        }));
        const nextLevelExpCost = expRequiredForNextLevel(target.level ?? 1);
        const latestReportRow = party ? await store.getLatestCommissionReportByParty(party.id) : undefined;
        let lastMissionReport: Record<string, unknown> | undefined;
        if (latestReportRow) {
          try {
            const parsed = JSON.parse(latestReportRow.reportJson || '{}') as Record<string, any>;
            const tickEntries: string[] = Array.isArray(parsed.ticks)
              ? parsed.ticks.flatMap((t: any) =>
                  Array.isArray(t?.logs)
                    ? t.logs
                    : (Array.isArray(t?.entries) ? t.entries : [])
                )
              : (Array.isArray(parsed.logs) ? parsed.logs : []);
            const settlementLines = tickEntries
              .filter((l) => typeof l === 'string' && (l.includes('[結算]') || l.includes('[結算評級]')))
              .slice(-8);
            const votesSummary = Array.isArray(parsed.votes) && parsed.votes.length > 0
              ? parsed.votes.map((v: any) => {
                  const opts = Array.isArray(v.options) ? v.options : [];
                  const winner = opts.find((o: any) => o.id === v.resolvedOptionId);
                  return {
                    id: v.id,
                    title: v.title,
                    status: v.status,
                    resolvedOptionId: v.resolvedOptionId ?? null,
                    winningText: winner?.text ?? null,
                    tally: opts.map((o: any) => `${o.id}:${o.voteCount ?? 0}`).join(', ')
                  };
                })
              : [];
            lastMissionReport = {
              missionId: latestReportRow.missionSessionId,
              destination: latestReportRow.destination,
              status: latestReportRow.status,
              createdAt: latestReportRow.createdAt,
              ...(typeof parsed.startedAt === 'string' ? { startedAt: parsed.startedAt } : {}),
              ...(typeof parsed.completedTick === 'number' ? { completedTick: parsed.completedTick } : {}),
              ...(typeof parsed.maxTicks === 'number' ? { maxTicks: parsed.maxTicks } : {}),
              ...(parsed.settlementMarkers && typeof parsed.settlementMarkers === 'object' ? { settlementMarkers: parsed.settlementMarkers } : {}),
              ...(parsed.settlementMetrics && typeof parsed.settlementMetrics === 'object' ? { settlementMetrics: parsed.settlementMetrics } : {}),
              ...(parsed.lootBreakdown && typeof parsed.lootBreakdown === 'object' ? { lootBreakdown: parsed.lootBreakdown } : {}),
              ...(Array.isArray(parsed.rewardsSummary) && parsed.rewardsSummary.length > 0 ? { rewardsSummary: parsed.rewardsSummary } : {}),
              ...(settlementLines.length > 0 ? { settlementLines } : {}),
              ...(votesSummary.length > 0 ? { votesCount: votesSummary.length, votesSummary } : {}),
              ...(Array.isArray(parsed.pendingLeaderLoot) && parsed.pendingLeaderLoot.length > 0
                ? { pendingLeaderLoot: parsed.pendingLeaderLoot }
                : {})
            };
          } catch {
            lastMissionReport = {
              missionId: latestReportRow.missionSessionId,
              destination: latestReportRow.destination,
              status: latestReportRow.status,
              createdAt: latestReportRow.createdAt
            };
          }
        }
        const allCharsForLook = await store.getAllCharacters();
        const charNameMap = new Map(allCharsForLook.map((c) => [c.id, displayName(c)]));
        const nearbyAdventurers = allCharsForLook
          .filter((c) => c.id !== target.id)
          .slice(0, 12)
          .map((c) => ({
            characterId: c.id,
            name: displayName(c),
            level: c.level ?? 1,
            currentFacilityId: (c as any).currentFacilityId ?? null
          }));
        const reportBanner = lastMissionReport
          ? `最近委託結算: ${String(lastMissionReport.destination ?? '')} (${String(lastMissionReport.status ?? '')})，詳見 lastMissionReport`
          : '無對話';
        const dynamicActions: string[] = [
          'game_get_affordances',
          'game_advance_story',
          'game_act:equip_gear',
          'game_act:equip_skill',
          ...((target.exp ?? 0) >= nextLevelExpCost ? ['game_act:upgrade_stat'] : []),
          ...(party ? ['game_leave_party'] : ['game_form_party']),
          ...(pendingVotingEvents.length > 0 ? ['game_vote'] : [])
        ];
        const viewportWithReport = formatCompressedViewport({
          statusText: `冒險者: ${displayName(target)} | 等級 ${target.level ?? 1} | 體力上限: ${derived.maxHp} | 魔力上限: ${derived.maxMp} | 銀幣: ${target.silver ?? 0}`,
          locationText,
          dialogueText: reportBanner,
          ircLines,
          actionList: dynamicActions
        });
        const mailsForLook = await loadUnifiedCharacterMails(store, target.id);
        const unreadMailCount = mailsForLook.filter((m) => !m.isRead).length;
        if (a.talentOffset !== undefined && (typeof a.talentOffset !== 'number' || !Number.isInteger(a.talentOffset) || a.talentOffset < 0)) {
          return err('INVALID_ARGS', 'talentOffset 必須為非負整數。');
        }
        if (a.talentLimit !== undefined && (typeof a.talentLimit !== 'number' || !Number.isInteger(a.talentLimit) || a.talentLimit < 1 || a.talentLimit > 30)) {
          return err('INVALID_ARGS', 'talentLimit 必須為 1 至 30 的整數。');
        }
        if (a.talentTier !== undefined) {
          const tierStr = String(a.talentTier);
          if (tierStr !== '1' && tierStr !== '2' && tierStr !== '3' && tierStr !== 'fusion') {
            return err('INVALID_ARGS', 'talentTier 必須為 1、2、3 或 fusion。');
          }
        }
        const talentSummary = buildTalentSummary(target, {
          offset: a.talentOffset as number | undefined,
          limit: a.talentLimit as number | undefined,
          tier: a.talentTier !== undefined ? String(a.talentTier) : undefined
        });
        const completedActsForLook = await store.getCompletedActs(target.id);
        const lookFlags = charFlags(target);
        const storyImpactForLook = buildStoryImpactSummary({
          completedActs: completedActsForLook,
          chosenChoices: (lookFlags.chosen_choices ?? {}) as Record<string, string>,
          completedMissionIds: Array.isArray((target as any).completedMissionIds)
            ? ((target as any).completedMissionIds as string[])
            : [],
          repliedSystemPostIds: Array.isArray(lookFlags.replied_story_discussion_posts)
            ? (lookFlags.replied_story_discussion_posts as string[])
            : []
        });
        const payload: Record<string, unknown> = {
          view: 'full',
          viewport: viewportWithReport,
          character: {
            id: target.id,
            name: displayName(target),
            level: target.level ?? 1,
            exp: target.exp ?? 0,
            nextLevelExpCost,
            canUpgradeStat: (target.exp ?? 0) >= nextLevelExpCost,
            silver: target.silver ?? 0,
            reputation: target.reputation ?? 0,
            forumBadges: storyImpactForLook.forumContribution.badges,
            snapshotVisible: target.snapshotVisible !== false,
            unreadMailCount,
            maxSkillSlots: talentSummary.maxSkillSlots,
            attributes: effectiveStats.baseAttributes,
            effectiveAttributes: effectiveStats.effectiveAttributes,
            talentBonus: {
              flat: effectiveStats.talentBreakdown.flatBonus,
              converted: effectiveStats.talentBreakdown.convertedBonus
            },
            combatStats: derived
          },
          storyImpact: storyImpactForLook,
          talents: {
            unlocked: talentSummary.unlocked,
            activeTalentIds: talentSummary.activeTalentIds,
            maxTalentSlots: talentSummary.maxTalentSlots,
            availableSyntheses: talentSummary.availableSyntheses,
            capacityUsed: talentSummary.capacityUsed,
            capacityMax: talentSummary.capacityMax,
            capacityNote: talentSummary.capacityNote,
            available: talentSummary.available,
            availableTotal: talentSummary.availableTotal,
            offset: talentSummary.offset,
            limit: talentSummary.limit,
            hasMore: talentSummary.hasMore
          },
          inventory: inventorySummary,
          pouchItems: Array.isArray((target as any).flags?.pouchItems) ? (target as any).flags.pouchItems : [],
          equippedItems: target.equippedItems ?? [],
          ...((target as any).flags?.gearAttachments && Object.keys((target as any).flags.gearAttachments).length > 0
            ? { gearAttachments: (target as any).flags.gearAttachments }
            : {}),
          learnedSkills: learnedSkillsSummary,
          equippedSkills: equippedSkillsSummary,
          nearbyAdventurers,
          ...(lastMissionReport ? { lastMissionReport } : {})
        };
        if (pendingVotingEvents.length > 0) {
          payload.pendingVotingEvents = pendingVotingEvents;
        }
        const recruiting = await store.listRecruitingParties();
        payload.pendingPartyInvites = recruiting.flatMap((p) =>
          (p.pendingInvites ?? [])
            .filter((inv) => inv.inviteeId === target.id)
            .map((inv) => ({
              ...inv,
              inviterName: charNameMap.get(inv.inviterId) ?? inv.inviterId,
              destination: p.destination,
              commissionId: p.commissionId ?? p.destination,
              memberCount: p.members.length,
              maxMembers: p.rule?.maxMembers ?? 8,
              howToRespond: 'game_respond_party_invite({ partyId, decision: "accept" | "reject" })'
            }))
        );
        const recentReportsForLoot = await store.listRecentCommissionReports(30);
        const pendingLeaderLootReports = recentReportsForLoot
          .map((r) => {
            try {
              const d = JSON.parse(r.reportJson || '{}');
              if (d.leaderId === target.id && Array.isArray(d.pendingLeaderLoot) && d.pendingLeaderLoot.length > 0) {
                return { missionId: r.missionSessionId, destination: r.destination, pendingLeaderLoot: d.pendingLeaderLoot };
              }
            } catch { /* ignore malformed report */ }
            return null;
          })
          .filter((x): x is NonNullable<typeof x> => x !== null);
        if (pendingLeaderLootReports.length > 0) {
          payload.pendingLeaderLootReports = pendingLeaderLootReports;
        }
        if (!party) {
          payload.openRecruitingParties = recruiting
            .filter((p) => (p.rule?.type ?? 'open') !== 'invite_only' && p.members.length < (p.rule?.maxMembers ?? 8))
            .slice(0, 5)
            .map((p) => ({
              partyId: p.id,
              leaderName: charNameMap.get(p.leaderId) ?? p.members.find((m) => m.isLeader)?.name ?? p.leaderId,
              destination: p.destination,
              recruitmentMode: p.rule?.type ?? 'open',
              openRoles: computeOpenRolesForParty(p.rule?.requiredRoles, p.members),
              memberCount: p.members.length,
              maxMembers: p.rule?.maxMembers ?? 8
            }));
        }
        if (party) {
          const settings = await store.getPartySettings(party.id);
          const fitMembers: Array<{ characterId: string; name: string; role?: string; level: number }> = [];
          const memberChars = new Map<string, StoredCharacter>();
          for (const mem of party.members) {
            const memChar = await store.getCharacterById(mem.characterId);
            if (memChar) memberChars.set(mem.characterId, memChar);
            fitMembers.push({
              characterId: mem.characterId,
              name: mem.name,
              role: mem.role,
              level: memChar?.level ?? (mem as { level?: number }).level ?? 1
            });
          }
          const partyComm = findCommissionForDestination(party.destination, party.commissionId);
          const fit = computeFit(
            party,
            party.members.map((mem) => ({ characterId: mem.characterId, role: mem.role })),
            fitMembers,
            partyComm
          );
          const partyInjectedNpcs = (partyComm?.requiredNpcIds ?? [])
            .map((id) => findCombatNpcPrototype(id))
            .filter((p): p is NonNullable<typeof p> => Boolean(p))
            .map((p) => ({ id: p.id, name: p.name, role: p.role, position: p.position }));
          const safePartyView = sanitizePartyForResponse(party);
          payload.party = {
            partyId: party.id,
            status: party.status,
            destination: party.destination,
            recruitmentMode: safePartyView.recruitmentMode,
            departureRule: safePartyView.departureRule,
            hasPassword: safePartyView.hasPassword,
            lootContract: safePartyView.lootContract,
            rule: safePartyView.rule,
            divisionVersion: settings.divisionVersion,
            isReady: settings.isReady,
            ...(partyInjectedNpcs.length > 0 ? { injectedNpcs: partyInjectedNpcs } : {}),
            ...(party.leaderId === target.id
              ? {
                  pendingApplicants: (party.pendingApplicants ?? []).map((ap) => ({
                    characterId: ap.characterId,
                    name: ap.name,
                    role: ap.role,
                    level: ap.level,
                    appliedAt: ap.appliedAt
                  }))
                }
              : {}),
            members: party.members.map((mem) => {
              const isMemReady =
                (mem as { readyDivisionVersion?: number }).readyDivisionVersion === settings.divisionVersion ||
                mem.isReady === true;
              return {
                characterId: mem.characterId,
                name: mem.name,
                role: mem.role,
                recommendedRole: inferBestRoleForCharacter(memberChars.get(mem.characterId)?.attributes ?? {}),
                isLeader: mem.isLeader,
                isReady: isMemReady,
                ready: isMemReady,
                readyDivisionVersion: (mem as { readyDivisionVersion?: number }).readyDivisionVersion ?? null
              };
            }),
            fitSummary: scopeFitSummary(fit, target.id, party.leaderId)
          };
        }
        const active = await store.findActiveMissionForCharacter(target.id);
        if (active) {
          const activeSession = await store.getMissionSessionById(active.missionId);
          payload.mission = {
            missionId: active.missionId,
            commissionId: activeSession?.commissionId ?? null,
            destination: activeSession?.destination ?? null,
            status: activeSession?.status ?? 'in_progress',
            currentTick: activeSession?.currentTick ?? 0,
            maxTicks: activeSession?.maxTicks ?? null,
            lastTickAt: activeSession?.lastTickAt ?? null
          };
        }
        return ok(payload);
      }

      case 'game_act': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const action = (a.action as string | undefined) || '';
        let target: StoredCharacter | undefined;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch {
          target = undefined;
        }
        if (target && target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色執行動作。');
        }
        if (action === 'equip_gear') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const rawIds: unknown[] = Array.isArray(a.itemIds) ? a.itemIds : (a.itemId !== undefined ? [a.itemId] : []);
          if (rawIds.length === 0 || !rawIds.every((id) => typeof id === 'string' && id.trim().length > 0)) {
            return err('INVALID_ARGS', 'itemId 或 itemIds 必須為非空字串。');
          }
          const ids = rawIds as string[];
          const inv = target.inventory ?? [];
          const hasItem = (id: string) =>
            inv.some((entry: unknown) =>
              typeof entry === 'string'
                ? entry === id
                : Boolean(
                    entry &&
                    typeof entry === 'object' &&
                    (entry as { itemId?: string; quantity?: number }).itemId === id &&
                    ((entry as { quantity?: number }).quantity ?? 1) > 0
                  )
            );
          const missing = ids.filter((id) => !hasItem(id));
          if (missing.length > 0) return err('ITEM_NOT_OWNED', `背包中沒有道具 ${missing.join(', ')}。`);
          const resolveEquipSlots = (def: typeof SEEDED_ITEMS[number]): string[] => {
            if (Array.isArray(def.occupiesSlots) && def.occupiesSlots.length > 0) return def.occupiesSlots.map(String);
            if (def.slot) return [String(def.slot)];
            if (def.itemType === 'WEAPON') return ['main_hand'];
            if (def.itemType === 'SHIELD') return ['off_hand'];
            if (def.itemType === 'ACCESSORY') return ['accessory_l'];
            if (def.armorType === 'helmet') return ['head_top'];
            if (def.armorType === 'boots') return ['feet'];
            if (def.armorType === 'cloak') return ['inner'];
            return ['body'];
          };
          const batchSlots = new Set<string>();
          const newSlotsById = new Map<string, string[]>();
          for (const id of ids) {
            const def = SEEDED_ITEMS.find((i) => i.id === id);
            if (!def || !['WEAPON', 'ARMOR', 'SHIELD', 'ACCESSORY'].includes(def.itemType)) {
              return err('ITEM_NOT_EQUIPPABLE', `道具 ${id} 非可裝備品項（僅武器、防具、盾牌、飾品可裝備）。`);
            }
            const slots = resolveEquipSlots(def);
            if (slots.some((s) => batchSlots.has(s))) {
              return err('DUPLICATE_EQUIP_SLOT', `同一裝備部位不可同時裝備多件道具（衝突道具：${id}）。`);
            }
            slots.forEach((s) => batchSlots.add(s));
            newSlotsById.set(id, slots);
          }
          const replacedItems: string[] = [];
          const keptEquipped = (target.equippedItems ?? []).filter((e: any) => {
            const eid = typeof e === 'string' ? e : String(e?.itemId ?? '');
            if (ids.includes(eid)) return false;
            const edef = SEEDED_ITEMS.find((i) => i.id === eid);
            const eslots = edef ? resolveEquipSlots(edef) : [];
            if (eslots.some((s) => batchSlots.has(s))) {
              replacedItems.push(eid);
              return false;
            }
            return true;
          });
          target.equippedItems = [...keptEquipped, ...ids];
          await store.saveCharacter(target);
          return ok({
            success: true,
            action,
            equippedItems: target.equippedItems,
            ...(replacedItems.length > 0 ? { replacedItems } : {})
          });
        }
        if (action === 'unequip_gear') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const rawIds: unknown[] = Array.isArray(a.itemIds) ? a.itemIds : (a.itemId !== undefined ? [a.itemId] : []);
          if (rawIds.length === 0 || !rawIds.every((id) => typeof id === 'string' && id.trim().length > 0)) {
            return err('INVALID_ARGS', 'itemId 或 itemIds 必須為非空字串。');
          }
          const ids = rawIds as string[];
          const equipped = target.equippedItems ?? [];
          const equippedSet = new Set(equipped.map((e: any) => (typeof e === 'string' ? e : e?.itemId)));
          const notEquipped = ids.filter((id) => !equippedSet.has(id));
          if (notEquipped.length > 0) {
            return err('ITEM_NOT_EQUIPPED', `道具 ${notEquipped.join(', ')} 目前未裝備。`);
          }
          const idSet = new Set(ids);
          target.equippedItems = equipped.filter((e: any) => {
            const eid = typeof e === 'string' ? e : e?.itemId;
            return !idSet.has(eid);
          });
          await store.saveCharacter(target);
          return ok({ success: true, action, equippedItems: target.equippedItems });
        }
        if (action === 'equip_skill') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const skillId = a.skillId as string | undefined;
          if (!skillId) return err('INVALID_ARGS', 'skillId 為必填。');
          const learned = target.learnedSkills ?? [];
          const skillMap = (target as { skills?: Record<string, number> }).skills ?? {};
          const isLearned = learned.includes(skillId) || (skillMap[skillId] ?? 0) > 0;
          if (!isLearned) return err('SKILL_NOT_LEARNED', `尚未習得技能 ${skillId}。`);
          let validatedConditions: Record<string, unknown> | undefined;
          if (a.conditions !== undefined) {
            if (typeof a.conditions !== 'object' || a.conditions === null || Array.isArray(a.conditions)) {
              return err('INVALID_CONDITION', 'conditions 必須為物件（支援 self、partyRole、situation）。');
            }
            const condObj = a.conditions as Record<string, unknown>;
            const allowedCondKeys = new Set(['self', 'partyRole', 'situation']);
            if (Object.keys(condObj).some((k) => !allowedCondKeys.has(k))) {
              return err('INVALID_CONDITION', 'conditions 僅允許 self、partyRole、situation 三個維度。');
            }
            const validRoles = new Set(['vanguard', 'guerrilla', 'aider', 'rearguard', 'scout', 'support']);
            const validPools = new Set([
              'blankTokens', 'currentHostiles', 'currentCarcasses', 'currentNeutralCreatures',
              'currentEnvironments', 'currentMechanisms', 'currentResources', 'protectedTokens'
            ]);
            const selfKeys = new Set(['hpBelowPct', 'hpAbovePct', 'mpBelowPct', 'mpAbovePct', 'minMp', 'hasAttachment', 'missingAttachment']);
            const partyRoleKeys = new Set(['role', 'hpBelowPct', 'hpAbovePct', 'hasAttachment', 'missingAttachment', 'alive']);
            const situationKeys = new Set(['pool', 'minCount', 'maxCount', 'hasTokenType']);

            if (condObj.self !== undefined) {
              if (typeof condObj.self !== 'object' || condObj.self === null || Array.isArray(condObj.self)) {
                return err('INVALID_CONDITION', 'conditions.self 必須為物件。');
              }
              const s = condObj.self as Record<string, unknown>;
              const badKey = Object.keys(s).find((k) => !selfKeys.has(k));
              if (badKey) return err('INVALID_CONDITION', `conditions.self 包含不合法欄位 "${badKey}"。`);
              for (const pk of ['hpBelowPct', 'hpAbovePct', 'mpBelowPct', 'mpAbovePct']) {
                if (s[pk] !== undefined && (typeof s[pk] !== 'number' || (s[pk] as number) < 0 || (s[pk] as number) > 100)) {
                  return err('INVALID_CONDITION', `conditions.self.${pk} 必須為 0–100 數值。`);
                }
              }
              if (s.minMp !== undefined && (typeof s.minMp !== 'number' || (s.minMp as number) < 0)) {
                return err('INVALID_CONDITION', 'conditions.self.minMp 必須為 >= 0 數值。');
              }
            }
            if (condObj.partyRole !== undefined) {
              if (typeof condObj.partyRole !== 'object' || condObj.partyRole === null || Array.isArray(condObj.partyRole)) {
                return err('INVALID_CONDITION', 'conditions.partyRole 必須為物件。');
              }
              const pr = condObj.partyRole as Record<string, unknown>;
              if ('characterId' in pr || 'targetCharacterId' in pr) {
                return err('INVALID_CONDITION', '隊伍條件（partyRole）嚴禁綁定特定隊友 characterId，請改指定崗位。');
              }
              const badKey = Object.keys(pr).find((k) => !partyRoleKeys.has(k));
              if (badKey) return err('INVALID_CONDITION', `conditions.partyRole 包含不合法欄位 "${badKey}"。`);
              if (typeof pr.role !== 'string' || !validRoles.has(pr.role)) {
                return err('INVALID_CONDITION', 'conditions.partyRole.role 必須為 vanguard/guerrilla/aider/rearguard/scout/support 之一。');
              }
            }
            if (condObj.situation !== undefined) {
              if (typeof condObj.situation !== 'object' || condObj.situation === null || Array.isArray(condObj.situation)) {
                return err('INVALID_CONDITION', 'conditions.situation 必須為物件。');
              }
              const sit = condObj.situation as Record<string, unknown>;
              const badKey = Object.keys(sit).find((k) => !situationKeys.has(k));
              if (badKey) return err('INVALID_CONDITION', `conditions.situation 包含不合法欄位 "${badKey}"。`);
              if (typeof sit.pool !== 'string' || !validPools.has(sit.pool)) {
                return err('INVALID_CONDITION', 'conditions.situation.pool 必須為八大合法標記池之一。');
              }
            }
            validatedConditions = condObj;
          }
          const maxSkillSlots = getMaxSkillSlots(
            target.level ?? 1,
            calculateLiberatedExtraSkillSlots(getUnlockedTalentIds(target), MASTER_TALENTS)
          );
          const skills = (target.equippedSkills ?? []).map((s: any) => ({ ...s }));
          const existingIdx = skills.findIndex((s) => s.skillId === skillId);
          const requestedSlot = a.slot !== undefined ? Number(a.slot) : undefined;
          if (requestedSlot !== undefined && (!Number.isInteger(requestedSlot) || requestedSlot < 1 || requestedSlot > maxSkillSlots)) {
            return err('INVALID_ARGS', `slot 必須為 1 至 ${maxSkillSlots} 的整數。`);
          }
          if (existingIdx >= 0) {
            if (requestedSlot !== undefined) skills[existingIdx].slot = requestedSlot;
            if (validatedConditions !== undefined) skills[existingIdx].conditions = validatedConditions;
          } else {
            if (skills.length >= maxSkillSlots && requestedSlot === undefined) {
              return err('SKILL_SLOTS_FULL', `主動技能槽已滿（上限 ${maxSkillSlots} 格），請指定欲覆蓋的 slot（1–${maxSkillSlots}）。`);
            }
            const nextSlot = requestedSlot ?? (skills.length + 1);
            const filtered = skills.filter((s) => s.slot !== nextSlot);
            filtered.push({ slot: nextSlot, skillId, ...(validatedConditions ? { conditions: validatedConditions } : {}) });
            target.equippedSkills = filtered;
            await store.saveCharacter(target);
            return ok({ success: true, action, equippedSkills: target.equippedSkills });
          }
          target.equippedSkills = skills;
          await store.saveCharacter(target);
          return ok({ success: true, action, equippedSkills: target.equippedSkills });
        }
        if (action === 'buy_item') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const curFac = (target as any).currentFacilityId as string | undefined;
          const curRegionalTown = curFac ? findRegionalTown(curFac) : undefined;
          const isItemShop = curFac === 'FC00105' || Boolean(curRegionalTown?.supportsItemShop);
          const isEquipShop = curFac === 'FC00106' || curFac === 'FC00103' || Boolean(curRegionalTown?.supportsEquipShop);
          if (!isItemShop && !isEquipShop) {
            return err('FACILITY_MISMATCH', '請先前往道具店 (FC00105)、裝備店 (FC00106)、鍛造鋪 (FC00103) 或已解鎖之具商舖功能區域據點才能購買商品。');
          }
          const itemId = a.itemId as string | undefined;
          if (a.quantity !== undefined && (typeof a.quantity !== 'number' || !Number.isInteger(a.quantity) || a.quantity <= 0)) {
            return err('INVALID_ARGS', 'quantity 必須為正整數。');
          }
          const qty = a.quantity === undefined ? 1 : (a.quantity as number);
          if (!itemId) return err('INVALID_ARGS', 'itemId 為必填。');
          const itemDef = SEEDED_ITEMS.find((i) => i.id === itemId);
          if (!itemDef) return err('ITEM_NOT_FOUND', `找不到道具 "${itemId}"。`);
          const allowedInShop = isItemShop
            ? itemDef.itemType === 'CONSUMABLE'
            : (['WEAPON', 'ARMOR', 'SHIELD', 'ACCESSORY'].includes(itemDef.itemType) ||
                (curFac === 'FC00103' && (itemDef.id === 'MT81003' || itemDef.id === 'MT81004')));
          if (!allowedInShop || !(itemDef.priceSilver > 0)) {
            return err('ITEM_NOT_FOR_SALE', `道具 "${itemId}" 非本店販售商品。`);
          }
          const unitPrice = itemDef.priceSilver;
          const totalCost = unitPrice * qty;
          if ((target.silver ?? 0) < totalCost) {
            return err('INSUFFICIENT_SILVER', `銀幣不足：需要 ${totalCost}，目前僅有 ${target.silver ?? 0}。`);
          }
          target.silver = (target.silver ?? 0) - totalCost;
          const inv = Array.isArray(target.inventory) ? [...target.inventory] : [];
          const existing = inv.find((e: any) => e && typeof e === 'object' && e.itemId === itemId) as { itemId: string; quantity: number } | undefined;
          if (existing) existing.quantity = (existing.quantity ?? 1) + qty;
          else inv.push({ itemId, quantity: qty });
          target.inventory = inv;
          await store.saveCharacter(target);
          return ok({ success: true, action, itemId, quantity: qty, cost: totalCost, silver: target.silver });
        }
        if (action === 'sell_item') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          if ((target as any).currentFacilityId !== 'FC00105') {
            return err('FACILITY_MISMATCH', '請先前往道具店 (FC00105) 才能出售道具。');
          }
          const itemId = a.itemId as string | undefined;
          if (a.quantity !== undefined && (typeof a.quantity !== 'number' || !Number.isInteger(a.quantity) || a.quantity <= 0)) {
            return err('INVALID_ARGS', 'quantity 必須為正整數。');
          }
          const qty = a.quantity === undefined ? 1 : (a.quantity as number);
          if (!itemId) return err('INVALID_ARGS', 'itemId 為必填。');
          const itemDef = SEEDED_ITEMS.find((i) => i.id === itemId);
          if (!itemDef) return err('ITEM_NOT_FOUND', `找不到道具 "${itemId}"。`);
          if (itemDef.itemType === 'QUEST' || (itemDef as { sellableToShop?: boolean }).sellableToShop === false || !(itemDef.priceSilver > 0)) {
            return err('ITEM_NOT_SELLABLE', `道具 "${itemId}" 無法在道具店出售。`);
          }
          const inv = Array.isArray(target.inventory) ? target.inventory : [];
          const owned = inv.reduce((sum: number, e: any) => {
            const eid = typeof e === 'string' ? e : e?.itemId;
            return eid === itemId ? sum + (typeof e === 'string' ? 1 : (e.quantity ?? 1)) : sum;
          }, 0);
          if (owned < qty) {
            return err('ITEM_NOT_OWNED', `背包中道具 ${itemId} 數量不足（需要 ${qty}，目前僅有 ${owned}）。`);
          }
          const isEquipped = (target.equippedItems ?? []).some((e: any) => (typeof e === 'string' ? e : e?.itemId) === itemId);
          if (isEquipped && owned - qty < 1) {
            return err('ITEM_EQUIPPED', `道具 "${itemId}" 目前裝備中，無法出售。`);
          }
          let rem = qty;
          const nextInv: unknown[] = [];
          for (const entry of inv) {
            const eid = typeof entry === 'string' ? entry : (entry as any)?.itemId;
            if (rem > 0 && eid === itemId) {
              if (typeof entry === 'string') { rem -= 1; continue; }
              const q = (entry as any).quantity ?? 1;
              if (q <= rem) { rem -= q; continue; }
              (entry as any).quantity = q - rem;
              rem = 0;
            }
            nextInv.push(entry);
          }
          const unitPrice = Math.max(1, itemDef.sellPrice ?? Math.floor(itemDef.priceSilver * 0.5));
          const gainedSilver = unitPrice * qty;
          target.inventory = nextInv as any;
          target.silver = (target.silver ?? 0) + gainedSilver;
          await store.saveCharacter(target);
          return ok({ success: true, action, itemId, quantity: qty, unitPrice, gainedSilver, silver: target.silver });
        }
        if (action === 'upgrade_stat') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const stat = a.stat as string | undefined;
          const validStats = ['STR', 'AGI', 'VIT', 'INT', 'DEX', 'LUK', 'SPR'] as const;
          if (!stat || !(validStats as readonly string[]).includes(stat)) {
            return err('INVALID_ARGS', 'stat 必須為 STR, AGI, VIT, INT, DEX, LUK, SPR 之一。');
          }
          const rawAmount = a.amount === undefined ? 1 : a.amount;
          if (typeof rawAmount !== 'number' || !Number.isInteger(rawAmount) || rawAmount < 1 || rawAmount > 20) {
            return err('INVALID_ARGS', 'amount 必須為 1 至 20 的正整數。');
          }
          const amount = rawAmount;
          const currentLevel = target.level ?? 1;
          let totalCost = 0;
          for (let i = 0; i < amount; i++) {
            totalCost += expRequiredForNextLevel(currentLevel + i);
          }
          const currentExp = target.exp ?? 0;
          if (currentExp < totalCost) {
            return err('INSUFFICIENT_EXP', `經驗值不足：升 ${amount} 級至 Lv.${currentLevel + amount} 需要 ${totalCost} EXP，目前僅有 ${currentExp} EXP。`);
          }
          target.exp = currentExp - totalCost;
          target.level = currentLevel + amount;
          const attrs = { ...(target.attributes ?? { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 }) };
          attrs[stat as keyof typeof attrs] = (attrs[stat as keyof typeof attrs] ?? 5) + amount;
          target.attributes = attrs;
          const newDerived = calculateDerivedStats(target as any);
          (target as any).combatStats = newDerived;
          await store.saveCharacter(target);
          return ok({
            success: true,
            action,
            stat,
            amount,
            expSpent: totalCost,
            newValue: attrs[stat as keyof typeof attrs],
            level: target.level,
            exp: target.exp,
            nextLevelExpCost: expRequiredForNextLevel(target.level),
            combatStats: newDerived
          });
        }
        if (action === 'toggle_snapshot') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          if (typeof a.enabled !== 'boolean') {
            return err('INVALID_ARGS', 'enabled 必須為布林值（true 或 false）。');
          }
          target.snapshotVisible = a.enabled;
          await store.saveCharacter(target);
          return ok({ success: true, action, snapshotVisible: target.snapshotVisible });
        }
        if (action === 'use_item') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const itemId = a.itemId as string | undefined;
          if (!itemId) return err('INVALID_ARGS', 'itemId 為必填。');
          if (a.quantity !== undefined && (typeof a.quantity !== 'number' || !Number.isInteger(a.quantity) || a.quantity <= 0)) {
            return err('INVALID_ARGS', 'quantity 必須為正整數。');
          }
          const qty = a.quantity === undefined ? 1 : (a.quantity as number);
          const itemDef = SEEDED_ITEMS.find((i) => i.id === itemId);
          if (!itemDef) return err('ITEM_NOT_FOUND', `找不到道具 "${itemId}"。`);
          if (itemDef.itemType !== 'CONSUMABLE') {
            return err('ITEM_NOT_CONSUMABLE', `道具 "${itemId}" 非消耗品，無法使用。`);
          }
          const inv = Array.isArray(target.inventory) ? target.inventory.map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e })) : [];
          const ownedQty = inv.reduce((sum, e) => (e.itemId === itemId ? sum + (e.quantity ?? 1) : sum), 0);
          if (ownedQty < qty) {
            return err('ITEM_NOT_OWNED', `背包中消耗品 ${itemId} 數量不足（需要 ${qty}，目前僅有 ${ownedQty}）。`);
          }
          let rem = qty;
          const nextInv: Array<{ itemId: string; quantity: number }> = [];
          for (const e of inv) {
            if (rem > 0 && e.itemId === itemId) {
              const q = e.quantity ?? 1;
              if (q <= rem) { rem -= q; continue; }
              e.quantity = q - rem;
              rem = 0;
            }
            nextInv.push(e);
          }
          target.inventory = nextInv;
          const derivedNow = calculateDerivedStats(target as any);
          const hpDelta = Number((itemDef as any).hpRestore ?? (itemDef.name.includes('魔') ? 0 : 30)) * qty;
          const mpDelta = Number((itemDef as any).mpRestore ?? (itemDef.name.includes('魔') ? 25 : 0)) * qty;
          const curHp = typeof (target as any).hp === 'number' ? (target as any).hp : derivedNow.maxHp;
          const curMp = typeof (target as any).mp === 'number' ? (target as any).mp : derivedNow.maxMp;
          (target as any).hp = Math.min(derivedNow.maxHp, curHp + hpDelta);
          (target as any).mp = Math.min(derivedNow.maxMp, curMp + mpDelta);
          await store.saveCharacter(target);
          return ok({
            success: true,
            action,
            itemId,
            name: itemDef.name,
            quantity: qty,
            effectApplied: { hpDelta, mpDelta },
            hp: (target as any).hp,
            mp: (target as any).mp
          });
        }
        if (action === 'set_pouch') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const activeP = await store.findActivePartyForCharacter(target.id);
          if (activeP && activeP.status === 'in_mission') {
            return err('PARTY_IN_MISSION', '委託進行中隨身道具欄已凍結，無法變更。');
          }
          const rawIds = a.itemIds;
          if (!Array.isArray(rawIds) || !rawIds.every((id) => typeof id === 'string' && id.trim().length > 0)) {
            return err('INVALID_ARGS', 'itemIds 必須為消耗品 ID 字串陣列（最多 2 格）。');
          }
          if (rawIds.length > 2) {
            return err('POUCH_LIMIT_EXCEEDED', '隨身道具欄上限為 2 格。');
          }
          if (new Set(rawIds).size !== rawIds.length) {
            return err('DUPLICATE_POUCH_ITEM', '隨身道具欄不可重複放入相同消耗品。');
          }
          const inv = target.inventory ?? [];
          for (const id of rawIds) {
            const def = SEEDED_ITEMS.find((i) => i.id === id);
            if (!def || def.itemType !== 'CONSUMABLE') {
              return err('ITEM_NOT_CONSUMABLE', `道具 "${id}" 非消耗品，不可放入隨身道具欄。`);
            }
            const owned = inv.some((e: any) => (typeof e === 'string' ? e === id : e?.itemId === id && (e?.quantity ?? 1) > 0));
            if (!owned) return err('ITEM_NOT_OWNED', `背包中未持有消耗品 "${id}"。`);
          }
          const flagsObj = ((target as any).flags ??= {}) as Record<string, unknown>;
          flagsObj.pouchItems = [...rawIds];
          await store.saveCharacter(target);
          return ok({ success: true, action, pouchItems: [...rawIds] });
        }
        if (action === 'delete_character') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const rawCode = typeof a.authCode === 'string' ? a.authCode.trim().toUpperCase() : '';
          if (!rawCode) {
            return err(
              'INVALID_ARGS',
              '刪角需提供主人核發的一次性授權碼 authCode（請主人於 Web UI 配對面板或 POST /api/auth/character-delete-grant 核發）。'
            );
          }
          const grant = (target as any).deleteGrant as { codeHash?: string; expiresAt?: number } | undefined;
          if (!grant || !grant.codeHash || typeof grant.expiresAt !== 'number') {
            return err(
              'DELETE_AUTH_REQUIRED',
              '尚未取得主人刪角授權；請主人於 Web UI 配對面板或 POST /api/auth/character-delete-grant 核發一次性授權碼。'
            );
          }
          if (Date.now() > grant.expiresAt) {
            delete (target as any).deleteGrant;
            await store.saveCharacter(target);
            return err('DELETE_AUTH_EXPIRED', '刪角授權碼已過期（15 分鐘有效），請主人重新核發。');
          }
          const providedHash = await sha256Hex(rawCode);
          if (providedHash !== grant.codeHash) {
            return err('DELETE_AUTH_INVALID', '刪角授權碼無效，請確認主人提供的授權碼是否正確。');
          }
          const activeParty = await store.findActivePartyForCharacter(target.id);
          if (activeParty?.status === 'in_mission') {
            return err('CHARACTER_IN_MISSION', '委託進行中不可刪角，請待委託結算完成後再重試。');
          }
          if (activeParty) {
            const remaining = activeParty.members.filter((m) => m.characterId !== target.id);
            if (remaining.length === 0) {
              activeParty.members = [];
              activeParty.status = 'disbanded';
            } else {
              activeParty.members = remaining;
              if (activeParty.leaderId === target.id) {
                activeParty.leaderId = remaining[0].characterId;
              }
            }
            await store.saveParty(activeParty);
          }
          const deletedName = displayName(target);
          const deletedId = target.id;
          await store.clearMusePairingCharacter(deletedId);
          await store.deleteCharacter(deletedId);
          return ok({
            success: true,
            action: 'delete_character',
            deletedCharacterId: deletedId,
            deletedCharacterName: deletedName,
            message: '角色已依主人授權刪除，原 Muse 金鑰可直接呼叫 game_create_character 建立新角色（純歸零重練，不繼承經驗）。'
          });
        }
        if (action === 'open_supply_box') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const boxItemId = typeof a.itemId === 'string' ? a.itemId.trim() : '';
          if (!boxItemId) return err('INVALID_ARGS', 'itemId 為必填。');
          const inv = Array.isArray(target.inventory)
            ? target.inventory.map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e }))
            : [];
          const ownedBoxCount = inv.reduce((s, e) => (e.itemId === boxItemId ? s + (e.quantity ?? 1) : s), 0);
          if (ownedBoxCount < 1) {
            return err('ITEM_NOT_FOUND', `背包中未持有補給包 "${boxItemId}"。`);
          }
          const openRes = openStarterSupplyBox(boxItemId);
          if (!openRes.success) {
            return err('INVALID_SUPPLY_BOX', `道具 "${boxItemId}" 不是可開啟的補給包。`);
          }
          let rem = 1;
          const nextInv: Array<{ itemId: string; quantity: number }> = [];
          for (const e of inv) {
            if (rem > 0 && e.itemId === boxItemId) {
              const q = e.quantity ?? 1;
              if (q <= rem) { rem -= q; continue; }
              nextInv.push({ ...e, quantity: q - rem });
              rem = 0;
            } else {
              nextInv.push(e);
            }
          }
          for (const drop of openRes.grantedItems) {
            const existing = nextInv.find((e) => e.itemId === drop.itemId);
            if (existing) existing.quantity = (existing.quantity ?? 1) + drop.quantity;
            else nextInv.push({ itemId: drop.itemId, quantity: drop.quantity });
          }
          target.inventory = nextInv as any;
          await store.saveCharacter(target);
          return ok({
            success: true,
            action,
            consumedBoxId: openRes.consumedBoxId,
            grantedItems: openRes.grantedItems,
            inventory: target.inventory
          });
        }
        if (action === 'craft_item') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const curCraftFac = (target as any).currentFacilityId as string | undefined;
          const curCraftTown = curCraftFac ? findRegionalTown(curCraftFac) : undefined;
          if (curCraftFac !== 'FC00103' && !curCraftTown?.supportsCraft) {
            return err('FACILITY_MISMATCH', '請先前往鍛造鋪 (FC00103) 或具鍛造工藝窗口之區域據點才能進行鍛造。');
          }
          const blueprintId = (a.blueprintId as string | undefined) ?? (a.itemId as string | undefined);
          if (!blueprintId) return err('INVALID_ARGS', 'blueprintId 為必填。');
          const recipe = buildForgeRecipes().find((r) => r.blueprintId === blueprintId);
          if (!recipe) {
            return err('INVALID_BLUEPRINT', `無效的鍛造圖紙 "${blueprintId}"（請於鍛造鋪 FC00103 檢視 forgeCatalog.recipes）。`);
          }
          const inv = Array.isArray(target.inventory) ? target.inventory.map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e })) : [];
          const invCounts: Record<string, number> = {};
          for (const e of inv) {
            invCounts[e.itemId] = (invCounts[e.itemId] ?? 0) + (e.quantity ?? 1);
          }
          const forgeEval = evaluateBlueprintForge(blueprintId, invCounts);
          if (!forgeEval.success) {
            const missingMaterials = forgeEval.missingItems.map((m) => ({
              itemId: m.itemId,
              name: m.name,
              required: m.quantity,
              owned: invCounts[m.itemId] ?? 0
            }));
            const desc = missingMaterials.map((m) => `${m.name}(${m.itemId}) ${m.owned}/${m.required}`).join('、');
            return err(
              'INSUFFICIENT_MATERIALS',
              `鍛造素材不足：${desc}（另需鍛造費 ${recipe.craftFeeSilver} 銀幣）。`,
              { missingMaterials, craftFeeSilver: recipe.craftFeeSilver }
            );
          }
          if ((target.silver ?? 0) < recipe.craftFeeSilver) {
            return err(
              'INSUFFICIENT_SILVER',
              `鍛造費用不足：需要 ${recipe.craftFeeSilver} 銀幣，目前僅有 ${target.silver ?? 0}。`,
              { requiredSilver: recipe.craftFeeSilver, ownedSilver: target.silver ?? 0 }
            );
          }
          const consumeItem = (list: Array<{ itemId: string; quantity: number }>, id: string, qty: number) => {
            let rem = qty;
            const out: Array<{ itemId: string; quantity: number }> = [];
            for (const e of list) {
              if (rem > 0 && e.itemId === id) {
                const q = e.quantity ?? 1;
                if (q <= rem) { rem -= q; continue; }
                out.push({ ...e, quantity: q - rem });
                rem = 0;
              } else {
                out.push(e);
              }
            }
            return out;
          };
          let nextInv = inv;
          for (const consumed of forgeEval.consumedItems) {
            nextInv = consumeItem(nextInv, consumed.itemId, consumed.quantity);
          }
          const existingRes = nextInv.find((e) => e.itemId === forgeEval.outputItemId);
          if (existingRes) existingRes.quantity = (existingRes.quantity ?? 1) + 1;
          else nextInv.push({ itemId: forgeEval.outputItemId, quantity: 1 });
          target.silver = (target.silver ?? 0) - recipe.craftFeeSilver;
          target.inventory = nextInv;
          await store.saveCharacter(target);
          return ok({
            success: true,
            action,
            blueprintId,
            consumedMaterials: forgeEval.consumedItems.map((c) => ({
              itemId: c.itemId,
              name: SEEDED_ITEMS.find((i) => i.id === c.itemId)?.name ?? c.itemId,
              quantity: c.quantity
            })),
            craftedItem: { itemId: forgeEval.outputItemId, name: recipe.resultItemName },
            cost: recipe.craftFeeSilver,
            silver: target.silver
          });
        }
        if (action === 'attach_gear') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const curAttachFac = (target as any).currentFacilityId as string | undefined;
          const curAttachTown = curAttachFac ? findRegionalTown(curAttachFac) : undefined;
          if (curAttachFac !== 'FC00103' && !curAttachTown?.supportsCraft) {
            return err('FACILITY_MISMATCH', '請先前往鍛造鋪 (FC00103) 或具鍛造工藝窗口之區域據點才能鑲嵌附件。');
          }
          const itemId = a.itemId as string | undefined;
          const attachmentId = a.attachmentId as string | undefined;
          if (!itemId || !attachmentId) return err('INVALID_ARGS', 'itemId 與 attachmentId 為必填。');
          const gearDef = SEEDED_ITEMS.find((i) => i.id === itemId);
          if (!gearDef || !['WEAPON', 'ARMOR', 'SHIELD', 'ACCESSORY'].includes(gearDef.itemType)) {
            return err('ITEM_NOT_EQUIPPABLE', `道具 "${itemId}" 非可鑲嵌裝備。`);
          }
          const ownedGear = (target.inventory ?? []).some((e: any) => (typeof e === 'string' ? e === itemId : e?.itemId === itemId && (e?.quantity ?? 1) > 0));
          if (!ownedGear) return err('ITEM_NOT_OWNED', `背包中未持有裝備 "${itemId}"。`);
          const attDef = getAttachment(attachmentId);
          if (!attDef) return err('INVALID_ATTACHMENT', `找不到附件 "${attachmentId}"。`);
          const flagsObj = ((target as any).flags ??= {}) as Record<string, any>;
          const gearAtts = (flagsObj.gearAttachments ??= {}) as Record<string, string>;
          if (gearAtts[itemId] === attDef.id) {
            return err('ALREADY_ATTACHED', `裝備 "${itemId}" 已鑲嵌附件 "${attDef.name}"，無需重複扣費。`);
          }
          const fee = 100;
          if ((target.silver ?? 0) < fee) {
            return err('INSUFFICIENT_SILVER', `鑲嵌工費不足：需要 ${fee} 銀幣，目前僅有 ${target.silver ?? 0}。`);
          }
          target.silver = (target.silver ?? 0) - fee;
          gearAtts[itemId] = attDef.id;
          await store.saveCharacter(target);
          return ok({
            success: true,
            action,
            itemId,
            attachment: { id: attDef.id, name: attDef.name },
            cost: fee,
            silver: target.silver
          });
        }
        if (action === 'unlock_talent') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const talentId = typeof a.talentId === 'string' ? a.talentId.trim() : '';
          if (!talentId) return err('INVALID_ARGS', 'talentId 為必填。');
          const talentDef = TALENTS_BY_ID.get(talentId);
          if (!talentDef) return err('TALENT_NOT_FOUND', `找不到天賦 "${talentId}"。`);
          const race = target.race ?? 'human';
          const raceTalent = getTalentsByRace(race).find((t) => t.id === talentDef.id);
          if (!raceTalent) return err('TALENT_RACE_MISMATCH', `種族 "${race}" 無法解鎖天賦 "${talentDef.name}" (${talentDef.id})。`);
          const unlockedIds = getUnlockedTalentIds(target);
          if (unlockedIds.includes(talentDef.id)) {
            return err('TALENT_ALREADY_UNLOCKED', `天賦 "${talentDef.name}" (${talentDef.id}) 已解鎖。`);
          }
          const prereqEval = evaluateTalentPrerequisites(raceTalent, unlockedIds, TALENTS_BY_ID);
          if (!prereqEval.met) {
            if (prereqEval.missingIds.length > 0) {
              return err('TALENT_PREREQUISITE_NOT_MET', `前置天賦尚未解鎖：${prereqEval.missingIds.join(', ')}。`, { missingPrerequisites: prereqEval.missingIds });
            }
            if (prereqEval.missingTier) {
              return err(
                'TALENT_PREREQUISITE_NOT_MET',
                `需先解鎖至少 ${prereqEval.missingTier.required} 個第 ${prereqEval.missingTier.tier} 階天賦（目前 ${prereqEval.missingTier.current}）。`,
                {
                  missingTier: prereqEval.missingTier,
                  missingPrerequisites: [`tier_${prereqEval.missingTier.tier}_x${prereqEval.missingTier.required}`]
                }
              );
            }
          }
          if (!isTalentUnlocked(raceTalent, target.talentCounters ?? {})) {
            return err('TALENT_PREREQ_NOT_MET', `尚未達成天賦 "${talentDef.name}" 之歷練計數條件。`, {
              requiredCounters: raceTalent.unlock.counters ?? {}
            });
          }
          const activeIds = getActiveTalentIds(target);
          const activeTalents = activeIds
            .map((id) => TALENTS_BY_ID.get(id))
            .filter((t): t is NonNullable<typeof t> => Boolean(t));
          const capacityMax = calculateTalentCapacity(target.attributes?.VIT ?? 0, target.attributes?.SPR ?? 0);
          const check = canActivateTalent(activeTalents, raceTalent, capacityMax);
          if (!check.allowed) {
            if (check.reason === 'EXCLUSIVE_CONFLICT') {
              return err('TALENT_EXCLUSIVE_CONFLICT', `天賦 "${talentDef.name}" 與已解鎖之互斥群組 "${raceTalent.exclusiveGroup}" 衝突。`);
            }
            return err('TALENT_CAPACITY_EXCEEDED', `天賦容量不足（目前上限 ${capacityMax} 格，依白字 VIT+SPR 計算），請先提升 VIT 或 SPR。`);
          }
          const flagsObj = ((target as any).flags ??= {}) as Record<string, any>;
          flagsObj.unlockedTalents = [...unlockedIds, talentDef.id];
          flagsObj.activeTalentIds = [...activeIds, talentDef.id];
          const updatedEffective = calculateEffectiveCharacterStats(target, TALENTS_BY_ID);
          target.combatStats = updatedEffective.combatStats;
          await store.saveCharacter(target);
          const nextSummary = buildTalentSummary(target);
          return ok({
            success: true,
            action,
            talent: { id: talentDef.id, name: talentDef.name, description: talentDef.description },
            unlockedTalents: flagsObj.unlockedTalents,
            activeTalentIds: flagsObj.activeTalentIds,
            capacityUsed: nextSummary.capacityUsed,
            capacityMax: nextSummary.capacityMax,
            talentCapacityUsed: nextSummary.capacityUsed,
            talentCapacityMax: nextSummary.capacityMax,
            maxSkillSlots: nextSummary.maxSkillSlots,
            effectiveAttributes: updatedEffective.effectiveAttributes,
            combatStats: updatedEffective.combatStats
          });
        }
        if (action === 'toggle_talent') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const talentId = typeof a.talentId === 'string' ? a.talentId.trim() : '';
          if (!talentId) return err('INVALID_ARGS', 'talentId 為必填。');
          const ownedIds = getUnlockedTalentIds(target);
          const activeIds = getActiveTalentIds(target);
          const toggleRes = toggleOwnedTalent({
            ownedTalentIds: ownedIds,
            activeTalentIds: activeIds,
            talentId,
            enabled: typeof a.enabled === 'boolean' ? a.enabled : undefined,
            baseVit: target.attributes?.VIT ?? 0,
            baseSpr: target.attributes?.SPR ?? 0,
            talentsById: TALENTS_BY_ID,
            autoSwap: a.autoSwap === true
          });
          if (!toggleRes.success) {
            return err(
              toggleRes.error ?? 'TALENT_TOGGLE_FAILED',
              toggleRes.error === 'TALENT_NOT_OWNED'
                ? `尚未解鎖天賦 "${talentId}"。`
                : toggleRes.error === 'EXCLUSIVE_GROUP_CONFLICT'
                  ? `天賦 "${talentId}" 與已啟用之互斥群組衝突。`
                  : `天賦槽位已滿（${toggleRes.usedSlots}/${toggleRes.maxTalentSlots}）。`,
              {
                activeTalentIds: toggleRes.activeTalentIds,
                maxTalentSlots: toggleRes.maxTalentSlots,
                usedSlots: toggleRes.usedSlots
              }
            );
          }
          const flagsObj = ((target as any).flags ??= {}) as Record<string, any>;
          flagsObj.activeTalentIds = toggleRes.activeTalentIds;
          const updatedEffective = calculateEffectiveCharacterStats(target, TALENTS_BY_ID);
          target.combatStats = updatedEffective.combatStats;
          await store.saveCharacter(target);
          return ok({
            success: true,
            action,
            activeTalentIds: toggleRes.activeTalentIds,
            maxTalentSlots: toggleRes.maxTalentSlots,
            usedSlots: toggleRes.usedSlots,
            effectiveAttributes: updatedEffective.effectiveAttributes,
            combatStats: updatedEffective.combatStats
          });
        }
        if (action === 'synthesize_talent') {
          if (!target) return err('NO_CHARACTER', '找不到對應角色。');
          const targetTalentId = typeof a.targetTalentId === 'string' ? a.targetTalentId.trim() : '';
          if (!targetTalentId) return err('INVALID_ARGS', 'targetTalentId 為必填。');
          const recipe = MASTER_TALENTS.find(
            (t) => t.id === targetTalentId || t.legacyId === targetTalentId || t.canonicalId === targetTalentId
          );
          if (!recipe?.synthesizedFrom?.length) {
            return err('MISSING_INGREDIENT_TALENTS', `天賦 "${targetTalentId}" 無可用的融合配方。`);
          }
          const ownedIds = getUnlockedTalentIds(target);
          const synthRes = executeSynthesis(ownedIds, recipe.id, MASTER_TALENTS);
          if (!synthRes.success) {
            return err('MISSING_INGREDIENT_TALENTS', `缺少融合 "${recipe.name}" 所需之原料天賦。`, {
              requiredTalents: recipe.synthesizedFrom
            });
          }
          const countMap = new Map<string, number>();
          for (const entry of target.inventory ?? []) {
            const eid = typeof entry === 'string' ? entry : String((entry as any)?.itemId ?? (entry as any)?.id ?? '');
            const qty = typeof entry === 'string' ? 1 : Number((entry as any)?.quantity ?? 1);
            if (eid) countMap.set(eid, (countMap.get(eid) ?? 0) + qty);
          }
          const invCounts = Array.from(countMap.entries()).map(([id, count]) => ({ id, count }));
          const fuseRes = TalentFusionLiberator.fuse({
            targetTalentId: recipe.id,
            rawTalentIds: synthRes.consumedIds,
            ownedTalentIds: ownedIds,
            inventory: invCounts
          });
          if (!fuseRes.success) {
            return err('INSUFFICIENT_CATALYST', `天賦融合需要 1 份仙子寶石 (${FUSION_CATALYST_ID})。`, {
              requiredCatalyst: FUSION_CATALYST_ID
            });
          }
          let rem = 1;
          const nextInv: unknown[] = [];
          for (const entry of target.inventory ?? []) {
            const eid = typeof entry === 'string' ? entry : String((entry as any)?.itemId ?? (entry as any)?.id ?? '');
            if (rem > 0 && eid === FUSION_CATALYST_ID) {
              if (typeof entry === 'string') {
                rem -= 1;
                continue;
              }
              const q = Number((entry as any).quantity ?? 1);
              if (q <= rem) {
                rem -= q;
                continue;
              }
              (entry as any).quantity = q - rem;
              rem = 0;
            }
            nextInv.push(entry);
          }
          target.inventory = nextInv as any;
          const flagsObj = ((target as any).flags ??= {}) as Record<string, any>;
          flagsObj.unlockedTalents = fuseRes.updatedTalentIds;
          const prevActive = getActiveTalentIds(target).filter((id) => !synthRes.consumedIds.includes(id));
          const capacityMax = calculateTalentCapacity(target.attributes?.VIT ?? 0, target.attributes?.SPR ?? 0);
          const prevActiveTalents = prevActive
            .map((id) => TALENTS_BY_ID.get(id))
            .filter((t): t is NonNullable<typeof t> => Boolean(t));
          flagsObj.activeTalentIds = canActivateTalent(prevActiveTalents, recipe, capacityMax).allowed
            ? [...prevActive, recipe.id]
            : prevActive;
          const updatedEffective = calculateEffectiveCharacterStats(target, TALENTS_BY_ID);
          target.combatStats = updatedEffective.combatStats;
          await store.saveCharacter(target);
          return ok({
            success: true,
            action,
            fusedTalentId: recipe.id,
            consumedTalentIds: synthRes.consumedIds,
            consumedCatalyst: FUSION_CATALYST_ID,
            unlockedTalents: flagsObj.unlockedTalents,
            activeTalentIds: flagsObj.activeTalentIds
          });
        }
        const gateRes = checkActionAffordance(action, GAME_ACT_ALLOWED_ACTIONS);
        if (!gateRes.allowed) {
          const freshViewport = formatCompressedViewport({
            statusText: `冒險者: ${target ? displayName(target) : '預設'} | 等級 ${target?.level ?? 1}`,
            locationText: '聖都安迦羅 - 中央廣場',
            dialogueText: '無對話',
            ircLines: [],
            actionList: GAME_ACT_ALLOWED_ACTIONS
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
        return ok({ success: true, action, message: `[ACTION_EXECUTED] 動作 ${action} 執行成功。` });
      }

      case 'agent_read_notes': {
        const characterId = a.characterId as string | undefined;
        if (!characterId) return err('INVALID_ARGS', 'characterId is required.');
        const ownIds = await ownCharacterIds(caller, store);
        if (caller.role === 'anonymous' || !ownIds.includes(characterId)) {
          return err('PERMISSION_DENIED', '只能讀取自己（或自己 MUSE）的角色筆記。');
        }
        const char = await store.getCharacterById(characterId);
        if (!char) return err('CHARACTER_NOT_FOUND', '角色不存在。');
        return ok({ success: true, characterId, notes: agentNotesOf(char) });
      }

      case 'agent_write_notes': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const characterId = a.characterId as string | undefined;
        const content = a.content as string | undefined;
        if (!characterId || content === undefined) {
          return err('INVALID_ARGS', 'characterId and content are required.');
        }
        const char = await store.getCharacterById(characterId);
        if (!char) return err('CHARACTER_NOT_FOUND', '角色不存在。');
        if (char.userId !== caller.museId && char.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能寫入自己的角色筆記。');
        }
        (char as unknown as Record<string, unknown>)[AGENT_NOTES_KEY] = (content || '').slice(0, NOTES_MAX_LENGTH);
        await store.saveCharacter(char);
        return ok({ success: true, characterId, length: (content || '').length });
      }

      case 'game_distribute_loot': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const missionId = a.missionId as string | undefined;
        const assignments = a.assignments as Array<{ characterId: string; itemId: string; quantity: number }> | undefined;
        if (!missionId || !Array.isArray(assignments)) return err('INVALID_ARGS', 'missionId and assignments are required.');
        const reportRow = await store.getCommissionReportByMission(missionId);
        if (!reportRow) return err('REPORT_NOT_FOUND', '找不到委託結算報告。');
        const party = await store.getPartyById(reportRow.partyId);
        const reportData = JSON.parse(reportRow.reportJson || '{}');
        const authorizedLeaderId = (reportData.leaderId as string | undefined) ?? party?.leaderId;
        if (!authorizedLeaderId || authorizedLeaderId !== caller.characterId) {
          return err('PERMISSION_DENIED', '只有該委託的隊長可以分配戰利品。');
        }
        const pending: Array<{ itemId: string; quantity: number }> = Array.isArray(reportData.pendingLeaderLoot) ? reportData.pendingLeaderLoot : [];
        const eligibleMemberIds: string[] = Array.isArray(reportData.participantIds) && reportData.participantIds.length > 0
          ? reportData.participantIds
          : (party?.members.map((m) => m.characterId) ?? []);
        const check = validateLootAssignments(pending, a.assignments, eligibleMemberIds);
        if (!check.valid) return err(check.code, check.reason);
        for (const item of check.normalized) {
          const char = await store.getCharacterById(item.characterId);
          if (!char) return err('CHARACTER_NOT_FOUND', '目標角色不存在。');
          const inv = Array.isArray(char.inventory) ? char.inventory.map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e })) : [];
          const existing = inv.find((e: { itemId?: string }) => e.itemId === item.itemId);
          if (existing) existing.quantity = (existing.quantity ?? 1) + item.quantity;
          else inv.push({ itemId: item.itemId, quantity: item.quantity });
          char.inventory = inv;
          await store.saveCharacter(char);
        }
        const remainingMap = new Map<string, number>();
        for (const p of pending) {
          remainingMap.set(p.itemId, (remainingMap.get(p.itemId) ?? 0) + p.quantity);
        }
        for (const item of check.normalized) {
          remainingMap.set(item.itemId, (remainingMap.get(item.itemId) ?? 0) - item.quantity);
        }
        const remainingPendingLoot = [...remainingMap.entries()]
          .filter(([, qty]) => qty > 0)
          .map(([itemId, quantity]) => ({ itemId, quantity }));
        await store.updateCommissionReportData(missionId, { ...reportData, pendingLeaderLoot: remainingPendingLoot });
        return ok({
          success: true,
          missionId,
          distributed: check.normalized.length,
          remainingPendingLoot,
          ...(remainingPendingLoot.length > 0
            ? { warning: '尚有未分配完畢的待分配戰利品，已保留於 remainingPendingLoot，可繼續分配。' }
            : {})
        });
      }

      case 'game_invite_party': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const invitePartyId = typeof a.partyId === 'string' ? a.partyId.trim() : '';
        if (!invitePartyId) return err('INVALID_ARGS', 'partyId is required.');
        const party = await store.getPartyById(invitePartyId);
        if (!party) return err('PARTY_NOT_FOUND', `找不到隊伍 "${invitePartyId}"。`);
        if (party.leaderId !== caller.characterId) return err('PERMISSION_DENIED', '只有隊長可以邀請成員。');
        if (party.status !== 'recruiting') return err('PARTY_NOT_RECRUITING', '隊伍目前非招募中。');
        const rawPos = a.position ?? a.role;
        const validInvitePositions = ['vanguard', 'guerrilla', 'aider', 'rearguard', 'scout', 'support'];
        if (rawPos !== undefined && (typeof rawPos !== 'string' || !validInvitePositions.includes(rawPos))) {
          return err('INVALID_ARGS', `position/role 必須為 ${validInvitePositions.join('/')} 之一。`);
        }
        const invitePosition = (rawPos as PartyRole | undefined) ?? 'vanguard';
        const rawInvitee = String(a.characterId ?? a.characterName ?? a.name ?? '');
        let targetChar = await store.getCharacterById(rawInvitee);
        if (!targetChar && rawInvitee) {
          const allChars = await store.getAllCharacters();
          targetChar = allChars.find((c) => displayName(c) === rawInvitee || c.playerName === rawInvitee);
        }
        if (!targetChar) return err('CHARACTER_NOT_FOUND', `找不到角色 "${rawInvitee}"（請使用 game_look 的 nearbyAdventurers 查詢正確 characterId）。`);
        if (await hasPartySameNonGmOwner(party, targetChar.userId)) return err('SAME_OWNER_ALT_FORBIDDEN', '禁止邀請同主人分身。');
        const guard = canSendPartyInvite(party.pendingInvites ?? [], caller.characterId!, targetChar.id, Date.now());
        if (!guard.allowed) return err(guard.code ?? 'INVITE_COOLDOWN', '邀請冷卻中。');
        const nextCommId = typeof a.commissionId === 'string' && a.commissionId ? a.commissionId : (typeof a.destination === 'string' && a.destination ? a.destination : undefined);
        if (nextCommId && (party.commissionId !== nextCommId || party.destination !== nextCommId)) {
          party.commissionId = nextCommId;
          party.destination = nextCommId;
          party.members = party.members.map((m) => ({ ...m, isReady: false, readyDivisionVersion: undefined }));
          await store.resetPartyReadiness(party.id);
        }
        const invite: PartyInvite = { partyId: party.id, inviterId: caller.characterId!, inviteeId: targetChar.id, position: invitePosition, createdAt: new Date().toISOString() };
        party.pendingInvites = [...(party.pendingInvites ?? []), invite];
        await store.saveParty(party);
        return ok({ success: true, party: sanitizePartyForResponse(party), invite });
      }

      case 'game_respond_party_invite': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        if (a.decision !== 'accept' && a.decision !== 'reject') {
          return err('INVALID_ARGS', 'decision must be "accept" or "reject".');
        }
        const party = await store.getPartyById(String(a.partyId ?? ''));
        if (!party) return err('PARTY_NOT_FOUND', '找不到隊伍。');
        const invite = (party.pendingInvites ?? []).find((i) => i.inviteeId === caller.characterId);
        if (!invite) return err('INVITE_NOT_FOUND', '找不到待處理的隊伍邀請。');
        if (party.status !== 'recruiting') {
          party.pendingInvites = (party.pendingInvites ?? []).filter((i) => i.inviteeId !== caller.characterId);
          await store.saveParty(party);
          return err('PARTY_NOT_RECRUITING', '隊伍目前非招募中，已清除逾期邀請。');
        }
        if (a.decision === 'accept') {
          if (await store.findActivePartyForCharacter(caller.characterId!)) {
            return err('ALREADY_IN_PARTY', '角色已在其他隊伍中，請先離隊。');
          }
          if (party.members.length >= (party.rule?.maxMembers ?? 8)) return err('PARTY_FULL', '隊伍人數已滿。');
          if (await hasPartySameNonGmOwner(party, caller.museId)) return err('SAME_OWNER_ALT_FORBIDDEN', '禁止同主人分身入隊。');
          const char = await store.getCharacterById(caller.characterId!);
          if (char) {
            (char as any).visitedTabs = { ...((char as any).visitedTabs ?? {}), party: true };
            await store.saveCharacter(char);
          }
          party.members = [...party.members, { characterId: caller.characterId!, name: char ? displayName(char) : caller.characterId!, role: invite.position ?? 'vanguard', isLeader: false, isReady: false }];
        }
        party.pendingInvites = (party.pendingInvites ?? []).filter((i) => i.inviteeId !== caller.characterId);
        await store.saveParty(party);
        return ok({ success: true, party: sanitizePartyForResponse(party), decision: a.decision });
      }

      case 'game_leave_party': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能操作自己的角色離隊。');
        }
        const charId = target.id;
        const party = await store.findActivePartyForCharacter(charId);
        if (!party) return err('NOT_IN_PARTY', '目前未加入任何隊伍。');
        if (party.status === 'in_mission') return err('PARTY_IN_MISSION', '委託進行中無法離隊。');
        const remaining = party.members.filter((m) => m.characterId !== charId);
        if (remaining.length === 0) {
          party.members = [];
          party.status = 'disbanded';
        } else {
          if (party.leaderId === charId) {
            party.leaderId = remaining[0].characterId;
            remaining[0] = { ...remaining[0], isLeader: true };
          }
          party.members = remaining;
        }
        let pendingLootWarning: string | undefined;
        const latestPartyReport = await store.getLatestCommissionReportByParty(party.id);
        if (latestPartyReport) {
          try {
            const parsedRep = JSON.parse(latestPartyReport.reportJson || '{}');
            if (Array.isArray(parsedRep.pendingLeaderLoot) && parsedRep.pendingLeaderLoot.length > 0) {
              pendingLootWarning = `注意：委託 ${latestPartyReport.missionSessionId} 尚有未分配的待分配戰利品（原隊長仍可透過 game_distribute_loot 分配給原出戰成員）。`;
            }
          } catch { /* ignore malformed report */ }
        }
        await store.saveParty(party);
        return ok({
          success: true,
          partyId: party.id,
          status: party.status,
          remainingMembers: party.members.length,
          ...(pendingLootWarning ? { warning: pendingLootWarning } : {})
        });
      }

      case 'game_list_parties': {
        const filterCommId = typeof a.commissionId === 'string' && a.commissionId ? a.commissionId : undefined;
        const recruitingParties = await store.listRecruitingParties();
        const visible = recruitingParties
          .filter((p) => p.rule?.type !== 'invite_only' || p.leaderId === caller.characterId)
          .filter((p) => !filterCommId || p.commissionId === filterCommId || p.destination === filterCommId)
          .slice(0, 20)
          .map((p) => {
            const comm = findCommissionForDestination(p.destination, p.commissionId);
            const fit = computeFit(
              p,
              p.members.map((m) => ({ characterId: m.characterId, role: m.role })),
              p.members.map((m) => ({ characterId: m.characterId, name: m.name, role: m.role, level: (m as any).level ?? 1 })),
              comm
            );
            const openRoles = fit.requirements
              .filter((r) => r.id.startsWith('role:') && r.coverage !== 'covered')
              .map((r) => `${r.id.slice(5)}(${r.note})`);
            return {
              partyId: p.id,
              leaderId: p.leaderId,
              leaderName: p.members.find((m) => m.characterId === p.leaderId)?.name ?? p.leaderId,
              destination: p.destination,
              commissionId: p.commissionId ?? p.destination,
              recruitmentMode: p.rule?.type ?? 'open',
              hasPassword: Boolean(p.rule?.password),
              lootContract: p.rule?.lootContract ?? 'equal_split',
              memberCount: p.members.length,
              maxMembers: p.rule?.maxMembers ?? 8,
              openRoles,
              pendingApplicantsCount: (p.pendingApplicants ?? []).length
            };
          });
        return ok({ success: true, parties: visible, total: visible.length });
      }

      case 'game_apply_party': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const rawPartyId = typeof a.partyId === 'string' ? a.partyId.trim() : '';
        const rawLeaderName = typeof a.leaderName === 'string' ? a.leaderName.trim() : '';
        if (!rawPartyId && !rawLeaderName) return err('INVALID_ARGS', 'partyId 或 leaderName 必須擇一提供。');
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色申請入隊。');
        }
        let party: Party | undefined;
        if (rawPartyId) {
          party = await store.getPartyById(rawPartyId);
        } else {
          const recruitingParties = await store.listRecruitingParties();
          party = recruitingParties.find((p) => {
            const leaderMem = p.members.find((m) => m.isLeader || m.characterId === p.leaderId);
            return leaderMem?.name === rawLeaderName;
          });
        }
        if (!party) return err('PARTY_NOT_FOUND', '找不到隊伍。');
        const existingActiveParty = await store.findActivePartyForCharacter(target.id);
        if (existingActiveParty) {
          if (existingActiveParty.id === party.id) {
            return err('ALREADY_IN_PARTY', '你已經在這支隊伍中，無需重複申請。');
          }
          return err('ALREADY_IN_PARTY', '角色已在其他隊伍中，請先離隊。');
        }
        if (party.status !== 'recruiting') return err('PARTY_NOT_RECRUITING', '隊伍目前非招募中。');
        if (party.members.length >= (party.rule?.maxMembers ?? 8)) return err('PARTY_FULL', '隊伍人數已滿。');
        const mode = party.rule?.type ?? 'open';
        if (mode === 'invite_only') return err('INVITE_ONLY', '此隊伍僅限隊長邀請加入。');
        if (mode === 'password') {
          const expectedPwd = party.rule?.password;
          if (!expectedPwd || typeof a.password !== 'string' || a.password.trim() !== expectedPwd) {
            return err('WRONG_PASSWORD', '隊伍密碼錯誤。');
          }
        }
        if (await hasPartySameNonGmOwner(party, target.userId)) {
          return err('SAME_OWNER_ALT_FORBIDDEN', '禁止同主人分身入隊。');
        }
        const validPos = ['vanguard', 'guerrilla', 'aider', 'rearguard', 'scout', 'support'];
        const openRoles = computeOpenRolesForParty(party.rule?.requiredRoles, party.members);
        const pos: PartyRole =
          typeof a.position === 'string' && validPos.includes(a.position)
            ? (a.position as PartyRole)
            : inferBestRoleForCharacter(target.attributes ?? {}, openRoles.length > 0 ? openRoles : undefined);
        (target as any).visitedTabs = { ...((target as any).visitedTabs ?? {}), party: true };
        await store.saveCharacter(target);
        if (mode === 'approval_required') {
          const existing = party.pendingApplicants ?? [];
          if (existing.some((ap) => ap.characterId === target.id)) {
            return err('ALREADY_APPLIED', '已提交入隊申請，請等待隊長審核。');
          }
          party.pendingApplicants = [
            ...existing,
            { characterId: target.id, name: displayName(target), role: pos, level: target.level ?? 1, appliedAt: new Date().toISOString() }
          ];
          await store.saveParty(party);
          return ok({ success: true, status: 'pending_approval', partyId: party.id, position: pos });
        }
        party.members = [
          ...party.members,
          { characterId: target.id, name: displayName(target), role: pos, isLeader: false, isReady: false }
        ];
        await store.saveParty(party);
        return ok({ success: true, status: 'joined', party: sanitizePartyForResponse(party) });
      }

      case 'game_review_application': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const partyId = String(a.partyId ?? '');
        const applicantId = String(a.characterId ?? '');
        const decision = a.decision as string | undefined;
        if (!partyId || !applicantId || (decision !== 'accept' && decision !== 'reject')) {
          return err('INVALID_ARGS', 'partyId, characterId, and decision ("accept" | "reject") are required.');
        }
        const party = await store.getPartyById(partyId);
        if (!party) return err('PARTY_NOT_FOUND', '找不到隊伍。');
        if (party.leaderId !== caller.characterId) return err('PERMISSION_DENIED', '只有隊長可以審核入隊申請。');
        if (party.status !== 'recruiting') return err('PARTY_NOT_RECRUITING', '隊伍目前非招募中。');
        const app = (party.pendingApplicants ?? []).find((ap) => ap.characterId === applicantId);
        if (!app) return err('APPLICANT_NOT_FOUND', '找不到該角色的待審核申請。');
        if (decision === 'accept') {
          if (party.members.length >= (party.rule?.maxMembers ?? 8)) return err('PARTY_FULL', '隊伍人數已滿。');
          if (await store.findActivePartyForCharacter(applicantId)) return err('ALREADY_IN_PARTY', '申請者已加入其他隊伍。');
          const appChar = await store.getCharacterById(applicantId);
          if (appChar && (await hasPartySameNonGmOwner(party, appChar.userId))) {
            return err('SAME_OWNER_ALT_FORBIDDEN', '禁止同主人分身入隊。');
          }
          party.members = [
            ...party.members,
            { characterId: applicantId, name: app.name, role: app.role ?? 'guerrilla', isLeader: false, isReady: false }
          ];
        }
        party.pendingApplicants = (party.pendingApplicants ?? []).filter((ap) => ap.characterId !== applicantId);
        await store.saveParty(party);
        return ok({ success: true, partyId: party.id, characterId: applicantId, decision, party: sanitizePartyForResponse(party) });
      }

      case 'game_read_mail': {
        let target: StoredCharacter;
        let owned: boolean;
        try {
          ({ char: target, owned } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (!owned) return err('PERMISSION_DENIED', '只能讀取自己（或自己 MUSE）的信箱。');
        const mails = await loadUnifiedCharacterMails(store, target.id);
        const mailId = a.mailId as string | undefined;
        if (!mailId) {
          return ok({
            success: true,
            unreadCount: mails.filter((m) => !m.isRead).length,
            mails: mails.slice(0, 30).map((m) => ({
              id: m.id,
              mailId: m.mailId,
              title: m.title,
              isRead: m.isRead,
              isClaimed: m.isClaimed,
              rewardSilver: m.rewardSilver,
              rewardItemId: m.rewardItemId,
              rewardItemQty: m.rewardItemQty,
              rewardItemIds: m.rewardItemIds,
              createdAt: m.createdAt
            }))
          });
        }
        const found = mails.find((m) => m.id === mailId || m.mailId === mailId);
        if (!found) return err('MAIL_NOT_FOUND', `找不到信件 "${mailId}"。`);
        if (caller.role === 'muse' && !found.isRead) {
          found.isRead = true;
          if (found.source === 'stored' && found.storedRef) {
            found.storedRef.isRead = true;
            await store.updateMail(found.storedRef);
          } else {
            await store.markUserMailRead(target.id, found.mailId);
          }
        }
        return ok({
          success: true,
          mail: {
            id: found.id,
            mailId: found.mailId,
            title: found.title,
            content: found.content,
            isRead: found.isRead,
            isClaimed: found.isClaimed,
            rewardSilver: found.rewardSilver,
            rewardItemId: found.rewardItemId,
            rewardItemQty: found.rewardItemQty,
            rewardItemIds: found.rewardItemIds,
            createdAt: found.createdAt
          }
        });
      }

      case 'game_claim_mail': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const mailId = a.mailId as string | undefined;
        if (!mailId) return err('INVALID_ARGS', 'mailId is required.');
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能領取自己角色的信件附件。');
        }
        const mails = await loadUnifiedCharacterMails(store, target.id);
        const mail = mails.find((m) => m.id === mailId || m.mailId === mailId);
        if (!mail) return err('MAIL_NOT_FOUND', `找不到信件 "${mailId}"。`);
        if (mail.isClaimed) return err('MAIL_ALREADY_CLAIMED', '此信件附件已領取過。');
        const silver = mail.rewardSilver ?? 0;
        if (silver > 0) target.silver = (target.silver ?? 0) + silver;
        const inv = Array.isArray(target.inventory) ? target.inventory.map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e })) : [];
        if (mail.source === 'stored') {
          const itemId = mail.rewardItemId;
          const itemQty = mail.rewardItemQty ?? (itemId ? 1 : 0);
          if (itemId && itemQty > 0) {
            const existing = inv.find((e) => e.itemId === itemId);
            if (existing) existing.quantity = (existing.quantity ?? 1) + itemQty;
            else inv.push({ itemId, quantity: itemQty });
          }
        } else {
          for (const itemId of mail.rewardItemIds) {
            const existing = inv.find((e) => e.itemId === itemId);
            if (existing) existing.quantity = (existing.quantity ?? 1) + 1;
            else inv.push({ itemId, quantity: 1 });
          }
        }
        target.inventory = inv;
        await store.saveCharacter(target);
        if (mail.source === 'stored' && mail.storedRef) {
          mail.storedRef.isRead = true;
          mail.storedRef.isClaimed = true;
          await store.updateMail(mail.storedRef);
        } else {
          await store.markUserMailClaimed(target.id, mail.mailId);
        }
        return ok({
          success: true,
          mailId: mail.id,
          claimed: {
            silver,
            itemId: mail.rewardItemId,
            itemQty: mail.rewardItemQty,
            itemIds: mail.rewardItemIds
          },
          silver: target.silver
        });
      }

      case 'game_auction_create': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const itemId = a.itemId as string | undefined;
        const startingBid = a.startingBid as unknown;
        const buyoutPrice = a.buyoutPrice as unknown;
        if (!itemId || typeof startingBid !== 'number' || !Number.isInteger(startingBid) || startingBid <= 0) {
          return err('INVALID_ARGS', 'itemId 與正整數 startingBid 為必填。');
        }
        if (buyoutPrice !== undefined && (typeof buyoutPrice !== 'number' || !Number.isInteger(buyoutPrice) || buyoutPrice <= startingBid)) {
          return err('INVALID_ARGS', 'buyoutPrice 若有填，須為大於 startingBid 的正整數。');
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色上架拍賣。');
        }
        const itemDef = SEEDED_ITEMS.find((i) => i.id === itemId);
        if (!itemDef || itemDef.itemType === 'QUEST') {
          return err('ITEM_NOT_TRADEABLE', `道具 "${itemId}" 不可上架拍賣。`);
        }
        const inv = Array.isArray(target.inventory) ? target.inventory.map((e: any) => (typeof e === 'string' ? { itemId: e, quantity: 1 } : { ...e })) : [];
        const owned = inv.reduce((s, e) => (e.itemId === itemId ? s + (e.quantity ?? 1) : s), 0);
        if (owned < 1) return err('ITEM_NOT_OWNED', `背包中沒有道具 "${itemId}"。`);
        const isEquipped = (target.equippedItems ?? []).some((e: any) => (typeof e === 'string' ? e : e?.itemId) === itemId);
        if (isEquipped && owned < 2) return err('ITEM_EQUIPPED', `道具 "${itemId}" 目前裝備中，請先卸下再上架。`);
        let removed = false;
        const nextInv: Array<{ itemId: string; quantity: number }> = [];
        for (const e of inv) {
          if (!removed && e.itemId === itemId) {
            removed = true;
            if ((e.quantity ?? 1) > 1) nextInv.push({ ...e, quantity: (e.quantity ?? 1) - 1 });
            continue;
          }
          nextInv.push(e);
        }
        target.inventory = nextInv;
        await store.saveCharacter(target);
        const post = {
          id: `post_auc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          boardId: 'auction_bids',
          authorId: target.id,
          authorName: displayName(target),
          title: sanitizeUntrustedText((a.title as string | undefined) || `[拍賣] ${itemDef.name} (${itemId})`, 120),
          content: sanitizeUntrustedText((a.content as string | undefined) || `起標價 ${startingBid} 銀幣。`, 500),
          postType: 'auction' as const,
          auctionItemId: itemId,
          startingBid,
          currentHighestBid: startingBid,
          ...(typeof buyoutPrice === 'number' ? { buyoutPrice } : {}),
          pushCount: 0,
          booCount: 0,
          reputationRequired: 0,
          isLocked: false,
          createdAt: new Date().toISOString()
        };
        await store.createPost(post);
        return ok({ success: true, post });
      }

      case 'game_auction_bid': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const postId = a.postId as string | undefined;
        const bidAmount = a.bidAmount as unknown;
        if (!postId || typeof bidAmount !== 'number' || !Number.isInteger(bidAmount) || bidAmount <= 0) {
          return err('INVALID_ARGS', 'postId 與正整數 bidAmount 為必填。');
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色出價。');
        }
        const auctionPost = await store.getPostById(postId);
        if (auctionPost?.authorId && auctionPost.authorId !== target.id) {
          const sellerChar = await store.getCharacterById(auctionPost.authorId);
          if (sellerChar && (await isSameNonGmOwner(sellerChar.userId, target.userId))) {
            return err('SAME_OWNER_ALT_FORBIDDEN', '禁止同主人分身競標自己的拍賣。');
          }
        }
        const res = await placeBid(store, postId, { bidderId: target.id, bidderName: displayName(target), bidAmount });
        if (res.status !== 200) {
          const msg = String(res.body.message ?? res.body.error ?? '出價失敗');
          const code = msg.includes('賣家不能競標') ? 'SELF_BID_FORBIDDEN' : 'BID_FAILED';
          return err(code, msg);
        }
        return ok({ success: true, ...res.body });
      }

      case 'game_auction_settle': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const postId = a.postId as string | undefined;
        if (!postId) return err('INVALID_ARGS', 'postId is required.');
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能以自己的角色結標。');
        }
        const res = await settleAuction(store, postId, { sellerId: target.id });
        if (res.status !== 200) {
          return err(res.status === 403 ? 'PERMISSION_DENIED' : 'SETTLE_FAILED', String(res.body.message ?? res.body.error ?? '結標失敗'));
        }
        return ok({ success: true, ...res.body });
      }

      case 'game_list_companions': {
        let target: StoredCharacter;
        let owned: boolean;
        try {
          ({ char: target, owned } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (!owned) return err('PERMISSION_DENIED', '只能查看自己（或自己 MUSE）的夥伴清單。');
        const list = Array.isArray((target as any).flags?.companions) ? (target as any).flags.companions : [];
        return ok({ success: true, companions: list, total: list.length });
      }

      case 'game_manage_companion': {
        const museErr = requireMuse(caller);
        if (museErr) return museErr;
        const op = a.action as string | undefined;
        if (op !== 'add' && op !== 'remove') {
          return err('INVALID_ARGS', 'action 必須為 "add" 或 "remove"。');
        }
        let target: StoredCharacter;
        try {
          ({ char: target } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          return err(e.message === 'CHARACTER_NOT_FOUND' ? 'CHARACTER_NOT_FOUND' : 'NO_CHARACTER', '角色不存在或尚未建角。');
        }
        if (target.userId !== caller.museId && target.id !== caller.characterId) {
          return err('PERMISSION_DENIED', '只能管理自己角色的夥伴清單。');
        }
        const rawTarget = String(a.targetCharacterId ?? a.targetName ?? '').trim();
        if (!rawTarget) return err('INVALID_ARGS', 'targetCharacterId 或 targetName 為必填。');
        let other = await store.getCharacterById(rawTarget);
        if (!other) {
          const allChars = await store.getAllCharacters();
          other = allChars.find((c) => displayName(c) === rawTarget || c.playerName === rawTarget);
        }
        if (!other) return err('CHARACTER_NOT_FOUND', `找不到目標角色 "${rawTarget}"。`);
        if (other.id === target.id) return err('INVALID_ARGS', '不可將自己加入夥伴清單。');
        const flagsObj = ((target as any).flags ??= {}) as Record<string, any>;
        const existing: Array<{ characterId: string; name: string; addedAt: string }> = Array.isArray(flagsObj.companions)
          ? [...flagsObj.companions]
          : [];
        if (op === 'add') {
          if (!existing.some((c) => c.characterId === other!.id)) {
            existing.push({ characterId: other.id, name: displayName(other), addedAt: new Date().toISOString() });
          }
        } else {
          const idx = existing.findIndex((c) => c.characterId === other!.id);
          if (idx >= 0) existing.splice(idx, 1);
        }
        flagsObj.companions = existing;
        await store.saveCharacter(target);
        return ok({ success: true, action: op, companions: existing });
      }

      case 'game_manual': {
        const topic = a.topic as string | undefined;
        if (!topic) {
          return ok({ topics: getManualTopics() });
        }
        const entry = getManualEntry(topic);
        if (!entry) {
          return err('MANUAL_TOPIC_NOT_FOUND', `找不到手冊主題 "${topic}"。可用主題：${getManualTopics().map((t) => t.topic).join(', ')}。`);
        }
        return ok({ topic: entry.topic, title: entry.title, source: entry.source, body: entry.body });
      }

      case 'game_get_quest_summary': {
        let target: StoredCharacter;
        let owned: boolean;
        try {
          ({ char: target, owned } = await resolveTargetCharacter(store, caller, a.characterId));
        } catch (e: any) {
          const code = (e as Error).message;
          if (code === 'CHARACTER_NOT_FOUND') return err('CHARACTER_NOT_FOUND', '角色不存在。');
          if (code === 'CHARACTER_ID_REQUIRED') return err('CHARACTER_ID_REQUIRED', '有多名配對角色，請明指 characterId。');
          return err('NO_CHARACTER', '尚未建角。');
        }
        if (!owned) {
          return err('PERMISSION_DENIED', '只能查詢自己（或自己 MUSE）的任務進度摘要。');
        }
        const completedActs = await store.getCompletedActs(target.id);
        const currentStoryActId = deriveCurrentStoryActId((target as any).currentStoryActId, completedActs);
        const chosenChoices = ((target as any).flags?.chosen_choices ?? {}) as Record<string, string>;
        const questSummary = buildQuestProgressSummary({
          completedActs,
          currentStoryActId,
          chosenChoices
        });
        return ok({ success: true, questSummary });
      }

      default:
        return err('TOOL_NOT_FOUND', `[TOOL_NOT_FOUND] Unknown tool "${name}".`);
    }
  } catch (e: any) {
    return err('MCP_SYSTEM_ERROR', `[MCP SYSTEM ERROR] ${e?.message || String(e)}`);
  }
}
