import { fileDb } from './fileDb';
import {
  SEEDED_QUEST_ACTS,
  SEEDED_REGIONS,
  SEEDED_FACILITIES,
  SEEDED_COMMISSIONS,
  SEEDED_ITEMS,
  SEEDED_SKILLS,
  SEEDED_MAILS,
  SEEDED_FRIENDS,
  SEEDED_INCIDENTS,
  MasterQuestAct,
  MasterRegion,
  MasterFacility,
  MasterCommission,
  MasterItem,
  MasterSkill,
  MasterMail,
  MasterFriend,
  MasterIncident
} from './gameData';
import { QuestProgressRecord } from '../../domain/quest/types';
import { masterObjectGraph, MasterObjectGraph } from './masterObjectGraph';

export interface UserMailRecord {
  id: string;
  characterId: string;
  mailId: string;
  isRead: boolean;
  isClaimed: boolean;
  claimedAt: string | null;
  mail: MasterMail;
}

export interface InventoryItemRecord {
  id: string;
  characterId: string;
  itemId: string;
  quantity: number;
  isEquipped: boolean;
  equippedSlot: string | null;
  item: MasterItem;
}

export class GameDataRepository {
  public masterGraph: MasterObjectGraph = masterObjectGraph;
  private acts: Map<string, MasterQuestAct> = new Map();
  private regions: Map<string, MasterRegion> = new Map();
  private facilities: Map<string, MasterFacility> = new Map();
  private commissions: Map<string, MasterCommission> = new Map();
  private items: Map<string, MasterItem> = new Map();
  private skills: Map<string, MasterSkill> = new Map();
  private mails: Map<string, MasterMail> = new Map();
  private friends: Map<string, MasterFriend> = new Map();
  private incidents: Map<string, MasterIncident> = new Map();

  private userMails: Map<string, UserMailRecord[]> = new Map();
  private userInventory: Map<string, InventoryItemRecord[]> = new Map();
  private characterProgress: Map<string, string[]> = new Map();
  private learnedSkills: Map<string, string[]> = new Map();
  private sideQuests: Map<string, Map<string, QuestProgressRecord>> = new Map();

  constructor() {
    this.seedDefaults();
  }

  public seedDefaults() {
    this.acts.clear();
    this.regions.clear();
    this.facilities.clear();
    this.commissions.clear();
    this.items.clear();
    this.skills.clear();
    this.mails.clear();
    this.friends.clear();
    this.incidents.clear();
    this.userMails.clear();
    this.userInventory.clear();
    this.characterProgress.clear();
    this.learnedSkills.clear();
    this.sideQuests.clear();

    SEEDED_QUEST_ACTS.forEach(a => this.acts.set(a.id, a));
    SEEDED_REGIONS.forEach(r => this.regions.set(r.id, r));
    SEEDED_FACILITIES.forEach(f => this.facilities.set(f.id, f));
    SEEDED_COMMISSIONS.forEach(c => this.commissions.set(c.id, c));
    SEEDED_ITEMS.forEach(i => {
      this.items.set(i.id, i);
      if (i.canonicalId) {
        this.items.set(i.canonicalId, i);
      }
    });
    SEEDED_SKILLS.forEach(s => {
      this.skills.set(s.id, s);
      if (s.legacyId) {
        this.skills.set(s.legacyId, s);
      }
    });
    SEEDED_MAILS.forEach(m => {
      this.mails.set(m.id, m);
      if (m.canonicalId) {
        this.mails.set(m.canonicalId, m);
      }
      if ((m as any).slug) {
        this.mails.set((m as any).slug, m);
      }
    });
    SEEDED_FRIENDS.forEach(fr => {
      this.friends.set(fr.id, fr);
      if (fr.canonicalId) {
        this.friends.set(fr.canonicalId, fr);
      }
      if ((fr as any).slug) {
        this.friends.set((fr as any).slug, fr);
      }
    });
    SEEDED_INCIDENTS.forEach(inc => {
      this.incidents.set(inc.id, inc);
      if (inc.canonicalId) {
        this.incidents.set(inc.canonicalId, inc);
      }
    });
  }

  // Incident Methods
  public async getAllIncidents(): Promise<MasterIncident[]> {
    return Array.from(this.incidents.values());
  }

