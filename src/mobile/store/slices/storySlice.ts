import { MasterQuestAct, SEEDED_QUEST_ACTS } from '../../../server/db/gameData';
import { gameDataRepo } from '../../../server/db/repository';
import { VNStoryEngine } from '../../../domain/story/vnStoryEngine';
import { evaluateTeynaHerbReward } from '../../../domain/quest/teynaHerbReward';
import { evaluateQuinbyCloakClue } from '../../../domain/quest/quinbyCloakClue';
import { evaluateGermienDuelResult } from '../../../domain/quest/germienDuelSettlement';
import { executeStoryChoice } from '../../../domain/story/storyChoiceExecutor';

export function isSidequestAct(actId: string): boolean {
  return actId.startsWith('act_side_') || /^act_101\d{2}_/.test(actId);
}

export function formatShortageMessage(items: Array<{ name: string; required: number; current: number }>): string {
  const shortages = items
    .filter(i => i.current < i.required)
    .map(i => `[${i.name}] 尚缺 ${i.required - i.current}`);
  return shortages.length > 0 ? `[任務] 素材不足：${shortages.join(', ')}` : '';
}

export class StorySlice {
  public currentStoryActId: string = 'act_10000_00';
  public currentStoryNodeIndex: number = 0;
  public mainlineActId: string = 'act_10000_00';
  public mainlineNodeIndex: number = 0;
  public activeSidequestActIds: string[] = [];
  public questNodeProgress: Record<string, number> = {};
  public completedActs: string[] = [];
  public grantedNodeKeys: Record<string, boolean> = {};
  public isStoryModeActive: boolean = true;
  public currentSuiteId: string = 'Q00001';
  public currentSceneId: string = 'infirmary_wake';
  public currentLineIndex: number = 0;
  public completedSuiteIds: string[] = [];
  private notifyFn: () => void;
  private logSystemEventFn: (msg: string, linkTab?: any) => void;

  public stepStoryLine(suite?: any) {
    if (suite) {
      const n = VNStoryEngine.stepNextLine(suite, { suiteId: this.currentSuiteId, sceneId: this.currentSceneId, lineIndex: this.currentLineIndex, isCompleted: false });
      this.currentLineIndex = n.lineIndex;
    } else {
      this.currentLineIndex += 1;
    }
    this.notifyFn();
  }

  public jumpStoryScene(sceneId: string) {
    this.currentSceneId = sceneId;
    this.currentLineIndex = 0;
    this.notifyFn();
  }

  constructor(notifyFn: () => void, logSystemEventFn: (msg: string, linkTab?: any) => void) {
    this.notifyFn = notifyFn;
    this.logSystemEventFn = logSystemEventFn;
  }

  public switchStoryAct(actId: string) {
    // 1. Save progress of current act if different
    if (this.currentStoryActId !== actId) {
      if (!isSidequestAct(this.currentStoryActId)) {
        this.mainlineActId = this.currentStoryActId;
        this.mainlineNodeIndex = this.currentStoryNodeIndex;
      } else {
        this.questNodeProgress[this.currentStoryActId] = this.currentStoryNodeIndex;
      }
      this.currentStoryActId = actId;
    }

    // 2. Restore progress of target act
    if (!isSidequestAct(actId)) {
      this.mainlineActId = actId;
      this.currentStoryNodeIndex = this.mainlineNodeIndex;
    } else {
      this.currentStoryNodeIndex = this.questNodeProgress[actId] ?? 0;
      if (!this.completedActs.includes(actId) && !this.activeSidequestActIds.includes(actId)) {
        this.activeSidequestActIds.push(actId);
      }
    }
    this.notifyFn();
  }

  public resumeMainlineStory() {
    this.switchStoryAct(this.mainlineActId);
  }

  public getActiveSidequestAct(prefix: string): string | null {
    const prefixMap: Record<string, string> = {
      act_side_barbary: 'act_10101',
      act_side_mumu: 'act_10102',
      act_side_couple: 'act_10103',
      act_side_foca: 'act_10104',
      act_side_kaidra: 'act_10105',
      Q10101: 'act_10101',
      Q10102: 'act_10102',
      Q10103: 'act_10103',
      Q10104: 'act_10104',
      Q10105: 'act_10105',
    };
    const targetPrefix = prefixMap[prefix] || prefix;
    const active = this.activeSidequestActIds.find(id => id.startsWith(prefix) || id.startsWith(targetPrefix));
    if (active) return active;
    if ((this.currentStoryActId.startsWith(prefix) || this.currentStoryActId.startsWith(targetPrefix)) && !this.completedActs.includes(this.currentStoryActId)) {
      return this.currentStoryActId;
    }
    return null;
  }

  public setCurrentStoryActId(actId: string) {
    this.switchStoryAct(actId);
  }

