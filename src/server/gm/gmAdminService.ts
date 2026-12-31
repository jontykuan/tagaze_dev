import type { D1Store } from '../db/d1Store';
import type { StoredCharacter, StoredMail } from '../db/fileDb';
import type { AttributeKey } from '../../domain/character/types';
import { findMasterItem } from '../../data/items';

export interface GmItemGrant {
  itemId: string;
  quantity: number;
  name?: string;
}

export interface GmItemRemove {
  itemId: string;
  quantity?: number;
}

export interface GmCharacterPatch {
  // Core progression & economy
  level?: number;
  exp?: number;
  expDelta?: number;
  silver?: number;
  silverDelta?: number;
  ancientGold?: number;
  ancientGoldDelta?: number;
  reputation?: number;
  reputationDelta?: number;
  escrowSilver?: number;

  // Vitals & recovery
  hp?: number;
  maxHp?: number;
  mp?: number;
  maxMp?: number;
  sp?: number;
  maxSp?: number;
  stamina?: number;
  maxStamina?: number;
  fullHeal?: boolean;

  // 7 base attributes (accepts uppercase STR..SPR or lowercase str..spr)
  stats?: Partial<Record<AttributeKey | Lowercase<AttributeKey>, number>>;
  attributes?: Partial<Record<AttributeKey | Lowercase<AttributeKey>, number>>;

  // Identity, location, flags & status
  playerName?: string;
  title?: string;
  currentRegion?: string;
  currentTownId?: number;
  currentStoryActId?: string;
  currentStoryNodeIndex?: number;
  rebirthCount?: number;
  rebirthQuestUnlocked?: boolean;
  snapshotVisible?: boolean;
  activeStatusEffects?: unknown[];
  fatigue?: number;
  restUntil?: number | null;

  // Story, quests & commissions
  addCompletedActs?: string[];
  removeCompletedActs?: string[];
  clearCompletedActs?: boolean;
  setStoryChoices?: Record<string, string>;
  removeChosenChoices?: string[];
  clearChosenChoices?: boolean;
  addCompletedMissionIds?: string[];
  removeCompletedMissionIds?: string[];

  // Inventory & equipment
  grantItems?: GmItemGrant[];
  removeItems?: GmItemRemove[];
  clearEquippedItems?: boolean;

  // Skills
  addSkills?: string[];
  removeSkills?: string[];

  // Unstick / party recovery
  forceLeaveParty?: boolean;

  // Escape hatch for unforeseen beta edge-case fields (immutable keys stripped)
  rawExtraPatch?: Record<string, unknown>;
}

export interface GmAidMailInput {
  title: string;
  content: string;
  rewardSilver?: number;
  rewardItemId?: string;
  rewardItemQty?: number;
}

const IMMUTABLE_KEYS = new Set(['id', 'userId', 'createdAt']);

function clampMin(val: number, min = 0): number {
  return Number.isFinite(val) ? Math.max(min, val) : min;
}

export async function listCharactersForGm(store: D1Store, query?: string) {
  const all = await store.getAllCharacters();
  const q = (query ?? '').trim().toLowerCase();
  const filtered = q
    ? all.filter(
        (c) =>
          c.id.toLowerCase().includes(q) ||
          (c.playerName ?? '').toLowerCase().includes(q) ||
          (c.userId ?? '').toLowerCase().includes(q)
      )
    : all;

  const items = await Promise.all(
    filtered.map(async (c) => {
      const completedActs = await store.getCompletedActs(c.id);
      const activeParty = await store.findActivePartyForCharacter(c.id);
      return {
        id: c.id,
        userId: c.userId,
        playerName: c.playerName,
        race: c.race,
        level: c.level,
        silver: c.silver,
        reputation: c.reputation,
        currentRegion: c.currentRegion ?? null,
        currentStoryActId: c.currentStoryActId ?? null,
        completedActsCount: completedActs.length,
        activePartyId: activeParty?.id ?? null,
        activePartyStatus: activeParty?.status ?? null
      };
    })
  );

  return { count: items.length, characters: items };
}

