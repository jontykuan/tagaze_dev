import { Character, createUninitializedCharacter, RaceType, BackgroundType } from '../../domain/character/character';
import { getApiBaseUrl } from '../utils/apiBase';
import {
  MasterQuestAct, MasterItem, MasterSkill, MasterNpcEntry, MasterFacility,
  MasterFriend, MasterMail,
  SEEDED_QUEST_ACTS, SEEDED_ITEMS, SEEDED_SKILLS, SEEDED_FACILITIES, SEEDED_NPCS,
  SEEDED_FRIENDS, SEEDED_MAILS,
  Commission, RecruitingParty, CommissionSessionState, TokenPoolSummary
} from '../../server/db/gameData';
import { gameDataRepo, UserMailRecord } from '../../server/db/repository';
import { BodySlotKey } from '../../domain/equipment/equipmentSlotEngine';
import { BlackboardContext, evaluateEventLock } from '../../domain/event/eventLock';
import { NpcDialogueResponse } from '../../domain/story/storyDialogueEngine';
import type { PartyPosition } from '../../domain/mission/types';
import { VotingEvent } from '../../domain/event/voting';
import { HILULU_TONIC_COST_SILVER, IS_ALPHA_TEST, HILULU_TONIC_MESSAGES } from '../../domain/config/gameConfig';
import { TOWN_ID } from '../../domain/world/constants';
import { AnkalaCityTown } from '../../domain/world/towns';
import { NpcAffordanceEngine, NpcActionDescriptor } from '../../domain/world/npcAffordanceEngine';
import { SupportedLocale, getTranslation } from '../../data';

import { CharacterSlice, EquippedSkill } from './slices/characterSlice';
import { StorySlice } from './slices/storySlice';
import { InventorySlice, InventoryItem } from './slices/inventorySlice';
import { PartySlice, PartyState, PartyRole, InvitedFriendSlot } from './slices/partySlice';
import { ActionSlice } from './slices/actionSlice';
import { ChatSlice, IrcChannel, IrcMessage, TopTab } from './slices/chatSlice';

export const DEFAULT_TOWN_ID = TOWN_ID.ANKALA_CITY;
export const DEFAULT_REGION_NAME = AnkalaCityTown.name;
export const DEFAULT_STORY_ACT_ID = 'act_10000_00';

export function createEmptySlotData(slotIndex: number): CharacterSlotData {
  return {
    slotIndex,
    character: null,
    inventory: [],
    equippedItems: [],
    learnedSkills: [],
    equippedSkills: [],
    currentRegion: DEFAULT_REGION_NAME,
    currentTownId: DEFAULT_TOWN_ID,
    currentStoryActId: DEFAULT_STORY_ACT_ID,
    currentStoryNodeIndex: 0,
    completedActs: []
  };
}

export type MenuSubTab = 'status' | 'equip' | 'inventory' | 'item' | 'skill' | 'bound' | 'quest' | 'mail' | 'setup';
export type GlobalMode = 'story' | 'adventure' | 'forum';
export interface SpectatorCharacterSummary {
  id: string;
  name: string;
  race: string;
  level: number;
  exp: number;
  silver: number;
  reputation: number;
  currentRegion: string;
  currentFacilityId: string | null;
  currentStoryActId: string;
  completedActsCount: number;
}

export interface SpectatorPartySummary {
  partyId: string;
  destination: string;
  status: string;
  memberCount: number;
  maxMembers: number;
  role: string;
  isLeader: boolean;
}

export interface SpectatorMissionSummary {
  missionId: string;
  destination: string;
  currentTick: number;
  maxTicks: number;
  status: string;
  latestLogs: string[];
}

export interface SpectatorActivityItem {
  tool: string;
  summary: string;
  timestamp: string;
  isError: boolean;
}

import type { QuestProgressSummary } from '../../domain/story/questSummary';

export interface SpectatorTalentSummary {
  unlocked: Array<{ id: string; name: string }>;
  capacityUsed: number;
  capacityMax: number;
  maxSkillSlots: number;
}

export interface SpectatorCharacterSnapshot {
  attributes: Record<string, number>;
  equippedItems: any[];
  gearAttachments: Record<string, string>;
  pouchItems: string[];
  inventory: any[];
  learnedSkills: string[];
  equippedSkills: any[];
  talents: SpectatorTalentSummary;
}

export interface SpectatorLastMissionReport {
  missionId: string;
  destination: string;
  status: string;
  createdAt: string;
  settlementMetrics?: { summaryNote?: string; [key: string]: unknown };
  rewardsSummary?: unknown[];
  settlementLines: string[];
}

export interface SpectatorFeedSnapshot {
  character: SpectatorCharacterSummary | null;
  activeParty: SpectatorPartySummary | null;
  activeMission: SpectatorMissionSummary | null;
  museNotes: string;
  recentActivity: SpectatorActivityItem[];
  questSummary?: QuestProgressSummary | null;
  characterSnapshot?: SpectatorCharacterSnapshot | null;
  lastMissionReport?: SpectatorLastMissionReport | null;
}

export interface CharacterSlotData {
  slotIndex: number;
  character: Character | null;
  inventory?: InventoryItem[];
  equippedItems?: InventoryItem[];
  learnedSkills?: string[];
  equippedSkills?: EquippedSkill[];
  currentRegion?: string;
  currentTownId?: number;
  currentStoryActId?: string;
  currentStoryNodeIndex?: number;
  completedActs?: string[];
  title?: string;
}
export type { TopTab, IrcChannel, IrcMessage, PartyState, PartyRole, EquippedSkill, InventoryItem, Commission, RecruitingParty, CommissionSessionState, MasterFriend, MasterMail, UserMailRecord, InvitedFriendSlot, NpcActionDescriptor };

class TerminalStore {
  get regionModalOpen() { return this.isRegionModalOpen; }
  set regionModalOpen(v: boolean) { this.isRegionModalOpen = v; }
  get availableRegions(): string[] { return ['聖都安迦羅', '希歐司綠洲', '祈魯雅要塞']; }
  setCurrentRegion(region: string) { this.currentRegion = region; }
  setRegionModalOpen(open: boolean) { this.isRegionModalOpen = open; }
  get unlockedRegions() { return this.availableRegions || []; }
  selectRegion(id: any) { this.setCurrentRegion(id); }
  closeRegionModal() { this.setRegionModalOpen(false); }
  buyItem(item: any, quantityOrPrice?: any, priceOverride?: any) {
    const itemId = typeof item === 'string' ? item : item?.id;
    const qty = typeof quantityOrPrice === 'number' && typeof priceOverride === 'number' ? quantityOrPrice : 1;
    const price = typeof priceOverride === 'number' ? priceOverride : (typeof quantityOrPrice === 'number' ? quantityOrPrice : undefined);
    return this.buyShopItem(itemId, qty, price);
  }
  get questActs() { return (this as any).storyActs || (this as any).storySlice?.storyActs || []; }