  public startStoryAct(actId: string) {
    this.switchStoryAct(actId);
  }

  public setStoryNodeIndex(
    index: number,
    dbActs: MasterQuestAct[] = SEEDED_QUEST_ACTS,
    onGrantItems?: (items: string[]) => void
  ) {
    this.currentStoryNodeIndex = index;
    if (!isSidequestAct(this.currentStoryActId)) {
      this.mainlineNodeIndex = index;
    } else {
      this.questNodeProgress[this.currentStoryActId] = index;
    }
    const actDef = dbActs.find(a => a.id === this.currentStoryActId);
    if (actDef && actDef.nodes) {
      const node = actDef.nodes[index];
      const grantKey = `${this.currentStoryActId}_node_${index}`;
      if (node && (node as any).grantedItems && onGrantItems && !this.grantedNodeKeys[grantKey]) {
        this.grantedNodeKeys[grantKey] = true;
        onGrantItems((node as any).grantedItems);
      }
    }
    this.notifyFn();
  }

  public advanceMainlineAct(nextActId: string, logMsg?: string) {
    this.mainlineActId = nextActId;
    this.mainlineNodeIndex = 0;
    this.currentStoryActId = nextActId;
    this.currentStoryNodeIndex = 0;
    if (logMsg) this.logSystemEventFn(logMsg, 'story');
  }

  public advanceSidequestAct(completedActId: string, nextActId?: string, logMsg?: string) {
    this.activeSidequestActIds = this.activeSidequestActIds.filter(id => id !== completedActId);
    delete this.questNodeProgress[completedActId];

    if (nextActId) {
      if (!this.activeSidequestActIds.includes(nextActId)) {
        this.activeSidequestActIds.push(nextActId);
      }
      this.questNodeProgress[nextActId] = 0;
      this.currentStoryActId = nextActId;
      this.currentStoryNodeIndex = 0;
    } else {
      // Completed full chain -> return to mainline act
      this.currentStoryActId = this.mainlineActId;
      this.currentStoryNodeIndex = this.mainlineNodeIndex;
    }
    if (logMsg) this.logSystemEventFn(logMsg, 'action');
  }