export async function inspectCharacterForGm(store: D1Store, characterId: string) {
  const char = await store.getCharacterById(characterId);
  if (!char) return null;
  const [completedActs, learnedSkills, activeParty, mails, pairing] = await Promise.all([
    store.getCompletedActs(char.id),
    store.getLearnedSkills(char.id),
    store.findActivePartyForCharacter(char.id),
    store.getMailsForCharacter(char.id),
    store.getMusePairingByMuseId(char.userId)
  ]);

  return {
    character: {
      ...char,
      completedActs,
      learnedSkills
    },
    completedActs,
    learnedSkills,
    activeParty: activeParty ?? null,
    mails,
    pairing: pairing
      ? { museId: pairing.id, ownerUserId: pairing.ownerUserId, characterId: pairing.characterId }
      : null
  };
}

export async function patchCharacterForGm(
  store: D1Store,
  characterId: string,
  patch: GmCharacterPatch
): Promise<{
  character: StoredCharacter;
  completedActs: string[];
  learnedSkills: string[];
  partyAction: string | null;
  appliedFields: string[];
} | null> {
  const existing = await store.getCharacterById(characterId);
  if (!existing) return null;

  const char: StoredCharacter & Record<string, any> = {
    ...existing,
    attributes: { ...existing.attributes },
    inventory: Array.isArray(existing.inventory) ? existing.inventory.map((it) => ({ ...it })) : []
  };
  const applied: string[] = [];

  // 1. Progression & economy
  if (typeof patch.level === 'number') {
    char.level = clampMin(Math.floor(patch.level), 1);
    applied.push('level');
  }
  if (typeof patch.exp === 'number') {
    char.exp = clampMin(Math.floor(patch.exp), 0);
    applied.push('exp');
  } else if (typeof patch.expDelta === 'number') {
    char.exp = clampMin((char.exp ?? 0) + Math.floor(patch.expDelta), 0);
    applied.push('expDelta');
  }
  if (typeof patch.silver === 'number') {
    char.silver = clampMin(Math.floor(patch.silver), 0);
    applied.push('silver');
  } else if (typeof patch.silverDelta === 'number') {
    char.silver = clampMin((char.silver ?? 0) + Math.floor(patch.silverDelta), 0);
    applied.push('silverDelta');
  }
  if (typeof patch.ancientGold === 'number') {
    char.ancientGold = clampMin(Math.floor(patch.ancientGold), 0);
    applied.push('ancientGold');
  } else if (typeof patch.ancientGoldDelta === 'number') {
    char.ancientGold = clampMin((char.ancientGold ?? 0) + Math.floor(patch.ancientGoldDelta), 0);
    applied.push('ancientGoldDelta');
  }
  if (typeof patch.reputation === 'number') {
    char.reputation = clampMin(Math.floor(patch.reputation), 0);
    applied.push('reputation');
  } else if (typeof patch.reputationDelta === 'number') {
    char.reputation = clampMin((char.reputation ?? 0) + Math.floor(patch.reputationDelta), 0);
    applied.push('reputationDelta');
  }
  if (typeof patch.escrowSilver === 'number') {
    char.escrowSilver = clampMin(Math.floor(patch.escrowSilver), 0);
    applied.push('escrowSilver');
  }

  // 2. Vitals & fullHeal
  for (const key of ['maxHp', 'hp', 'maxMp', 'mp', 'maxSp', 'sp', 'maxStamina', 'stamina'] as const) {
    if (typeof patch[key] === 'number') {
      char[key] = clampMin(Math.floor(patch[key]!), 0);
      applied.push(key);
    }
  }
  if (patch.fullHeal) {
    if (typeof char.maxHp === 'number') char.hp = char.maxHp;
    if (typeof char.maxMp === 'number') char.mp = char.maxMp;
    if (typeof char.maxSp === 'number') char.sp = char.maxSp;
    if (typeof char.maxStamina === 'number') char.stamina = char.maxStamina;
    char.activeStatusEffects = [];
    if ('fatigue' in char) char.fatigue = 0;
    if ('restUntil' in char) char.restUntil = null;
    applied.push('fullHeal');
  }

  // 3. Base attributes (accept both stats and attributes, upper or lower case)
  const attrPatch = patch.attributes ?? patch.stats;
  if (attrPatch && typeof attrPatch === 'object') {
    const validKeys: AttributeKey[] = ['STR', 'AGI', 'VIT', 'INT', 'DEX', 'LUK', 'SPR'];
    for (const [rawKey, rawVal] of Object.entries(attrPatch)) {
      const upper = rawKey.toUpperCase() as AttributeKey;
      if (validKeys.includes(upper) && typeof rawVal === 'number') {
        char.attributes[upper] = clampMin(Math.floor(rawVal), 1);
      }
    }
    applied.push('attributes');
  }

  // 4. Identity, location, flags & status
  if (typeof patch.playerName === 'string' && patch.playerName.trim()) {
    char.playerName = patch.playerName.trim();
    applied.push('playerName');
  }
  if (typeof patch.title === 'string') {
    char.title = patch.title;
    applied.push('title');
  }
  if (typeof patch.currentRegion === 'string') {
    char.currentRegion = patch.currentRegion;
    applied.push('currentRegion');
  }
  if (typeof patch.currentTownId === 'number') {
    char.currentTownId = Math.floor(patch.currentTownId);
    applied.push('currentTownId');
  }
  if (typeof patch.currentStoryActId === 'string') {
    char.currentStoryActId = patch.currentStoryActId;
    applied.push('currentStoryActId');
  }
  if (typeof patch.currentStoryNodeIndex === 'number') {
    char.currentStoryNodeIndex = clampMin(Math.floor(patch.currentStoryNodeIndex), 0);
    applied.push('currentStoryNodeIndex');
  }
  if (typeof patch.rebirthCount === 'number') {
    char.rebirthCount = clampMin(Math.floor(patch.rebirthCount), 0);
    applied.push('rebirthCount');
  }
  if (typeof patch.rebirthQuestUnlocked === 'boolean') {
    char.rebirthQuestUnlocked = patch.rebirthQuestUnlocked;
    applied.push('rebirthQuestUnlocked');
  }
  if (typeof patch.snapshotVisible === 'boolean') {
    char.snapshotVisible = patch.snapshotVisible;
    applied.push('snapshotVisible');
  }
  if (Array.isArray(patch.activeStatusEffects)) {
    char.activeStatusEffects = patch.activeStatusEffects;
    applied.push('activeStatusEffects');
  }
  if (typeof patch.fatigue === 'number') {
    char.fatigue = clampMin(patch.fatigue, 0);
    applied.push('fatigue');
  }
  if (patch.restUntil === null || typeof patch.restUntil === 'number') {
    char.restUntil = patch.restUntil;
    applied.push('restUntil');
  }

  // 5. Story choices & completed commissions
  if (patch.clearChosenChoices) {
    char.storyChoices = {};
    char.flags = { ...(char.flags ?? {}), chosen_choices: {} };
    applied.push('clearChosenChoices');
  }
  if (Array.isArray(patch.removeChosenChoices) && patch.removeChosenChoices.length > 0) {
    const nextStory = { ...(char.storyChoices && typeof char.storyChoices === 'object' ? char.storyChoices : {}) };
    const nextFlagsChoices = {
      ...((char.flags?.chosen_choices && typeof char.flags.chosen_choices === 'object') ? char.flags.chosen_choices : {})
    };
    for (const key of patch.removeChosenChoices) {
      delete nextStory[key];
      delete nextFlagsChoices[key];
    }
    char.storyChoices = nextStory;
    char.flags = { ...(char.flags ?? {}), chosen_choices: nextFlagsChoices };
    applied.push('removeChosenChoices');
  }
  if (patch.setStoryChoices && typeof patch.setStoryChoices === 'object') {
    const prev = (char.storyChoices && typeof char.storyChoices === 'object') ? char.storyChoices : {};
    const prevFlags = (char.flags?.chosen_choices && typeof char.flags.chosen_choices === 'object') ? char.flags.chosen_choices : {};
    char.storyChoices = { ...prev, ...patch.setStoryChoices };
    char.flags = { ...(char.flags ?? {}), chosen_choices: { ...prevFlags, ...patch.setStoryChoices } };
    applied.push('setStoryChoices');
  }
  if (Array.isArray(patch.addCompletedMissionIds) || Array.isArray(patch.removeCompletedMissionIds)) {
    const set = new Set<string>(Array.isArray(char.completedMissionIds) ? char.completedMissionIds : []);
    for (const id of patch.addCompletedMissionIds ?? []) set.add(id);
    for (const id of patch.removeCompletedMissionIds ?? []) set.delete(id);
    char.completedMissionIds = Array.from(set);
    applied.push('completedMissionIds');
  }

  // 6. Inventory & equipment
  if (Array.isArray(patch.grantItems) && patch.grantItems.length > 0) {
    const inv: Array<Record<string, any>> = Array.isArray(char.inventory) ? char.inventory : [];
    for (const grant of patch.grantItems) {
      if (!grant.itemId || !Number.isFinite(grant.quantity) || grant.quantity <= 0) continue;
      const qty = Math.floor(grant.quantity);
      const master = findMasterItem(grant.itemId);
      const canonicalId = master?.canonicalId ?? grant.itemId;
      const name = grant.name ?? master?.name ?? grant.itemId;
      const existingSlot = inv.find((it) => it.itemId === canonicalId || it.id === canonicalId);
      if (existingSlot) {
        existingSlot.quantity = (existingSlot.quantity ?? 1) + qty;
      } else {
        inv.push({
          id: canonicalId,
          itemId: canonicalId,
          name,
          quantity: qty,
          ...(master?.type ? { type: master.type } : {})
        });
      }
    }
    char.inventory = inv;
    applied.push('grantItems');
  }
  if (Array.isArray(patch.removeItems) && patch.removeItems.length > 0) {
    let inv: Array<Record<string, any>> = Array.isArray(char.inventory) ? char.inventory : [];
    for (const rem of patch.removeItems) {
      if (!rem.itemId) continue;
      inv = inv.flatMap((it) => {
        if (it.itemId !== rem.itemId && it.id !== rem.itemId) return [it];
        if (typeof rem.quantity !== 'number') return [];
        const nextQty = (it.quantity ?? 1) - Math.floor(rem.quantity);
        return nextQty > 0 ? [{ ...it, quantity: nextQty }] : [];
      });
    }
    char.inventory = inv;
    applied.push('removeItems');
  }
  if (patch.clearEquippedItems) {
    char.equippedItems = [];
    applied.push('clearEquippedItems');
  }

  // 7. Escape hatch rawExtraPatch (shallow merge, immutable keys protected)
  if (patch.rawExtraPatch && typeof patch.rawExtraPatch === 'object') {
    for (const [k, v] of Object.entries(patch.rawExtraPatch)) {
      if (IMMUTABLE_KEYS.has(k)) continue;
      char[k] = v;
    }
    applied.push('rawExtraPatch');
  }

  // 8. Completed acts (D1 table + character mirror)
  let completedActs = await store.getCompletedActs(char.id);
  if (patch.clearCompletedActs) {
    await store.clearAllCompletedActs(char.id);
    completedActs = [];
    applied.push('clearCompletedActs');
  }
  if (Array.isArray(patch.addCompletedActs) && patch.addCompletedActs.length > 0) {
    for (const actId of patch.addCompletedActs) {
      if (actId) completedActs = await store.markActCompleted(char.id, actId);
    }
    applied.push('addCompletedActs');
  }
  if (Array.isArray(patch.removeCompletedActs) && patch.removeCompletedActs.length > 0) {
    for (const actId of patch.removeCompletedActs) {
      if (actId) completedActs = await store.removeCompletedAct(char.id, actId);
    }
    applied.push('removeCompletedActs');
  }
  char.completedActs = completedActs;

  // 9. Learned skills (D1 table + character mirror)
  let learnedSkills = await store.getLearnedSkills(char.id);
  if (Array.isArray(patch.addSkills) && patch.addSkills.length > 0) {
    for (const skillId of patch.addSkills) {
      if (skillId) await store.addLearnedSkill(char.id, skillId);
    }
    learnedSkills = await store.getLearnedSkills(char.id);
    applied.push('addSkills');
  }
  if (Array.isArray(patch.removeSkills) && patch.removeSkills.length > 0) {
    for (const skillId of patch.removeSkills) {
      if (skillId) learnedSkills = await store.removeLearnedSkill(char.id, skillId);
    }
    applied.push('removeSkills');
  }
  char.learnedSkills = learnedSkills;

  await store.saveCharacter(char);

  // 10. Force leave stuck party
  let partyAction: string | null = null;
  if (patch.forceLeaveParty) {
    const activeParty = await store.findActivePartyForCharacter(char.id);
    if (activeParty) {
      const remaining = activeParty.members.filter((m) => m.characterId !== char.id);
      if (remaining.length === 0) {
        activeParty.members = [];
        activeParty.status = 'disbanded';
        partyAction = `disbanded:${activeParty.id}`;
      } else {
        activeParty.members = remaining;
        if (activeParty.leaderId === char.id) {
          activeParty.leaderId = remaining[0].characterId;
        }
        partyAction = `removed_from:${activeParty.id}`;
      }
      await store.saveParty(activeParty);
      applied.push('forceLeaveParty');
    } else {
      partyAction = 'not_in_active_party';
    }
  }

  return {
    character: char,
    completedActs,
    learnedSkills,
    partyAction,
    appliedFields: applied
  };
}