  public async getIncidentById(incidentId: string): Promise<MasterIncident | null> {
    return this.incidents.get(incidentId) || null;
  }

  // Friend Methods
  public async getAllFriends(): Promise<MasterFriend[]> {
    return Array.from(this.friends.values());
  }

  public async getFriendById(friendId: string): Promise<MasterFriend | null> {
    return this.friends.get(friendId) || null;
  }

  // Act Methods
  public async getAllActs(): Promise<MasterQuestAct[]> {
    return Array.from(this.acts.values());
  }

  public async getActById(actId: string): Promise<MasterQuestAct | null> {
    return this.acts.get(actId) || null;
  }

  public async getCompletedActs(characterId: string): Promise<string[]> {
    return this.characterProgress.get(characterId) || [];
  }

  public async markActCompleted(characterId: string, actId: string): Promise<string[]> {
    const list = this.characterProgress.get(characterId) || [];
    if (!list.includes(actId)) {
      list.push(actId);
      this.characterProgress.set(characterId, list);
    }
    // If completed Prologue (act_10000_05), automatically dispatch Guild Congrats mail
    if (actId === 'act_10000_05') {
      await this.sendMailToCharacter(characterId, 'ML00003');
    }
    return list;
  }

  // Region & Facility Methods
  public async getAllRegions(): Promise<MasterRegion[]> {
    return Array.from(this.regions.values());
  }

  public async getRegionById(regionId: string): Promise<MasterRegion | null> {
    return this.regions.get(regionId) || null;
  }

  public async getAllFacilities(regionId?: string): Promise<MasterFacility[]> {
    const all = Array.from(this.facilities.values());
    if (regionId) {
      return all.filter(f => f.regionId === regionId);
    }
    return all;
  }

  public async getFacilityById(facilityId: string): Promise<MasterFacility | null> {
    return this.facilities.get(facilityId) || null;
  }

  // Commission Methods
  public async getAllCommissions(regionId?: string): Promise<MasterCommission[]> {
    const all = Array.from(this.commissions.values());
    if (regionId) {
      return all.filter(c => c.regionId === regionId);
    }
    return all;
  }

  // Item & Inventory Methods
  public async getAllItems(): Promise<MasterItem[]> {
    return Array.from(this.items.values());
  }

  public async getItemById(itemId: string): Promise<MasterItem | null> {
    return this.items.get(itemId) || null;
  }

  public async getCharacterInventory(characterId: string): Promise<InventoryItemRecord[]> {
    if (!this.userInventory.has(characterId)) {
      this.userInventory.set(characterId, []);
    }
    return this.userInventory.get(characterId)!;
  }

  public async addItemToInventory(characterId: string, itemId: string, quantity: number = 1): Promise<InventoryItemRecord> {
    const inv = await this.getCharacterInventory(characterId);
    const itemDef = await this.getItemById(itemId);
    if (!itemDef) throw new Error(`Item ${itemId} not found`);

    const existing = inv.find(i => (i.itemId === itemId || i.itemId === itemDef.id) && !i.isEquipped);
    if (existing) {
      existing.quantity += quantity;
      return existing;
    }

    const newRecord: InventoryItemRecord = {
      id: `inv_${itemId}_${Date.now()}`,
      characterId,
      itemId,
      quantity,
      isEquipped: false,
      equippedSlot: null,
      item: itemDef
    };
    inv.push(newRecord);
    return newRecord;
  }

  // Skill & Training Methods
  public async getAllSkills(): Promise<MasterSkill[]> {
    return Array.from(this.skills.values());
  }

  public async getSkillById(skillId: string): Promise<MasterSkill | null> {
    return this.skills.get(skillId) || null;
  }

  public async getLearnedSkills(characterId: string): Promise<string[]> {
    return this.learnedSkills.get(characterId) || [];
  }

  public async trainSkill(characterId: string, skillId: string): Promise<{ success: boolean; message: string }> {
    const skill = this.skills.get(skillId);
    if (!skill) return { success: false, message: '技能不存在' };

    const learned = await this.getLearnedSkills(characterId);
    if (!learned.includes(skillId)) {
      learned.push(skillId);
      this.learnedSkills.set(characterId, learned);
    }
    return { success: true, message: `成功習得【${skill.name}】！` };
  }