  public listeners: Set<() => void> = new Set();
  public appScreen: 'title' | 'character_select' | 'game' = 'title';
  public currentUser: { id: string; email: string } | null = null;
  public authToken: string = '';
  get isReadOnlySpectator(): boolean {
    return Boolean(this.authToken);
  }
  public spectatorFeed: SpectatorFeedSnapshot | null = null;
  public spectatorFeedLoading: boolean = false;
  public currentRegion: string = DEFAULT_REGION_NAME;
  public currentTownId: number = DEFAULT_TOWN_ID;
  public characterSlots: Record<number, CharacterSlotData> = {
    0: createEmptySlotData(0),
    1: createEmptySlotData(1),
    2: createEmptySlotData(2)
  };
  public currentSlotIndex: number = 0;

  // View state
  public activeTopTab: TopTab = 'story';
  public activeMenuSubTab: MenuSubTab = 'status';
  public globalMode: GlobalMode = 'adventure';
  public visitedTabs: Record<string, boolean> = { adventure: true, story: true };
  public isRegionModalOpen: boolean = false;
  public completedMissionsCount: number = 0;
  public skillThresholdMode: 'simple' | 'advanced' = 'simple';
  public skillThresholds: Record<string, any> = {};
  public formulaSlots: Array<any[] | null> = [null, null, null];

  public setAppScreen(screen: 'title' | 'character_select' | 'game') {
    this.appScreen = screen;
    this.saveToStorage();
    this.notify();
  }

  public setGlobalMode(mode: GlobalMode) {
    this.globalMode = mode;
    this.visitedTabs[mode] = true;
    this.checkAndAdvanceEventLock();
    this.notify();
  }

  public selectCharacterSlot(slotIndex: number) {
    this.currentSlotIndex = slotIndex;
    const slotData = this.characterSlots[slotIndex];
    if (slotData && slotData.character && slotData.character.id) {
      this._charSlice.character = slotData.character;
      this._charSlice.learnedSkills = slotData.learnedSkills || (slotData.character as any).learnedSkills || [];
      this._charSlice.equippedSkills = slotData.equippedSkills || (slotData.character as any).equippedSkills || [];

      this._invSlice.inventory = slotData.inventory || (slotData.character as any).inventory || [];

      this._storySlice.currentStoryActId = slotData.currentStoryActId || (slotData.character as any).currentStoryActId || 'act_10000_00';
      this._storySlice.currentStoryNodeIndex = slotData.currentStoryNodeIndex ?? (slotData.character as any).currentStoryNodeIndex ?? 0;
      this._storySlice.completedActs = slotData.completedActs || (slotData.character as any).completedActs || [];

      this.currentRegion = slotData.currentRegion || (slotData.character as any).currentRegion || '聖都安迦羅';
      this.currentTownId = slotData.currentTownId || (slotData.character as any).currentTownId || 1001;
    } else {
      this.createCharacterInSlot(slotIndex);
      return;
    }
    this.appScreen = 'game';
    this.activeTopTab = 'story';
    this.globalMode = 'adventure';
    this.visitedTabs = { adventure: true, story: true };
    this.saveToStorage();
    this.notify();
  }

  // Alias for compatibility
  public selectCharacterInSlot(slotIndex: number) {
    this.selectCharacterSlot(slotIndex);
  }

  public async deleteCharacterInSlot(slotIndex: number): Promise<boolean> {
    const slot = this.characterSlots[slotIndex];
    const charId = slot?.character?.id;

    if (charId) {
      try {
        const baseUrl = getApiBaseUrl();
        await fetch(`${baseUrl}/api/characters/${charId}`, {
          method: 'DELETE'
        });
      } catch {}
    }

    this.characterSlots[slotIndex] = createEmptySlotData(slotIndex);
    if (this.currentSlotIndex === slotIndex) {
      this._charSlice.character = createUninitializedCharacter();
      this.currentStoryActId = DEFAULT_STORY_ACT_ID;
      this.currentStoryNodeIndex = 0;
    }
    this.saveToStorage();
    this.notify();
    return true;
  }

  public characterCreateError: string | null = null;