export async function sendGmAidMail(
  store: D1Store,
  characterId: string,
  input: GmAidMailInput
): Promise<StoredMail | null> {
  const char = await store.getCharacterById(characterId);
  if (!char) return null;
  const mail: StoredMail = {
    id: `gm_mail_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    characterId: char.id,
    title: input.title.trim() || '[GM 援助通知]',
    content: input.content.trim() || '系統管理者已發放封測援助物資。',
    rewardSilver: clampMin(Math.floor(input.rewardSilver ?? 0), 0),
    rewardItemId: input.rewardItemId?.trim() || undefined,
    rewardItemQty: input.rewardItemId ? clampMin(Math.floor(input.rewardItemQty ?? 1), 1) : undefined,
    isRead: false,
    isClaimed: false,
    createdAt: new Date().toISOString()
  };
  await store.sendMail(mail);
  return mail;
}

export async function deleteCharacterForGm(
  store: D1Store,
  characterId: string
): Promise<{
  deletedCharacterId: string;
  playerName: string;
  unboundMuseId: string | null;
  partyAction: string | null;
} | null> {
  const existing = await store.getCharacterById(characterId);
  if (!existing) return null;

  let partyAction: string | null = null;
  const activeParty = await store.findActivePartyForCharacter(characterId);
  if (activeParty) {
    const remaining = activeParty.members.filter((m) => m.characterId !== characterId);
    if (remaining.length === 0) {
      activeParty.members = [];
      activeParty.status = 'disbanded';
      partyAction = `disbanded:${activeParty.id}`;
    } else {
      activeParty.members = remaining;
      if (activeParty.leaderId === characterId) {
        activeParty.leaderId = remaining[0].characterId;
      }
      partyAction = `removed_from:${activeParty.id}`;
    }
    await store.saveParty(activeParty);
  }

  const pairing = await store.getMusePairingByMuseId(existing.userId);
  await store.clearMusePairingCharacter(characterId);
  await store.deleteCharacter(characterId);

  return {
    deletedCharacterId: characterId,
    playerName: existing.playerName ?? existing.name ?? characterId,
    unboundMuseId: pairing?.id ?? null,
    partyAction
  };
}