  public completeAct(actId: string, characterId: string, character?: any) {
    if (!this.completedActs.includes(actId)) this.completedActs.push(actId);

    gameDataRepo.markActCompleted(characterId, actId);

    if (actId === 'act_10000_00') {
      this.currentStoryActId = 'act_10000_01';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('[劇情] 門扉被猛力推開！巴尼神色慌張地闖入醫護所。', 'story');
    } else if (actId === 'act_10000_01') {
      this.currentStoryActId = 'act_10000_02';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('[任務] 前往公會酒館，與多多羅見面。', 'story');
    } else if (actId === 'act_10000_02') {
      this.currentStoryActId = 'act_10000_03';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('[任務] 前往下城區鍛造鋪，佛卡似乎有事情要找你。', 'story');
    } else if (actId === 'act_10000_03') {
      this.currentStoryActId = 'act_10000_04';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('[任務] 樂美聽說你失去了所有力量，希望你去訓練場一趟。', 'story');
    } else if (actId === 'act_10000_04') {
      this.currentStoryActId = 'act_10000_05';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('前往下城區道具店拜訪泰納。', 'story');
    } else if (actId === 'act_10000_05') {
      this.currentStoryActId = 'act_10000_06';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('[任務] 前往公會酒館，結識休整中的四人冒險者小隊。', 'story');
    } else if (actId === 'act_10000_06') {
      if (character) {
        character.silver = (character.silver || 0) + 500;
        character.exp = (character.exp || 0) + 100;
        character.reputation = (character.reputation || 0) + 5;
      }
      this.currentStoryActId = 'act_10010_01';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('[系統] 序章已完成！獲得 銀幣 500、經驗 100 EXP、聲望 5，第一章主線已開啟。', 'story');
    } else if (actId === 'act_10010_01') {
      this.currentStoryActId = 'act_10010_02';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10010_02') {
      this.currentStoryActId = 'act_10010_03';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10010_03') {
      this.currentStoryActId = 'act_10010_04';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10010_04') {
      this.currentStoryActId = 'act_10010_05';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10010_05') {
      this.currentStoryActId = 'act_10010_06';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10010_06') {
      if (character) {
        character.silver = (character.silver || 0) + 1200;
        character.exp = (character.exp || 0) + 500;
      }
      if (this.completedActs.includes('act_10020_07')) {
        this.currentStoryActId = 'act_10030_01';
        this.currentStoryNodeIndex = 0;
        this.logSystemEventFn('雙據點已開通！穆姆修女在聖所出現了新的委託。', 'story');
      }
    } else if (actId === 'act_10020_01') {
      this.currentStoryActId = 'act_10020_02';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10020_02') {
      this.currentStoryActId = 'act_10020_03';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10020_03') {
      this.currentStoryActId = 'act_10020_04';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10020_04') {
      this.currentStoryActId = 'act_10020_05';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10020_05') {
      this.currentStoryActId = 'act_10020_06';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10020_06') {
      this.currentStoryActId = 'act_10020_07';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10020_07') {
      if (character) {
        character.silver = (character.silver || 0) + 1200;
        character.exp = (character.exp || 0) + 500;
      }
      if (this.completedActs.includes('act_10010_06')) {
        this.currentStoryActId = 'act_10030_01';
        this.currentStoryNodeIndex = 0;
        this.logSystemEventFn('雙據點已開通！穆姆修女在聖所出現了新的委託。', 'story');
      }
    } else if (actId === 'act_10030_01') {
      this.currentStoryActId = 'act_10030_02';
      this.currentStoryNodeIndex = 0;
    } else if (actId === 'act_10102_01') {
      this.advanceSidequestAct('act_10102_01', 'act_10102_02', '前往醫護所向貝加求取解酒藥。');
    } else if (actId === 'act_10102_02') {
      this.advanceSidequestAct('act_10102_02', 'act_10102_03', '攜帶特製解酒劑返回聖所探望穆姆修女。');
    } else if (actId === 'act_10102_03') {
      this.advanceSidequestAct('act_10102_03', 'act_10102_04', '前往醫護所向貝加回報狀況。');
    } else if (actId === 'act_10102_04') {
      if (character) {
        if (!character.flags) character.flags = {};
        character.flags.mumu_training_unlocked = true;
        character.flags.NPC_5013_TRAINING_UNLOCKED = true;
      }
      this.advanceSidequestAct('act_10102_04', undefined, '穆姆修女已解鎖神聖支援進階技能教學！');
    } else if (actId === 'act_10103_01') {
      this.advanceSidequestAct('act_10103_01', 'act_10103_02', '加加萊向你展示了親手繪製的野戰肩帶圖紙。');
    } else if (actId === 'act_10103_02') {
      this.advanceSidequestAct('act_10103_02', 'act_10103_03', '前往佛卡鍛造鋪，協助加加萊親手打製野戰肩帶。');
    } else if (actId === 'act_10103_03') {
      this.advanceSidequestAct('act_10103_03', 'act_10103_04', '佐咪踹開鐵匠鋪大門，目擊加加萊的週年驚喜！');
    } else if (actId === 'act_10103_04') {
      if (character) {
        if (!character.flags) character.flags = {};
        character.flags.gagarai_zomi_harmonious = true;
        character.flags.foca_forge_armor_unlocked = true;
        character.flags.NPC_5011_5009_HARMONIOUS = true;
        character.flags.NPC_5005_FORGE_ARMOR_UNLOCKED = true;
        character.silver = (character.silver || 0) + 300;
        character.exp = (character.exp || 0) + 150;
      }
      this.advanceSidequestAct('act_10103_04', undefined, '完成支線【日常的風景】！獲得 300 銀幣、150 經驗值與 [野戰肩帶設計圖紙]，解鎖佛卡【防具鑄造】！');
    } else if (actId === 'act_10104_01') {
      this.advanceSidequestAct('act_10104_01', 'act_10104_02', '佛卡瘋狂折疊鍛打消耗殆盡，陷入筋肉飢餓。');
    } else if (actId === 'act_10104_02') {
      this.advanceSidequestAct('act_10104_02', 'act_10104_03', '前往公會酒館廚房，請泰納幫忙烹製大餐。');
    } else if (actId === 'act_10104_03') {
      this.advanceSidequestAct('act_10104_03', 'act_10104_04', '[巨大漢堡排] 製作成功！');
    } else if (actId === 'act_10104_04') {
      if (character) {
        if (!character.flags) character.flags = {};
        character.flags.hundredfold_forging_attempted = true;
        character.flags.foca_muscle_awakened = true;
        character.flags.NPC_5005_HUNDREDFOLD_FORGING_ATTEMPTED = true;
        character.flags.NPC_5005_MUSCLE_AWAKENED = true;
        character.silver = (character.silver || 0) + 1500;
        character.exp = (character.exp || 0) + 800;
      }
      this.advanceSidequestAct('act_10104_04', undefined, '完成支線【肌肉百鍛成鋼！】！獲得 1,500 銀幣與 800 經驗值！');
    } else if (actId === 'act_10105_01') {
      this.advanceSidequestAct('act_10105_01', 'act_10105_02', '護衛隊抵達沙漠枯木交界處，藥草師致謝離去。');
    } else if (actId === 'act_10105_02') {
      this.advanceSidequestAct('act_10105_02', 'act_10105_03', '返回訓練場向凱德拉覆命，卻被巴尼請至公會酒館。');
    } else if (actId === 'act_10105_03') {
      this.advanceSidequestAct('act_10105_03', 'act_10105_04', '多多羅揭開藥草師身分，吩咐將公會立場轉達凱德拉。');
    } else if (actId === 'act_10105_04') {
      if (character) {
        if (!character.flags) character.flags = {};
        character.flags.kaidra_magic_unlocked = true;
        character.flags.NPC_5008_MAGIC_UNLOCKED = true;
        character.silver = (character.silver || 0) + 1000;
        character.exp = (character.exp || 0) + 600;
      }
      this.advanceSidequestAct('act_10105_04', undefined, '完成支線【凝視深處】！獲得 1,000 銀幣、600 經驗值，解鎖凱德拉第二階元素法術研習！');
    } else if (actId === 'act_10101_01') {
      this.advanceSidequestAct('act_10101_01', 'act_10101_02', '前往暗渠探索，追查昆比的行蹤。');
    } else if (actId === 'act_10101_02') {
      this.advanceSidequestAct('act_10101_02', 'act_10101_03', '深入暗渠據點，與克門答對質。');
    } else if (actId === 'act_10101_03') {
      gameDataRepo.sendMailToCharacter(characterId, 'ML00002');
      this.advanceSidequestAct('act_10101_03', 'act_10101_04', '收到沙奈派人送來的請柬。');
    } else if (actId === 'act_10101_04') {
      this.advanceSidequestAct('act_10101_04', 'act_10101_05', '前往貴族宅邸與沙奈面談。');
    } else if (actId === 'act_10101_05') {
      this.advanceSidequestAct('act_10101_05', 'act_10101_06', '前往鍛造鋪向佛卡借取短刀。');
    } else if (actId === 'act_10101_07') {
      this.advanceSidequestAct('act_10101_07');
    } else if (actId === 'act_10107_01') {
      this.advanceSidequestAct('act_10107_01', 'act_10107_02', '衛兵隊長請你協助收集加固軍械所需的物資。');
    } else if (actId === 'act_10107_02') {
      this.advanceSidequestAct('act_10107_02', 'act_10107_03', '佛卡開始加固軍械，請協助護送軍械車隊至哨所。');
    } else if (actId === 'act_10107_03') {
      this.advanceSidequestAct('act_10107_03', 'act_10107_04', '軍械車隊抵達平原哨所並完成驗收。');
    } else if (actId === 'act_10107_04') {
      if (character && !character.flags?.guard_supply_completed) {
        if (!character.flags) character.flags = {};
        character.flags.foca_advanced_armor_unlocked = true;
        character.flags.guard_supply_completed = true;
        character.silver = (character.silver || 0) + 1500;
        character.exp = (character.exp || 0) + 600;
        character.reputation = (character.reputation || 0) + 30;
      }
      this.advanceSidequestAct('act_10107_04', undefined, '完成支線【邊境巡防軍需】！獲得 1500 銀幣、600 經驗值、30 聲望，解鎖進階防具目錄！');
    }

    this.logSystemEventFn(`完成章節任務 [${actId}]。`, 'story');
    this.notifyFn();
  }