  // SideQuest Progress Methods
  public async getSideQuestProgress(characterId: string, questId: string): Promise<QuestProgressRecord | null> {
    const charQuests = this.sideQuests.get(characterId);
    if (!charQuests) return null;
    return charQuests.get(questId) || null;
  }

  public async saveSideQuestProgress(characterId: string, progress: QuestProgressRecord): Promise<void> {
    if (!this.sideQuests.has(characterId)) {
      this.sideQuests.set(characterId, new Map());
    }
    this.sideQuests.get(characterId)!.set(progress.questId, progress);
  }

  // Mail Methods
  public async getMailsForCharacter(characterId: string): Promise<UserMailRecord[]> {
    if (!this.userMails.has(characterId)) {
      const defaultMails: UserMailRecord[] = [
        {
          id: `umail_01_${characterId}`,
          characterId,
          mailId: 'ML00001',
          isRead: false,
          isClaimed: false,
          claimedAt: null,
          mail: (this.mails.get('ML00001') || this.mails.get('mail_welcome_01'))!
        }
      ];
      this.userMails.set(characterId, defaultMails);
    }
    const list = this.userMails.get(characterId)!;

    // Bridge fileDb mails
    const fileMails = fileDb.getMailsForCharacter(characterId);
    for (const fm of fileMails) {
      const existing = list.find(m => m.id === fm.id || m.mailId === fm.id);
      if (!existing) {
        list.unshift({
          id: fm.id,
          characterId: fm.characterId,
          mailId: fm.id,
          isRead: fm.isRead,
          isClaimed: fm.isClaimed,
          claimedAt: fm.isClaimed ? fm.createdAt : null,
          mail: {
            id: fm.id,
            canonicalId: fm.id,
            slug: fm.id,
            title: fm.title,
            subject: fm.title,
            sender: '公會拍賣所',
            recipient: '冒險者',
            category: 'SYSTEM',
            content: fm.content,
            attachedItemId: fm.rewardItemId,
            rewardItemIds: fm.rewardItemId ? [fm.rewardItemId] : [],
            rewardSilver: fm.rewardSilver || 0,
            isClaimable: Boolean(fm.rewardSilver || fm.rewardItemId)
          } as any
        });
      } else {
        existing.isRead = fm.isRead;
        existing.isClaimed = fm.isClaimed;
      }
    }

    return list;
  }

  public async sendMailToCharacter(characterId: string, mailId: string): Promise<UserMailRecord | null> {
    const mailDef = this.mails.get(mailId);
    if (!mailDef) return null;

    const userMailList = await this.getMailsForCharacter(characterId);
    const existing = userMailList.find(m => m.mailId === mailId);
    if (existing) return existing;

    const newMailRecord: UserMailRecord = {
      id: `umail_${mailId}_${Date.now()}`,
      characterId,
      mailId,
      isRead: false,
      isClaimed: false,
      claimedAt: null,
      mail: mailDef
    };
    userMailList.push(newMailRecord);
    return newMailRecord;
  }

  public async claimMailReward(characterId: string, mailId: string): Promise<{ success: boolean; rewardSilver: number; items: string[] }> {
    const list = await this.getMailsForCharacter(characterId);
    const target = list.find(m => m.mailId === mailId || (m.mail as any)?.slug === mailId || m.mail?.canonicalId === mailId || m.id === mailId);
    if (!target || target.isClaimed) {
      return { success: false, rewardSilver: 0, items: [] };
    }

    target.isClaimed = true;
    target.isRead = true;
    target.claimedAt = new Date().toISOString();

    if (typeof fileDb !== 'undefined' && typeof fileDb.getMailsForCharacter === 'function') {
      const fileMails = fileDb.getMailsForCharacter(characterId);
      const fm = fileMails.find(m => m.id === target.id || m.id === mailId);
      if (fm) {
        fm.isClaimed = true;
        fm.isRead = true;
        if (typeof fileDb.save === 'function') fileDb.save();
      }
    }

    for (const itId of target.mail.rewardItemIds) {
      await this.addItemToInventory(characterId, itId);
    }

    return {
      success: true,
      rewardSilver: target.mail.rewardSilver,
      items: target.mail.rewardItemIds
    };
  }

  public resetAll() {
    this.seedDefaults();
  }
}

export const gameDataRepo = new GameDataRepository();
