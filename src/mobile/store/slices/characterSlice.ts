import {
  Character,
  createUninitializedCharacter,
  initializeCharacter,
  upgradeAttribute,
  getMaxSkillSlots,
  RaceType,
  BackgroundType
} from '../../../domain/character/character';
import { MasterSkill, SEEDED_SKILLS } from '../../../server/db/gameData';

export interface EquippedSkill {
  slot: number;
  skillId: string;
}

export class CharacterSlice {
  public character: Character;
  public learnedSkills: string[] = [];
  public equippedSkills: EquippedSkill[] = [];
  private notifyFn: () => void;
  private logSystemEventFn: (msg: string, linkTab?: any) => void;

  constructor(notifyFn: () => void, logSystemEventFn: (msg: string, linkTab?: any) => void) {
    this.notifyFn = notifyFn;
    this.logSystemEventFn = logSystemEventFn;
    this.character = createUninitializedCharacter();
    this.character.exp = 500;
    this.character.attributes = { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 8 };
  }

  public setCharacter(character: Character) {
    this.character = character;
    this.notifyFn();
  }

  public setCustomName(name: string) {
    this.character.name = name;
    this.notifyFn();
  }

  public setGender(gender: 'male' | 'female' | 'other') {
    this.character.gender = gender;
    this.notifyFn();
  }

  public confirmRaceOrigin(race: RaceType, origin: BackgroundType) {
    const updated = initializeCharacter(
      this.character,
      this.character.name || '冒險者',
      race,
      origin
    );
    if (this.character.gender) {
      updated.gender = this.character.gender;
    }
    this.character = updated;
    this.notifyFn();
  }

  public stagedStats: Record<string, number> = {};

  public getStatUpgradeCost(currentStatVal: number): number {
    return Math.floor(100 * Math.pow(1.15, currentStatVal - 5));
  }

  public getTotalStagedCost(): number {
    let total = 0;
    const baseAttrs = this.character.attributes;
    for (const [stat, count] of Object.entries(this.stagedStats)) {
      const baseVal = (baseAttrs as any)[stat] || 5;
      for (let i = 0; i < count; i++) {
        total += this.getStatUpgradeCost(baseVal + i);
      }
    }
    return total;
  }

  public stageStatPoint(stat: 'STR' | 'AGI' | 'INT' | 'VIT'): boolean {
    const currentBase = (this.character.attributes as any)[stat] || 5;
    const currentStaged = this.stagedStats[stat] || 0;
    const nextCost = this.getStatUpgradeCost(currentBase + currentStaged);
    const totalCost = this.getTotalStagedCost() + nextCost;

    if (totalCost <= this.character.exp) {
      this.stagedStats[stat] = currentStaged + 1;
      this.notifyFn();
      return true;
    }
    return false;
  }

  public resetStagedStats() {
    this.stagedStats = {};
    this.notifyFn();
  }

  public confirmStatAllocation(): boolean {
    const totalCost = this.getTotalStagedCost();
    const totalPoints = Object.values(this.stagedStats).reduce((a, b) => a + b, 0);
    if (totalCost > this.character.exp || totalPoints === 0) return false;

    for (const [stat, count] of Object.entries(this.stagedStats)) {
      (this.character.attributes as any)[stat] = ((this.character.attributes as any)[stat] || 5) + count;
    }
    this.character.exp -= totalCost;
    this.character.level += totalPoints;
    this.stagedStats = {};
    this.logSystemEventFn(`成功分配屬性點！當前等級 Lv.${this.character.level}。`, 'menu');
    this.notifyFn();
    return true;
  }

  public allocateAttributePoint(attr: 'might' | 'finesse' | 'intellect' | 'resilience'): boolean {
    const result = upgradeAttribute(this.character, attr as any);
    if (result.success && result.character) {
      this.character = result.character;
      this.logSystemEventFn(`屬性點已分配至 [${attr}]，當前等級 Lv.${this.character.level}。`, 'menu');
      this.notifyFn();
      return true;
    }
    return false;
  }

  public learnSkill(skillId: string, allSkills: MasterSkill[] = SEEDED_SKILLS) {
    if (!this.learnedSkills.includes(skillId)) {
      this.learnedSkills.push(skillId);
      const skillDef = allSkills.find(s => s.id === skillId);
      const skillName = skillDef?.name || skillId;
      this.logSystemEventFn(`習得技能 [${skillName}]。`, 'menu');
      this.notifyFn();
    }
  }

  public toggleEquipSkill(skillId: string): boolean {
    const maxSlots = getMaxSkillSlots(this.character.level || 1, (this.character as any).extraSkillSlots || 0);
    const existingIndex = this.equippedSkills.findIndex(e => e.skillId === skillId);

    if (existingIndex >= 0) {
      this.equippedSkills.splice(existingIndex, 1);
      this.notifyFn();
      return true;
    } else {
      if (this.equippedSkills.length < maxSlots) {
        this.equippedSkills.push({
          slot: this.equippedSkills.length + 1,
          skillId
        });
        this.notifyFn();
        return true;
      }
      return false;
    }
  }

  public reset() {
    this.character = createUninitializedCharacter();
    this.character.exp = 500;
    this.character.attributes = { STR: 7, AGI: 7, VIT: 7, INT: 7, DEX: 7, LUK: 7, SPR: 8 };
    this.learnedSkills = [];
    this.equippedSkills = [];
    this.stagedStats = {};
  }
}