  public handleStoryChoice(
    actionValue: string,
    character: any,
    sendMailFn?: (mailId: string) => void,
    _grantRewardFn?: (silver: number, rep: number) => void,
    inventoryOps?: {
      grantItem?: (itemId: string, qty?: number) => void;
      removeItem?: (itemId: string) => void;
      hasItem?: (itemId: string) => boolean;
      getItemQty?: (itemId: string) => number;
      removeItemQty?: (itemId: string, count: number) => boolean;
      learnSkill?: (skillId: string) => void;
    }
  ) {
    const res = executeStoryChoice(actionValue, character, {
      currentActId: this.currentStoryActId,
      completedActs: this.completedActs,
      currentNodeIndex: this.currentStoryNodeIndex
    });

    if (res.applied) {
      if (actionValue.startsWith('SK') || actionValue.startsWith('sk_') || actionValue.startsWith('skill_')) {
        inventoryOps?.learnSkill?.(actionValue);
      }
      if (res.completedActIds) {
        for (const cid of res.completedActIds) {
          this.completeAct(cid, character?.id, character);
        }
      }
      if (res.nextActId) this.currentStoryActId = res.nextActId;
      if (res.nextNodeIndex !== undefined) this.currentStoryNodeIndex = res.nextNodeIndex;
      if (res.sendMailId && sendMailFn) sendMailFn(res.sendMailId);
    }

    if (res.message) {
      this.logSystemEventFn(res.message, res.logCategory || 'story');
    }
    this.notifyFn();
  }

  public reset() {
    this.currentStoryActId = 'act_10000_00';
    this.currentStoryNodeIndex = 0;
    this.completedActs = [];
    this.grantedNodeKeys = {};
    this.isStoryModeActive = true;
  }
}