  public async createCharacterInSlot(
    slotIndex: number,
    race: RaceType = 'human',
    origin: BackgroundType = 'commoner',
    name: string = '未知的冒險者',
    gender: 'male' | 'female' | 'other' = 'male'
  ): Promise<Character> {
    this.characterCreateError = null;
    this.currentSlotIndex = slotIndex;
    const newChar: Character = createUninitializedCharacter();
    newChar.name = name;
    newChar.gender = gender;
    newChar.race = race;
    newChar.origin = origin;

    this._charSlice.character = newChar;
    this._charSlice.learnedSkills = [];
    this._charSlice.equippedSkills = [];
    this._invSlice.reset();
    this._storySlice.reset();
    this._partySlice.reset();
    this._actionSlice.reset();
    this.currentStoryActId = DEFAULT_STORY_ACT_ID;
    this.currentStoryNodeIndex = 0;

    this.characterSlots[slotIndex] = {
      ...createEmptySlotData(slotIndex),
      character: newChar,
      learnedSkills: [],
      equippedSkills: []
    };

    this.appScreen = 'game';
    this.activeTopTab = 'story';
    this.globalMode = 'adventure';
    this.saveToStorage();
    this.notify();

    try {
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/characters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: this.currentUser?.id || 'default_user',
          playerName: name,
          gender,
          race,
          origin
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.character?.id) {
          newChar.id = data.character.id;
          if (this.characterSlots[slotIndex]?.character) {
            this.characterSlots[slotIndex].character.id = data.character.id;
          }
          this.saveToStorage();
        }
        if (this.currentUser?.id) {
          await this.loadUserCharactersFromServer(this.currentUser.id);
        }
      } else {
        let errMsg = `創建角色失敗 (${res.status})`;
        try {
          const errData = await res.json();
          errMsg = errData?.message || errData?.error || errMsg;
        } catch {}
        this.characterCreateError = errMsg;
        this.characterSlots[slotIndex] = createEmptySlotData(slotIndex);
        this.appScreen = 'character_select';
        this.saveToStorage();
        this.notify();
      }
    } catch {}

    return newChar;
  }

  // Data references (Data Tier)
  public dbActs: MasterQuestAct[] = [...SEEDED_QUEST_ACTS];
  public dbItems: MasterItem[] = [...SEEDED_ITEMS];
  public dbSkills: MasterSkill[] = [...SEEDED_SKILLS];
  public dbNpcs: MasterNpcEntry[] = [...SEEDED_NPCS];
  public dbFacilities: MasterFacility[] = [...SEEDED_FACILITIES];
  public locale: SupportedLocale = 'zh';

  public setLocale(loc: SupportedLocale): void {
    this.locale = loc;
    this.notify();
  }

  public t(key: string): string {
    return getTranslation(key, this.locale);
  }

  // Domain Store Slices
  private _charSlice: CharacterSlice;
  private _storySlice: StorySlice;
  private _invSlice: InventorySlice;
  private _partySlice: PartySlice;
  private _actionSlice: ActionSlice;
  private _chatSlice: ChatSlice;

  constructor() {
    const notify = () => this.notify();
    const logSys = (msg: string, link?: TopTab) => this._chatSlice.logSystemEvent(msg, link);
    const sendNpc = (ch: IrcChannel, spk: string, txt: string) => this._chatSlice.sendNpcChatMessage(ch, spk, txt);
    const setChannel = (ch: IrcChannel) => this._chatSlice.setActiveIrcChannel(ch);

    this._chatSlice = new ChatSlice(notify);
    this._charSlice = new CharacterSlice(notify, logSys);
    this._storySlice = new StorySlice(notify, logSys);
    this._invSlice = new InventorySlice(notify, logSys);
    this._actionSlice = new ActionSlice(notify);
    this._partySlice = new PartySlice(notify, logSys, sendNpc, setChannel);

    this._chatSlice.initChatSync(() => this.character?.id || 'anon');

    this.loadFromStorage();
    this.loadInitialGameData();
    try {
      import('../webmcp/index.js').then(m => m.initWebMcpBridge(this)).catch(() => {});
    } catch {}
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public notify() {
    this.saveToStorage();
    this.syncCurrentCharacterToServer();
    for (const listener of this.listeners) {
      listener();
    }
  }

  public saveToStorage() {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      const isValidCharacter = Boolean(
        this.character &&
        this.character.id &&
        this.character.name &&
        this.character.name !== '未知' &&
        this.character.race
      );
      if (isValidCharacter) {
        this.characterSlots[this.currentSlotIndex] = {
          slotIndex: this.currentSlotIndex,
          character: this.character,
          inventory: this.inventory || [],
          equippedItems: this.equippedItems || [],
          learnedSkills: this.learnedSkills || [],
          equippedSkills: this.equippedSkills || [],
          currentRegion: this.currentRegion || '聖都安迦羅',
          currentTownId: this.currentTownId || 1001,
          currentStoryActId: this.currentStoryActId || 'act_10000_00',
          currentStoryNodeIndex: this.currentStoryNodeIndex || 0,
          completedActs: this.completedActs || []
        };
      }
      if (this.currentUser) {
        window.localStorage.setItem('tagaze_current_user', JSON.stringify(this.currentUser));
      } else {
        window.localStorage.removeItem('tagaze_current_user');
      }
      window.localStorage.setItem('tagaze_saved_character_slots', JSON.stringify(this.characterSlots));
      window.localStorage.setItem('tagaze_active_slot_index', String(this.currentSlotIndex));
      window.localStorage.setItem('tagaze_app_screen', this.appScreen);
    } catch (e) {
      console.warn('[STORAGE] Failed to save character slots:', e);
    }
  }

  public loadFromStorage(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    try {
      const rawUser = window.localStorage.getItem('tagaze_current_user');
      if (rawUser) {
        try {
          this.currentUser = JSON.parse(rawUser);
        } catch {}
      }

      const rawSlots = window.localStorage.getItem('tagaze_saved_character_slots');
      if (!rawSlots) return false;

      const parsedSlots = JSON.parse(rawSlots);
      if (parsedSlots && typeof parsedSlots === 'object') {
        this.characterSlots = parsedSlots;
      }

      const rawActiveSlot = window.localStorage.getItem('tagaze_active_slot_index');
      if (rawActiveSlot !== null) {
        const idx = parseInt(rawActiveSlot, 10);
        if (!isNaN(idx) && idx >= 0 && idx <= 2) {
          this.currentSlotIndex = idx;
        }
      }

      const activeSlotData = this.characterSlots[this.currentSlotIndex];
      if (activeSlotData && activeSlotData.character && activeSlotData.character.id) {
        this._charSlice.character = activeSlotData.character;
        this._charSlice.learnedSkills = activeSlotData.learnedSkills || (activeSlotData.character as any).learnedSkills || [];
        this._charSlice.equippedSkills = activeSlotData.equippedSkills || (activeSlotData.character as any).equippedSkills || [];
        this._invSlice.inventory = activeSlotData.inventory || (activeSlotData.character as any).inventory || [];
        this.currentStoryActId = activeSlotData.currentStoryActId || (activeSlotData.character as any).currentStoryActId || 'act_10000_00';
        this.currentStoryNodeIndex = activeSlotData.currentStoryNodeIndex ?? (activeSlotData.character as any).currentStoryNodeIndex ?? 0;
        this.completedActs = activeSlotData.completedActs || (activeSlotData.character as any).completedActs || [];
        this.currentRegion = activeSlotData.currentRegion || (activeSlotData.character as any).currentRegion || '聖都安迦羅';
        this.currentTownId = activeSlotData.currentTownId || (activeSlotData.character as any).currentTownId || 1001;

        const savedScreen = window.localStorage.getItem('tagaze_app_screen') as any;
        if (savedScreen === 'game' || savedScreen === 'character_select') {
          this.appScreen = savedScreen;
        }
      }

      return true;
    } catch (e) {
      console.warn('[STORAGE] Failed to load character slots:', e);
      return false;
    }
  }

  public refreshCharacterSlots() {
    if (this.character && this.character.id) {
      this.characterSlots[this.currentSlotIndex] = {
        slotIndex: this.currentSlotIndex,
        character: this.character,
        inventory: this.inventory || [],
        equippedItems: this.equippedItems || [],
        learnedSkills: this.learnedSkills || [],
        equippedSkills: this.equippedSkills || [],
        currentRegion: this.currentRegion || '聖都安迦羅',
        currentTownId: this.currentTownId || 1001,
        currentStoryActId: this.currentStoryActId || 'act_10000_00',
        currentStoryNodeIndex: this.currentStoryNodeIndex || 0,
        completedActs: this.completedActs || []
      };
    }
    this.saveToStorage();
    this.syncCurrentCharacterToServer();
    this.notify();
  }

  public async syncCurrentCharacterToServer(): Promise<boolean> {
    const char = this._charSlice?.character;
    if (!char || !char.id || !char.name || char.name === '未知' || char.name === '未知的冒險者') {
      return false;
    }
    const isMuseChar = Boolean((char as any)?.userId?.startsWith?.('agent_user_'));
    if (isMuseChar || (this.isReadOnlySpectator && (Boolean(this.spectatorFeed?.character) || !this.currentUser))) {
      return false;
    }

    const fullSnapshot = {
      ...char,
      userId: this.currentUser?.id || (char as any).userId || 'default_user',
      inventory: this.inventory || [],
      equippedItems: this.equippedItems || [],
      learnedSkills: this.learnedSkills || [],
      equippedSkills: this.equippedSkills || [],
      currentRegion: this.currentRegion || '聖都安迦羅',
      currentTownId: this.currentTownId || 1001,
      currentStoryActId: this.currentStoryActId || 'act_10000_00',
      currentStoryNodeIndex: this.currentStoryNodeIndex || 0,
      completedActs: this.completedActs || [],
      title: (char as any).title || '',
      skills: (char as any).skills || {
        'SK10102': 1,
        'SK30102': 1
      },
      skillThresholdMode: this.skillThresholdMode,
      skillThresholds: this.skillThresholds,
      formulaSlots: this.formulaSlots
    };

    try {
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/auth/save-character`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ character: fullSnapshot })
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async fetchSpectatorFeed(characterId?: string): Promise<SpectatorFeedSnapshot | null> {
    if (!this.authToken) return null;
    this.spectatorFeedLoading = true;
    this.notify();
    try {
      const baseUrl = getApiBaseUrl();
      const query = characterId ? `?characterId=${encodeURIComponent(characterId)}` : '';
      const res = await fetch(`${baseUrl}/api/spectate/feed${query}`, {
        headers: { Authorization: `Bearer ${this.authToken}` }
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data?.success) return null;
      const snapshot: SpectatorFeedSnapshot = {
        character: data.character ?? null,
        activeParty: data.activeParty ?? null,
        activeMission: data.activeMission ?? null,
        museNotes: typeof data.museNotes === 'string' ? data.museNotes : '',
        recentActivity: Array.isArray(data.recentActivity) ? data.recentActivity : [],
        questSummary: data.questSummary ?? null,
        characterSnapshot: data.characterSnapshot ?? null,
        lastMissionReport: data.lastMissionReport ?? null
      };
      this.spectatorFeed = snapshot;
      this.hydrateFromSpectatorSnapshot(snapshot);
      return snapshot;
    } catch {
      return null;
    } finally {
      this.spectatorFeedLoading = false;
      this.notify();
    }
  }

  private hydrateFromSpectatorSnapshot(snapshot: SpectatorFeedSnapshot): void {
    const ch = snapshot.character;
    if (ch) {
      if (ch.currentStoryActId) this.currentStoryActId = ch.currentStoryActId;
      if (ch.currentRegion) this.currentRegion = ch.currentRegion;
      const cur = this._charSlice.character;
      cur.id = ch.id;
      cur.name = ch.name;
      cur.level = ch.level;
      cur.exp = ch.exp;
      cur.silver = ch.silver;
      cur.reputation = ch.reputation;
    }
    const snap = snapshot.characterSnapshot;
    if (snap) {
      if (snap.attributes) {
        this._charSlice.character.attributes = {
          ...this._charSlice.character.attributes,
          ...(snap.attributes as any)
        };
      }
      if (Array.isArray(snap.inventory)) {
        const equippedIds = new Set(
          (Array.isArray(snap.equippedItems) ? snap.equippedItems : []).map((it: any) => it?.id ?? it?.itemId)
        );
        this._invSlice.inventory = snap.inventory.map((it: any) => ({
          ...it,
          isEquipped: Boolean(it?.isEquipped || equippedIds.has(it?.id ?? it?.itemId))
        })) as InventoryItem[];
      }
      if (Array.isArray(snap.learnedSkills)) this._charSlice.learnedSkills = snap.learnedSkills;
      if (Array.isArray(snap.equippedSkills)) this._charSlice.equippedSkills = snap.equippedSkills as EquippedSkill[];
    }
  }

  public async loadUserCharactersFromServer(userId: string): Promise<void> {
    try {
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/characters/user/${userId}`, {
        headers: this.authToken ? { Authorization: `Bearer ${this.authToken}` } : undefined
      });
      if (!res.ok) return;
      const data = await res.json();
      const chars = data.characters || [];

      if (chars.length === 0) {
        this._charSlice.character = createUninitializedCharacter();
        this.characterSlots = {
          0: createEmptySlotData(0),
          1: createEmptySlotData(1),
          2: createEmptySlotData(2)
        };
        this.currentSlotIndex = 0;
      } else {
        for (let i = 0; i < 3; i++) {
          const c = chars[i];
          if (c) {
            this.characterSlots[i] = {
              slotIndex: i,
              character: c,
              inventory: c.inventory || [],
              equippedItems: c.equippedItems || [],
              learnedSkills: c.learnedSkills || [],
              equippedSkills: c.equippedSkills || [],
              currentRegion: c.currentRegion || '聖都安迦羅',
              currentTownId: c.currentTownId || 1001,
              currentStoryActId: c.currentStoryActId || 'act_10000_00',
              currentStoryNodeIndex: c.currentStoryNodeIndex ?? 0,
              completedActs: c.completedActs || []
            };
          } else {
            this.characterSlots[i] = createEmptySlotData(i);
          }
        }
      }
      this.saveToStorage();
      this.notify();
    } catch {}
  }

  public setAuthSession(user: { id: string; email: string } | null, token: string = '') {
    this.currentUser = user;
    this.authToken = token || '';
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        if (user) {
          window.localStorage.setItem('tagaze_auth_user', JSON.stringify(user));
          window.localStorage.setItem('tagaze_current_user', JSON.stringify(user));
        } else {
          window.localStorage.removeItem('tagaze_auth_user');
          window.localStorage.removeItem('tagaze_current_user');
        }
        if (token) {
          window.localStorage.setItem('tagaze_auth_token', token);
        } else {
          window.localStorage.removeItem('tagaze_auth_token');
        }
      } catch {}
    }
    this.notify();
  }

  public async autoRehydrateSession(): Promise<boolean> {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    try {
      const rawUser = window.localStorage.getItem('tagaze_auth_user') || window.localStorage.getItem('tagaze_current_user');
      const token = window.localStorage.getItem('tagaze_auth_token') || '';
      if (!rawUser) return false;

      const user = JSON.parse(rawUser);
      if (!user || !user.id) return false;

      this.currentUser = user;
      this.authToken = token;

      await this.loadUserCharactersFromServer(user.id);
      this.appScreen = 'character_select';
      this.notify();
      return true;
    } catch {
      return false;
    }
  }

  public logout(): Promise<boolean> {
    const syncPromise = this.syncCurrentCharacterToServer();
    this.currentUser = null;
    this.authToken = '';
    this.resetAccountData();
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem('tagaze_auth_user');
        window.localStorage.removeItem('tagaze_auth_token');
        window.localStorage.removeItem('tagaze_current_user');
        window.localStorage.removeItem('tagaze_saved_character_slots');
        window.localStorage.removeItem('tagaze_active_slot_index');
        window.localStorage.removeItem('tagaze_app_screen');
      } catch {}
    }
    this.appScreen = 'title';
    this.notify();
    return syncPromise;
  }

  public async loadInitialGameData() {
    try {
      this.dbActs = gameDataRepo.getAllActs ? await gameDataRepo.getAllActs() : [...SEEDED_QUEST_ACTS];
      this.dbItems = gameDataRepo.getAllItems ? await gameDataRepo.getAllItems() : [...SEEDED_ITEMS];
      this.dbSkills = gameDataRepo.getAllSkills ? await gameDataRepo.getAllSkills() : [...SEEDED_SKILLS];
      this.dbNpcs = [...SEEDED_NPCS];
      this.dbFacilities = gameDataRepo.getAllFacilities ? await gameDataRepo.getAllFacilities() : [...SEEDED_FACILITIES];
      this.notify();
    } catch {
      // Fallback already seeded
    }
  }

  // --- Navigation Getters & Setters ---
  public setActiveTopTab(tab: TopTab) {
    this.activeTopTab = tab;
    this.visitedTabs[tab] = true;
    this._chatSlice.clearAlert(tab);
    this.checkAndAdvanceEventLock();
    this.notify();
  }

  public setActiveMenuSubTab(subTab: MenuSubTab) {
    this.activeMenuSubTab = subTab;
    this.visitedTabs[subTab] = true;
    this.checkAndAdvanceEventLock();
    this.notify();
  }



  // --- Character Slice Facade ---
  get character(): Character { return this._charSlice.character; }
  set character(c: Character) { this._charSlice.character = c; }
  get learnedSkills(): string[] { return this._charSlice.learnedSkills; }
  set learnedSkills(s: string[]) { this._charSlice.learnedSkills = s; }
  get equippedSkills(): EquippedSkill[] { return this._charSlice.equippedSkills; }
  set equippedSkills(e: any[]) { this._charSlice.equippedSkills = e; }
  get stagedStats(): Record<string, number> { return this._charSlice.stagedStats; }
  public setCharacter(c: Character) { this._charSlice.setCharacter(c); }
  public setCustomName(name: string) { this._charSlice.setCustomName(name); }
  public setGender(g: 'male' | 'female' | 'other') { this._charSlice.setGender(g); }
  public setNameAndGender(name: string, gender: 'male' | 'female' | 'other') {
    this._charSlice.setCustomName(name);
    this._charSlice.setGender(gender);
    this.refreshCharacterSlots();
  }
  public confirmRaceOrigin(r: RaceType, o: BackgroundType) {
    this._charSlice.confirmRaceOrigin(r, o);
    this.refreshCharacterSlots();
  }
  public setRaceAndOrigin(r: RaceType, o: BackgroundType) {
    this._charSlice.confirmRaceOrigin(r, o);
    this.refreshCharacterSlots();
  }
  public allocateAttributePoint(a: 'might' | 'finesse' | 'intellect' | 'resilience') { return this._charSlice.allocateAttributePoint(a); }
  public stageStatPoint(s: 'STR' | 'AGI' | 'INT' | 'VIT') { return this._charSlice.stageStatPoint(s); }
  public resetStagedStats() { this._charSlice.resetStagedStats(); }
  public confirmStatAllocation() { return this._charSlice.confirmStatAllocation(); }
  public learnSkill(id: string) { this._charSlice.learnSkill(id, this.dbSkills); }
  public toggleEquipSkill(id: string) {
    const res = this._charSlice.toggleEquipSkill(id);
    this.checkAndAdvanceEventLock();
    return res;
  }
  public equipSkill(id: string) {
    if (!this.learnedSkills.includes(id)) return false;
    if (!this.equippedSkills.some(e => e.skillId === id)) {
      return this.toggleEquipSkill(id);
    }
    return false;
  }

  public setSkillThresholdMode(mode: 'simple' | 'advanced') {
    if (this.skillThresholdMode !== mode) {
      if (mode === 'simple') {
        const next: Record<string, any> = {};
        for (const k of Object.keys(this.skillThresholds)) {
          next[k] = { type: 'ALWAYS' };
        }
        this.skillThresholds = next;
      } else {
        const next: Record<string, any> = {};
        for (const k of Object.keys(this.skillThresholds)) {
          next[k] = null;
        }
        this.skillThresholds = next;
      }
      this.skillThresholdMode = mode;
      this.notify();
    }
  }

  public setSkillThreshold(skillId: string, threshold: any) {
    this.skillThresholds[skillId] = threshold;
    this.notify();
  }

  public updateFormulaSlot(slotIndex: number, nodes: any[] | null) {
    if (slotIndex >= 0 && slotIndex < 3) {
      this.formulaSlots[slotIndex] = nodes;
      this.notify();
    }
  }

  // --- Story Slice Facade ---
  get currentSuiteId(): string { return this._storySlice.currentSuiteId; }
  get currentSceneId(): string { return this._storySlice.currentSceneId; }
  get currentLineIndex(): number { return this._storySlice.currentLineIndex; }
  public stepStoryLine(suite?: any) { this._storySlice.stepStoryLine(suite); this.notify(); }
  public jumpStoryScene(sceneId: string) { this._storySlice.jumpStoryScene(sceneId); this.notify(); }
  get currentStoryActId(): string { return this._storySlice.currentStoryActId; }
  set currentStoryActId(id: string) { this._storySlice.currentStoryActId = id; }
  get currentStoryNodeIndex(): number { return this._storySlice.currentStoryNodeIndex; }
  set currentStoryNodeIndex(i: number) { this._storySlice.currentStoryNodeIndex = i; }
  get completedActs(): string[] { return this._storySlice.completedActs; }
  set completedActs(acts: string[]) { this._storySlice.completedActs = acts; }
  get isStoryModeActive(): boolean { return this._storySlice.isStoryModeActive; }
  get mainlineActId(): string { return this._storySlice.mainlineActId; }
  get mainlineNodeIndex(): number { return this._storySlice.mainlineNodeIndex; }
  get activeSidequestActIds(): string[] { return this._storySlice.activeSidequestActIds; }
  get questNodeProgress(): Record<string, number> { return this._storySlice.questNodeProgress; }
  public switchStoryAct(id: string) { this._storySlice.switchStoryAct(id); this.notify(); }
  public resumeMainlineStory() { this._storySlice.resumeMainlineStory(); this.notify(); }
  public getActiveSidequestAct(prefix: string): string | null { return this._storySlice.getActiveSidequestAct(prefix); }
  public setCurrentStoryActId(id: string) { this._storySlice.setCurrentStoryActId(id); }
  public startStoryAct(id: string) { this._storySlice.startStoryAct(id); }
  public checkAndGrantCurrentNodeItems() {
    const actDef = this.dbActs.find(a => a.id === this.currentStoryActId);
    if (!actDef || !actDef.nodes) return;
    const node = actDef.nodes[this.currentStoryNodeIndex];
    const grantKey = `${this.currentStoryActId}_node_${this.currentStoryNodeIndex}`;
    if (node && (node as any).grantedItems && !this._storySlice.grantedNodeKeys[grantKey]) {
      this._storySlice.grantedNodeKeys[grantKey] = true;
      this._invSlice.grantNarrativeItems((node as any).grantedItems, this.dbItems);
      this.notify();
    }
  }
  public setStoryNodeIndex(i: number) { 
    this._storySlice.setStoryNodeIndex(i, this.dbActs, items => this._invSlice.grantNarrativeItems(items, this.dbItems)); 
    this.notify();
  }
  public completeAct(id: string) {
    if (id === 'act_10030_03b') {
      this.character.silver = (this.character.silver || 0) + 50000;
      this.character.reputation = (this.character.reputation || 0) + 10;
    }
    this._storySlice.completeAct(id, this.character.id, this.character);
    this.notify();
  }
  public handleStoryChoice(actionValue: string) {
    // Sync _invSlice.inventory -> character.inventory before pure domain executeStoryChoice
    const prevCounts = new Map<string, number>();
    for (const entry of this._invSlice.inventory) {
      prevCounts.set(entry.itemId, (prevCounts.get(entry.itemId) ?? 0) + (entry.quantity ?? 1));
    }
    this.character.inventory = Array.from(prevCounts.entries()).map(([itemId, quantity]) => ({
      id: itemId,
      itemId,
      quantity
    }));

    this._storySlice.handleStoryChoice(
      actionValue,
      this.character,
      (mailId) => {
        gameDataRepo.sendMailToCharacter(this.character.id, mailId);
      },
      undefined,
      {
        grantItem: (itemId, qty = 1) => {
          this._invSlice.grantNarrativeItems([itemId], this.dbItems, qty);
          if (Array.isArray(this.character.inventory)) {
            this.character.inventory.push({ id: itemId, quantity: qty });
          }
        },
        removeItem: (itemId) => this._invSlice.removeItemByItemId(itemId),
        hasItem: (itemId) => this._invSlice.hasItem(itemId),
        getItemQty: (itemId) => this._invSlice.getItemQty(itemId),
        removeItemQty: (itemId, count) => this._invSlice.removeItemQty(itemId, count),
        learnSkill: (skillId) => {
          this.learnSkill(skillId);
          if (Array.isArray(this.character.skills)) {
            if (!this.character.skills.includes(skillId)) this.character.skills.push(skillId);
          } else {
            if (!this.character.skills) this.character.skills = {};
            this.character.skills[skillId] = 1;
          }
        }
      }
    );

    // Sync character.inventory delta back -> _invSlice.inventory
    const nextCounts = new Map<string, number>();
    for (const raw of (this.character.inventory ?? []) as any[]) {
      const iid = typeof raw === 'string' ? raw : (raw?.itemId ?? raw?.id);
      if (!iid) continue;
      const qty = typeof raw === 'string' ? 1 : (raw?.quantity ?? 1);
      if (qty > 0) nextCounts.set(iid, (nextCounts.get(iid) ?? 0) + qty);
    }
    const allIds = new Set([...prevCounts.keys(), ...nextCounts.keys()]);
    for (const iid of allIds) {
      const before = prevCounts.get(iid) ?? 0;
      const after = nextCounts.get(iid) ?? 0;
      if (after > before) {
        this._invSlice.grantNarrativeItems([iid], this.dbItems, after - before);
      } else if (after < before) {
        this._invSlice.removeItemQty(iid, before - after);
      }
    }
    this.notify();
  }

  // --- Inventory Slice Facade ---
  get inventory(): InventoryItem[] { return this._invSlice.inventory; }
  set inventory(items: InventoryItem[]) { this._invSlice.inventory = items; }
  get equippedItems(): InventoryItem[] { return this._invSlice.inventory.filter(i => i.isEquipped); }
  public grantNarrativeItems(items: string[], allDefs = this.dbItems, qty = 1) { this._invSlice.grantNarrativeItems(items, allDefs, qty); }
  public getItemQty(itemId: string): number { return this._invSlice.getItemQty(itemId); }
  public hasItem(itemId: string): boolean { return this._invSlice.hasItem(itemId); }
  public removeItemByItemId(itemId: string): boolean { return this._invSlice.removeItemByItemId(itemId); }
  public removeItemQty(itemId: string, count: number): boolean { return this._invSlice.removeItemQty(itemId, count); }
  public equipItemToSlot(bagId: string, slotKey?: string) {
    const res = this._invSlice.equipItemToSlot(bagId, slotKey);
    this.checkAndAdvanceEventLock();
    this.refreshCharacterSlots();
    return res;
  }
  public equipGear(id: string, slot?: BodySlotKey | string) {
    const res = this._invSlice.equipGear(id, slot as any);
    this.checkAndAdvanceEventLock();
    return res;
  }
  public unequipItem(bagId: string) {
    const res = this._invSlice.unequipItem(bagId);
    this.checkAndAdvanceEventLock();
    this.refreshCharacterSlots();
    return res;
  }
  public unequipGear(id: string) {
    const res = this._invSlice.unequipGear(id);
    this.checkAndAdvanceEventLock();
    this.refreshCharacterSlots();
    return res;
  }
  public toggleEquipItem(bagId: string) {
    const res = this._invSlice.toggleEquipItem(bagId);
    this.checkAndAdvanceEventLock();
    this.refreshCharacterSlots();
    return res;
  }
  public discardInventoryItem(bagId: string, quantity: number = 1) { return this._invSlice.discardInventoryItem(bagId, quantity); }
  public async buyShopItem(itemId: string, quantity: number = 1, priceOverride?: number): Promise<boolean> {
    const item = this.dbItems.find(i => i.id === itemId);
    if (!item) return false;
    const unitPrice = typeof priceOverride === 'number' && priceOverride >= 0
      ? priceOverride
      : (item.priceSilver || item.sellPrice || 10);
    const totalCost = unitPrice * quantity;
    if (this.character.silver < totalCost) return false;
    this.character.silver -= totalCost;
    this.grantNarrativeItems([itemId], undefined, quantity);
    this.notify();
    return true;
  }

  // --- Action Slice Facade ---
  get visitedNpcs(): Record<string, boolean> { return this._actionSlice.visitedNpcs; }
  public markNpcVisited(id: string, numericNpcId?: number | string) { 
    this._actionSlice.markNpcVisited(id, numericNpcId); 
    this.checkAndAdvanceEventLock();
    this.notify();
  }
  public getFacilityNpcs(facId: string) { return this._actionSlice.getFacilityNpcs(facId, this.currentStoryActId, this.dbNpcs, this.dbFacilities); }
  public getBlackboardContext(): BlackboardContext {
    const equippedItemIds = this.inventory.filter(i => i.isEquipped).map(i => i.itemId);
    const inventoryItemCounts: Record<string, number> = {};
    for (const item of this.inventory) {
      inventoryItemCounts[item.itemId] = (inventoryItemCounts[item.itemId] || 0) + (item.quantity || 1);
    }
    return {
      character: this.character,
      completedActs: this.completedActs,
      inventoryItemIds: this.inventory.map(i => i.itemId),
      inventoryItemCounts,
      equippedItemIds,
      equippedSkills: this.equippedSkills.map(e => e.skillId),
      learnedSkills: this.learnedSkills,
      titles: [],
      flags: {
        activeTab: this.globalMode === 'forum' ? 'forum' : this.activeTopTab,
        currentTab: this.globalMode === 'forum' ? 'forum' : this.activeTopTab,
        visitedTabs: this.visitedTabs
      },
      visitedNpcs: this.visitedNpcs,
      visitedTabs: this.visitedTabs,
      isInParty: this.partyState !== 'none',
      completedMissionsCount: this.completedMissionsCount,
    };
  }
  public interactWithFacilityNpc(facId: string, npcId: string): NpcDialogueResponse {
    const res = this._actionSlice.interactWithFacilityNpc(facId, npcId, this.currentStoryActId, this.getBlackboardContext());
    this.checkAndAdvanceEventLock();
    return res;
  }

  public getCurrentEventLock() {
    const curActId = this.currentStoryActId;
    const actDef = this.dbActs.find(a => a.id === curActId);
    if (!actDef || !actDef.nodes) return null;
    const nodeIndex = this.currentStoryNodeIndex || 0;
    const curNode = actDef.nodes[nodeIndex];
    if (!curNode || !curNode.eventLock) return null;

    const eventLock = curNode.eventLock;
    const cond = eventLock.condition || (eventLock ? {
      type: (eventLock as any).lockType,
      npcId: (eventLock as any).targetKey || (eventLock as any).npcId,
      numericNpcId: (eventLock as any).numericNpcId
    } : null);

    return {
      actDef,
      nodeIndex,
      curNode,
      eventLock,
      cond
    };
  }

  // --- Party & Commission Slice Facade ---
  get partyState(): PartyState { return this._partySlice.partyState; }
  get partyRole(): PartyRole { return this._partySlice.partyRole; }
  get currentPartyId(): string | null { return this._partySlice.currentPartyId; }
  get currentCommissionId(): string | null { return this._partySlice.currentCommissionId; }
  get availableCommissions(): Commission[] { return this._partySlice.availableCommissions; }
  get completedCommissionIds(): string[] { return this._partySlice.completedCommissionIds; }
  get recruitingParties(): RecruitingParty[] { return this._partySlice.recruitingParties; }
  get commissionSession(): CommissionSessionState | null { return this._partySlice.commissionSession; }
  set commissionSession(val: CommissionSessionState | null) { this._partySlice.commissionSession = val; }
  get commissionSessionSettlement() { return this._partySlice.commissionSessionSettlement; }
  get activeVotingEvent(): VotingEvent | null { return this._partySlice.activeVotingEvent; }
  set activeVotingEvent(val: VotingEvent | null) { this._partySlice.activeVotingEvent = val; }
  get invitedFriends(): InvitedFriendSlot[] { return this._partySlice.invitedFriends; }
  get dbFriends(): MasterFriend[] {
    const hasMetCompanions = (this.completedActs || []).includes('act_10000_06');
    if (!hasMetCompanions) {
      return SEEDED_FRIENDS.filter(f => f.friendType !== 'COMPANION' && !f.id.startsWith('CH0000000000000001'));
    }
    return SEEDED_FRIENDS;
  }
  get dbMails(): MasterMail[] { return SEEDED_MAILS; }
  public setPartyState(s: PartyState, r: PartyRole = null, pId: string | null = null) { this._partySlice.setPartyState(s, r, pId); }
  public createParty(cId: string) { this._partySlice.createParty(cId); }
  public leaveParty() { this._partySlice.leaveParty(); }
  public inviteFriendToParty(friend: MasterFriend, pos: PartyPosition = 'guerrilla') { this._partySlice.inviteFriend(friend, pos); }
  public removeFriendFromParty(friendId: string) { this._partySlice.removeFriend(friendId); }
  public triggerIncidentVoting(title: string, desc: string) { this._partySlice.triggerIncidentVoting(title, desc); }
  public castIncidentVote(optionId: string) { this._partySlice.castIncidentVote(this.character.id || 'hero', optionId, true); }
  public resolveIncidentVoting() { return this._partySlice.resolveIncidentVoting(); }
  public isPartyResting(): boolean { return this._partySlice.isResting(); }
  public getPartyRestRemainingMinutes(): number { return this._partySlice.getRemainingRestMinutes(); }
  public clearPartyRest(): void { this._partySlice.clearRestCooldown(); this.notify(); }
  public setPartyRestUntil(ts: number | null): void { this._partySlice.restUntil = ts; this.notify(); }

  public drinkHiluluNutrientTonic(): boolean {
    if (!this.character) return false;
    if (this.character.silver < HILULU_TONIC_COST_SILVER) {
      this.logSystemEvent(HILULU_TONIC_MESSAGES.INSUFFICIENT_SILVER, 'action');
      return false;
    }
    this.character.silver -= HILULU_TONIC_COST_SILVER;
    this.clearPartyRest();
    this.logSystemEvent(HILULU_TONIC_MESSAGES.CONSUMED_SUCCESS, 'action');
    this.notify();
    return true;
  }

  public getNpcAvailableActions(facility: MasterFacility, npc: MasterNpcEntry): NpcActionDescriptor[] {
    return NpcAffordanceEngine.getAvailableActions(facility, npc, {
      character: this.character,
      completedActs: this.completedActs,
      isPartyResting: this.isPartyResting(),
      activeSidequestActs: {
        act_side_foca: this.getActiveSidequestAct('act_side_foca'),
        act_side_kaidra: this.getActiveSidequestAct('act_side_kaidra'),
        act_side_couple: this.getActiveSidequestAct('act_side_couple'),
        act_side_mumu: this.getActiveSidequestAct('act_side_mumu'),
        act_side_teyna: this.getActiveSidequestAct('act_side_teyna'),
        act_side_guard: this.getActiveSidequestAct('act_side_guard'),
        act_side_barbary: this.getActiveSidequestAct('act_side_barbary')
      }
    });
  }

  public startCommission(qId?: string, playerActions?: Record<number, string[]>, playerPos?: any) {
    return this._partySlice.startCommission(this.character, this.learnedSkills, qId, playerActions, playerPos);
  }
  public accelerateCommissionWithCrystal(type: 'shard' | 'crystal' | 'concentrated' = 'shard') { this._partySlice.accelerateCommissionWithCrystal(type, actId => this.completeAct(actId)); }
  public checkAndAdvanceEventLock(): boolean {
    const actId = this.currentStoryActId;
    const actDef = this.dbActs.find(a => a.id === actId);
    if (!actDef || !actDef.nodes) return false;
    const nodeIndex = this.currentStoryNodeIndex || 0;
    const currentNode = actDef.nodes[nodeIndex];
    if (!currentNode || !currentNode.eventLock) return false;

    const ctx = this.getBlackboardContext();
    const result = evaluateEventLock(currentNode.eventLock, ctx);

    if (!result.isLocked) {
      const isLastNode = nodeIndex >= actDef.nodes.length - 1;
      if (isLastNode) {
        this.completeAct(actDef.id);
        this.setStoryNodeIndex(0);
      } else {
        this.setStoryNodeIndex(nodeIndex + 1);
      }
      this.notify();
      return true;
    }
    return false;
  }

  public confirmCommissionSettlement() {
    this._partySlice.confirmSettlement(
      (silver, exp, items, reputation) => {
        this.character.silver += silver;
        this.character.exp += exp;
        (this.character as any).reputation = ((this.character as any).reputation || 0) + (reputation || 0);
        this.completedMissionsCount++;
        items.forEach(item => {
          this.grantNarrativeItems([item.id], this.dbItems, item.quantity);
        });
      },
      actId => this.completeAct(actId)
    );
    this.checkAndAdvanceEventLock();
    this.setActiveTopTab('story');
    this.notify();
  }

  // --- Mail Helpers ---
  public async getMailsForCurrentCharacter(): Promise<UserMailRecord[]> {
    const charId = this.character.id;
    if (this.authToken && charId) {
      try {
        const baseUrl = getApiBaseUrl();
        const res = await fetch(`${baseUrl}/api/game/mails/${encodeURIComponent(charId)}`, {
          method: 'GET',
          headers: { Authorization: `Bearer ${this.authToken}` }
        });
        if (res.ok) {
          const data = (await res.json()) as { mails?: UserMailRecord[] } | UserMailRecord[];
          return Array.isArray(data) ? data : (Array.isArray(data?.mails) ? data.mails : []);
        }
      } catch {
        // Fallback to local repo when offline
      }
    }
    return gameDataRepo.getMailsForCharacter(charId || 'hero');
  }
  public async claimMailReward(mailId: string) {
    if (this.isReadOnlySpectator) {
      return {
        success: false,
        rewardSilver: 0,
        items: [] as string[],
        message: '目前無法領取信件附件。'
      };
    }
    const res = await gameDataRepo.claimMailReward(this.character.id || 'hero', mailId);
    if (res.success) {
      this.character.silver += res.rewardSilver;
      this.grantNarrativeItems(res.items);
      if (res.rewardSilver > 0) {
        this.logSystemEvent(`獲得 銀幣 ${res.rewardSilver}`, 'menu');
      }
      this.notify();
    }
    return res;
  }

  // --- Chat Slice Facade ---
  get activeIrcChannel(): IrcChannel { return this._chatSlice.activeIrcChannel; }
  get messages(): IrcMessage[] { return this._chatSlice.messages; }
  set messages(m: IrcMessage[]) { this._chatSlice.messages = m; }
  get alerts(): Record<string, boolean> { return this._chatSlice.alerts; }
  public setActiveIrcChannel(ch: IrcChannel) { this._chatSlice.setActiveIrcChannel(ch); }
  public sendIrcMessage(c: string, s?: string) { return this._chatSlice.sendIrcMessage(c, s || this.character.name, this.character?.id); }
  public sendNpcChatMessage(ch: IrcChannel, spk: string, c: string) { return this._chatSlice.sendNpcChatMessage(ch, spk, c); }
  public logSystemEvent(c: string, link?: TopTab) { this._chatSlice.logSystemEvent(c, link); }
  public broadcastSystemNotice(tab: TopTab, txt: string) { this._chatSlice.broadcastSystemNotice(tab, txt); }

  public applySnapshot(snapshot: import('../../domain/protocol/types').GameStateSnapshot) {
    if (!snapshot || !snapshot.state) return;
    const { character, inventory, story } = snapshot.state;

    if (character) {
      this._charSlice.character = { ...character };
    }
    if (inventory && Array.isArray(inventory)) {
      this._invSlice.inventory = inventory.map(item => ({
        id: item.id || (item as any).instanceId || `inv_${Date.now()}`,
        itemId: item.itemId,
        name: (item as any).name || item.itemId,
        quantity: item.quantity || 1,
        type: (item as any).type || 'equipment',
        isEquipped: !!item.isEquipped
      }));
    }
    if (story) {
      this._storySlice.currentStoryActId = story.currentActId;
      this._storySlice.currentStoryNodeIndex = story.currentNodeIndex;
      this._storySlice.completedActs = [...story.completedActs];
    }
    this.saveToStorage();
    this.notify();
  }

  public async dispatchCommand(command: import('../../domain/protocol/types').ClientCommand): Promise<{ success: boolean; error?: string }> {
    // In local / offline mode, fallback to commandGateway or dispatch
    this.notify();
    return { success: true };
  }

  public reset() {
    this.currentUser = null;
    this.authToken = '';
    this.resetAccountData();
  }

  public resetAccountData() {
    this._charSlice.reset();
    this._storySlice.reset();
    this._invSlice.reset();
    this._partySlice.reset();
    this._actionSlice.reset();
    this._chatSlice.reset();
    this.currentRegion = DEFAULT_REGION_NAME;
    this.currentTownId = DEFAULT_TOWN_ID;
    this.currentStoryActId = DEFAULT_STORY_ACT_ID;
    this.currentStoryNodeIndex = 0;
    this.spectatorFeed = null;
    this.spectatorFeedLoading = false;
    this.characterSlots = {
      0: createEmptySlotData(0),
      1: createEmptySlotData(1),
      2: createEmptySlotData(2)
    };
    this.currentSlotIndex = 0;
    this.skillThresholdMode = 'simple';
    this.skillThresholds = {};
    this.formulaSlots = [null, null, null];
    this.activeTopTab = 'story';
    this.activeMenuSubTab = 'status';
    this.globalMode = 'adventure';
    this.appScreen = 'title';
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.removeItem('tagaze_saved_character_slots');
        window.localStorage.removeItem('tagaze_active_slot_index');
        window.localStorage.removeItem('tagaze_app_screen');
      } catch {}
    }
    gameDataRepo.resetAll();
    this.loadInitialGameData();
    this.notify();
  }
}

export { TerminalStore };
export function createTerminalStore(): TerminalStore {
  return new TerminalStore();
}
export const terminalStore = new TerminalStore();

export type TerminalState = TerminalStore;
