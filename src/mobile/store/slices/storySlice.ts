import { MasterQuestAct, SEEDED_QUEST_ACTS } from '../../../server/db/gameData';
import { gameDataRepo } from '../../../server/db/repository';
import { VNStoryEngine } from '../../../domain/story/vnStoryEngine';
import { evaluateTeynaHerbReward } from '../../../domain/quest/teynaHerbReward';
import { evaluateQuinbyCloakClue } from '../../../domain/quest/quinbyCloakClue';
import { evaluateGermienDuelResult } from '../../../domain/quest/germienDuelSettlement';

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
      this.advanceSidequestAct('act_10105_01', 'act_10105_02', '護衛隊抵達沙漠中心，藥草師致謝離去。');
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
      this.advanceSidequestAct('act_10101_02', 'act_10101_03', '深入暗渠據點，與柯門塔對質。');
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
      if (character) {
        if (!character.flags) character.flags = {};
        character.flags.foca_advanced_armor_unlocked = true;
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
    grantRewardFn?: (silver: number, rep: number) => void,
    inventoryOps?: {
      grantItem?: (itemId: string, qty?: number) => void;
      removeItem?: (itemId: string) => void;
      hasItem?: (itemId: string) => boolean;
      getItemQty?: (itemId: string) => number;
      removeItemQty?: (itemId: string, count: number) => boolean;
      learnSkill?: (skillId: string) => void;
    }
  ) {
    if (character && !character.flags) {
      character.flags = {};
    }

    if (actionValue === 'borrow_strange_knife') {
      if ((character.silver || 0) >= 5000) {
        character.silver -= 5000;
        character.flags.foca_knife_deposit_paid = true;
        if (inventoryOps?.grantItem) inventoryOps.grantItem('WP02901');
        if (!this.completedActs.includes('act_10101_06')) {
          this.completedActs.push('act_10101_06');
        }
        this.currentStoryActId = 'act_10101_07';
        this.currentStoryNodeIndex = 0;
        this.logSystemEventFn('交付 5,000 銀幣押金，借得 [形狀奇怪的刀]。前往暗巷！', 'story');
      } else {
        this.logSystemEventFn('[任務] 借出 奇怪形狀的刀 需要支付 銀幣 5,000。', 'story');
      }
    } else if (actionValue === 'barbary_branch_give_knife') {
      if (inventoryOps?.removeItem) inventoryOps.removeItem('WP02901');
      character.flags.barbary_branch_give_knife = true;
      character.flags.pigeon_hideout_unlocked = true;
      character.flags.pigeon_hideout_closed = false;
      if (!this.completedActs.includes('act_10101_07')) this.completedActs.push('act_10101_07');
      this.currentStoryActId = 'act_10101_08a';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('短刀被昆比奪走。解鎖 [皮皮幫據點] 與昆比盜賊全套訓練！', 'action');
    } else if (actionValue === 'barbary_branch_fight_quinby') {
      this.currentStoryNodeIndex = 1;
      this.logSystemEventFn('擊退了昆比的偷襲！逼問出皮皮幫秘密巢穴位置。', 'story');
    } else if (actionValue === 'barbary_branch_go_hideout') {
      if (inventoryOps?.removeItem) inventoryOps.removeItem('WP02901');
      character.flags.barbary_branch_hideout = true;
      character.flags.pigeon_hideout_unlocked = true;
      character.flags.pigeon_hideout_closed = false;
      if (!this.completedActs.includes('act_10101_07')) this.completedActs.push('act_10101_07');
      this.currentStoryActId = 'act_10101_08a';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('前往皮皮幫據點見柯門塔，短刀被收繳。解鎖 [皮皮幫據點] 與昆比盜賊訓練！', 'action');
    } else if (actionValue === 'barbary_branch_return_mansion') {
      character.flags.barbary_branch_noble = true;
      character.flags.germien_training_unlocked = true;
      character.flags.pigeon_hideout_closed = true;
      character.silver = (character.silver || 0) + 5000;
      if (inventoryOps?.learnSkill) inventoryOps.learnSkill('SK20108');
      if (!this.completedActs.includes('act_10101_07')) this.completedActs.push('act_10101_07');
      this.currentStoryActId = 'act_10101_08b';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('短刀借沙奈鑑賞後歸還。獲得 5,000 銀幣賞金與技能 [忠誠]，解鎖傑米恩騎士訓練！皮皮幫據點暫時關閉。', 'action');
    } else if (actionValue === 'foca_refund_knife_deposit') {
      if (inventoryOps?.hasItem && inventoryOps.hasItem('WP02901') && character.flags.foca_knife_deposit_paid) {
        if (inventoryOps.removeItem) inventoryOps.removeItem('WP02901');
        character.silver = (character.silver || 0) + 5000;
        character.flags.foca_knife_deposit_paid = false;
        character.flags.foca_knife_deposit_refunded = true;
        this.logSystemEventFn('將 [形狀奇怪的刀] 歸還佛卡，全額領回 5,000 銀幣押金！', 'action');
      }
    } else if (actionValue === 'mumu_quest_smell') {
      if ((character.reputation || 0) >= 5 && this.completedActs.includes('act_10000_05')) {
        this.currentStoryActId = 'act_10102_01';
        this.currentStoryNodeIndex = 0;
        this.logSystemEventFn('在聖所察覺異樣的濃烈酒氣……', 'story');
      }
    } else if (actionValue === 'mumu_beja_excuse' || actionValue === 'mumu_beja_blame_friend') {
      this.currentStoryNodeIndex = 1;
      this.logSystemEventFn('貝加要求準備解酒材料：蟻酸、黏液球、生命藥劑、湖畔草。', 'story');
    } else if (actionValue === 'deliver_sobering_materials') {
      const needed = ['MT41005', 'MT41004', 'CS11001', 'MT21005'];
      const hasAll = inventoryOps?.hasItem ? needed.every(id => inventoryOps.hasItem!(id)) : false;
      if (hasAll) {
        needed.forEach(id => inventoryOps?.removeItem?.(id));
        if (inventoryOps?.grantItem) inventoryOps.grantItem('CS11007');
        this.completeAct('act_10102_02', character.id);
        this.logSystemEventFn('[特製解酒劑] 製作成功！', 'story');
      } else {
        const missing = [
          { name: '蟻酸', required: 1, current: inventoryOps?.hasItem?.('MT41005') ? 1 : 0 },
          { name: '黏液球', required: 1, current: inventoryOps?.hasItem?.('MT41004') ? 1 : 0 },
          { name: '生命藥劑', required: 1, current: inventoryOps?.hasItem?.('CS11001') ? 1 : 0 },
          { name: '湖畔草', required: 1, current: inventoryOps?.hasItem?.('MT21005') ? 1 : 0 },
        ];
        this.logSystemEventFn(formatShortageMessage(missing), 'action');
      }
    } else if (actionValue === 'couple_quest_start') {
      this.completeAct('act_10103_01', character.id, character);
    } else if (actionValue === 'deliver_couple_materials') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      const leatherCount = getQty('MT31005');
      const metalCount = getQty('MT11004');
      const acidCount = getQty('MT41005');

      if (leatherCount >= 30 && metalCount >= 30 && acidCount >= 10) {
        inventoryOps?.removeItemQty?.('MT31005', 30);
        inventoryOps?.removeItemQty?.('MT11004', 30);
        inventoryOps?.removeItemQty?.('MT41005', 10);
        this.completeAct('act_10103_02', character.id, character);
        this.logSystemEventFn('前往鍛造鋪找佛卡借用火爐。', 'story');
      } else {
        const missing = [
          { name: '硬皮', required: 30, current: leatherCount },
          { name: '金屬廢料', required: 30, current: metalCount },
          { name: '蟻酸', required: 10, current: acidCount },
        ];
        this.logSystemEventFn(formatShortageMessage(missing), 'action');
      }
    } else if (actionValue === 'deliver_bandolier_to_zomi') {
      this.completeAct('act_10103_03', character.id, character);
    } else if (actionValue === 'foca_craft_bandolier') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      const hasBlueprint = inventoryOps?.hasItem ? inventoryOps.hasItem('MT81001') : false;
      const leatherCount = getQty('MT31005');
      const metalCount = getQty('MT11004');
      const acidCount = getQty('MT41005');

      if (hasBlueprint && leatherCount >= 10 && metalCount >= 10 && acidCount >= 5) {
        if (inventoryOps?.removeItemQty) {
          inventoryOps.removeItemQty('MT81001', 1);
        } else {
          inventoryOps?.removeItem?.('MT81001');
        }
        inventoryOps?.removeItemQty?.('MT31005', 10);
        inventoryOps?.removeItemQty?.('MT11004', 10);
        inventoryOps?.removeItemQty?.('MT41005', 5);
        inventoryOps?.grantItem?.('AR12101', 1);
        this.logSystemEventFn('[野戰肩帶] 製作成功！', 'action');
      } else {
        const missing = [
          { name: '野戰肩帶設計圖紙', required: 1, current: hasBlueprint ? 1 : 0 },
          { name: '硬皮', required: 10, current: leatherCount },
          { name: '金屬廢料', required: 10, current: metalCount },
          { name: '蟻酸', required: 5, current: acidCount },
        ];
        this.logSystemEventFn(formatShortageMessage(missing), 'action');
      }
    } else if (actionValue === 'foca_quest_start') {
      this.currentStoryActId = 'act_10104_01';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('佛卡嘗試突破七十層折疊鍛造。', 'action');
    } else if (actionValue === 'deliver_foca_ore_materials') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      const oreCount = getQty('MT11001');
      const metalCount = getQty('MT11004');

      if (oreCount >= 50 && metalCount >= 50) {
        inventoryOps?.removeItemQty?.('MT11001', 50);
        inventoryOps?.removeItemQty?.('MT11004', 50);
        this.completeAct('act_10104_01', character.id, character);
        this.logSystemEventFn('佛卡開始折疊鍛打。', 'story');
      } else {
        const missing = [
          { name: '黑鐵礦石', required: 50, current: oreCount },
          { name: '金屬廢料', required: 50, current: metalCount },
        ];
        this.logSystemEventFn(formatShortageMessage(missing), 'action');
      }
    } else if (actionValue === 'deliver_foca_food_materials') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      const meatCount = getQty('MT31006');
      const tuberCount = getQty('MT21011');

      if (meatCount >= 50 && tuberCount >= 50) {
        inventoryOps?.removeItemQty?.('MT31006', 50);
        inventoryOps?.removeItemQty?.('MT21011', 50);
        this.completeAct('act_10104_02', character.id, character);
        this.logSystemEventFn('前往道具店找泰納。', 'story');
      } else {
        const missing = [
          { name: '野獸精肉', required: 50, current: meatCount },
          { name: '高能塊莖', required: 50, current: tuberCount },
        ];
        this.logSystemEventFn(formatShortageMessage(missing), 'action');
      }
    } else if (actionValue === 'foca_ask_barney_powder') {
      inventoryOps?.grantItem?.('MT91001', 1);
      this.currentStoryNodeIndex = 1;
      this.logSystemEventFn('前往醫護所請貝加查驗劑量。', 'story');
    } else if (actionValue === 'foca_beja_check_powder') {
      inventoryOps?.removeItem?.('MT91001');
      inventoryOps?.grantItem?.('MT91003', 1);
      this.currentStoryNodeIndex = 2;
      this.logSystemEventFn('貝加確認劑量無虞。', 'story');
    } else if (actionValue === 'foca_cook_muscle_feast') {
      inventoryOps?.removeItem?.('MT91003');
      inventoryOps?.grantItem?.('CS22001', 1);
      this.completeAct('act_10104_03', character.id, character);
      this.logSystemEventFn('[巨大漢堡排] 製作成功！', 'story');
    } else if (actionValue === 'foca_feed_feast') {
      inventoryOps?.removeItem?.('CS22001');
      this.completeAct('act_10104_04', character.id, character);
      this.logSystemEventFn('佛卡恢復體力。', 'story');
    } else if (actionValue === 'kaidra_quest_start') {
      this.completeAct('act_10105_01', character.id, character);
    } else if (actionValue === 'kaidra_report_desert') {
      this.completeAct('act_10105_02', character.id, character);
    } else if (actionValue === 'kaidra_choice_pee' || actionValue === 'kaidra_choice_belly') {
      this.logSystemEventFn('多多羅認可你的回報。', 'story');
      this.completeAct('act_10105_03', character.id, character);
    } else if (actionValue === 'kaidra_choice_blame_kaidra') {
      this.logSystemEventFn('多多羅要求你保守秘密。', 'story');
      this.completeAct('act_10105_03', character.id, character);
    } else if (actionValue === 'kaidra_choice_opened_note') {
      if (character.flags?.opened_herbalist_note) {
        character.reputation = (character.reputation || 0) + 10;
        this.logSystemEventFn('多多羅收下古祭壇情報，聲望 +10。', 'story');
      }
      this.completeAct('act_10105_03', character.id, character);
    } else if (actionValue === 'stir_answer_call') {
      if (character) {
        character.stirSecretKey = true;
        character.flags = { ...(character.flags || {}), stir_awakened_key: true };
      }
      this.currentStoryActId = 'act_10030_03a';
      this.currentStoryNodeIndex = 0;
      if (sendMailFn) sendMailFn('mail_stir_awakening');
      this.logSystemEventFn('解鎖斯提爾秘鑰與專屬論壇板塊。', 'story');
    } else if (actionValue === 'stir_report_totoro') {
      this.currentStoryActId = 'act_10030_03b';
      this.currentStoryNodeIndex = 0;
      if (sendMailFn) sendMailFn('mail_stir_awakening');
      this.logSystemEventFn('將信件交給多多羅。', 'story');
    } else if (actionValue === 'teyna_herb_repeat_handin') {
      const flowerCount = inventoryOps?.getItemQty ? inventoryOps.getItemQty('MT21001') : 0;
      if (flowerCount >= 100) {
        if (inventoryOps?.removeItemQty) {
          inventoryOps.removeItemQty('MT21001', 100);
        } else if (inventoryOps?.removeItem) {
          for (let i = 0; i < 100; i++) inventoryOps.removeItem('MT21001');
        }
        const repeatCount = character.flags.teyna_herb_repeat_count || 0;
        const reward = evaluateTeynaHerbReward(repeatCount);
        character.silver = (character.silver || 0) + reward.silver;
        character.exp = (character.exp || 0) + reward.exp;
        character.reputation = (character.reputation || 0) + reward.rep;
        if (inventoryOps?.grantItem) inventoryOps.grantItem(reward.itemId);
        character.flags.teyna_herb_repeat_count = repeatCount + 1;
        this.completeAct('act_10106_01', character.id);
        this.logSystemEventFn(`獲得 銀幣 ${reward.silver}、經驗 ${reward.exp} EXP、聲望 ${reward.rep}。`, 'action');
      } else {
        this.logSystemEventFn(`[任務] 素材不足：[晨星淚的花] 尚缺 ${100 - flowerCount}`, 'action');
      }
    } else if (actionValue === 'to_act_10107_02') {
      this.currentStoryActId = 'act_10107_02';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'guard_supply_submit_materials') {
      if (!this.completedActs.includes('act_10107_02')) {
        this.completedActs.push('act_10107_02');
      }
      this.currentStoryActId = 'act_10107_03';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('佛卡開始加固衛兵軍械。', 'story');
    } else if (actionValue === 'guard_supply_dispatch_escort') {
      if (!this.completedActs.includes('act_10107_03')) {
        this.completedActs.push('act_10107_03');
      }
      this.currentStoryActId = 'act_10107_04';
      this.currentStoryNodeIndex = 0;
      this.logSystemEventFn('軍械車隊抵達平原哨所並完成驗收。', 'story');
    } else if (actionValue === 'guard_supply_finish') {
      this.completeAct('act_10107_04', character?.id, character);
      this.logSystemEventFn('完成邊境巡防軍需，解鎖進階防具目錄。', 'action');
    } else if (actionValue === 'barbary_dispatch_heist') {
      this.currentStoryActId = 'act_10101_09a';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'to_act_10101_10a') {
      this.currentStoryActId = 'act_10101_10a';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'barbary_clue_green' || actionValue === 'barbary_clue_purple' || actionValue === 'barbary_clue_gray') {
      const color = actionValue === 'barbary_clue_green' ? 'green' : (actionValue === 'barbary_clue_purple' ? 'purple' : 'gray');
      const evalRes = evaluateQuinbyCloakClue(color);
      character.flags.quinby_clue_correct = evalRes.isCorrect;
      if (this.currentStoryActId === 'act_10101_10a') {
        this.currentStoryActId = 'act_10101_11a';
      } else {
        this.currentStoryActId = 'act_10101_12b';
      }
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'barbary_dispatch_duel') {
      this.currentStoryActId = 'act_10101_12a';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'barbary_duel_settle') {
      const duelRes = evaluateGermienDuelResult(true, 1000, 500);
      character.silver = (character.silver || 0) + duelRes.silverReward;
      character.exp = (character.exp || 0) + duelRes.expReward;
      character.flags.barbary_duel_victory = true;
      this.currentStoryActId = duelRes.nextActId;
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'barbary_dispatch_mansion_escort') {
      this.currentStoryActId = 'act_10101_09b';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'to_act_10101_10b') {
      this.currentStoryActId = 'act_10101_10b';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'barbary_open_pigeon_hideout') {
      character.flags.pigeon_hideout_unlocked = true;
      character.flags.pigeon_hideout_closed = false;
      this.currentStoryActId = 'act_10101_11b';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'to_act_10101_13b') {
      this.currentStoryActId = 'act_10101_13b';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'barbary_phase2_finish') {
      character.flags.barbary_necklace_phase2_completed = true;
      if (this.currentStoryActId === 'act_10101_13a') {
        this.completeAct('act_10101_13a', character.id);
      } else {
        this.completeAct('act_10101_13b', character.id);
      }
      this.logSystemEventFn('巴巴利家的項鍊第二階段完結！項鍊去向已獲知，等待北方區域開放。', 'action');
    } else if (actionValue === 'to_act_10112_02') {
      this.completeAct('act_10112_01', character.id, character);
      this.currentStoryActId = 'act_10112_02';
      this.currentStoryNodeIndex = 0;
    } else if (actionValue === 'foca_hundredfold_complete') {
      inventoryOps?.removeItem?.('QT91002');
      character.silver = (character.silver || 0) + 2000;
      character.exp = (character.exp || 0) + 1000;
      character.flags.foca_hundredfold_mastered = true;
      this.completeAct('act_10112_02', character.id, character);
      this.logSystemEventFn('佛卡完成鍛藝突破！獲得 2,000 銀幣、1,000 EXP，解鎖高階名器鍛造！', 'story');
    } else if (actionValue === 'scout_repeat_handin') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      if (getQty('item_forest_wolf_fang') >= 5 && getQty('item_rough_leather') >= 3) {
        inventoryOps?.removeItemQty?.('item_forest_wolf_fang', 5);
        inventoryOps?.removeItemQty?.('item_rough_leather', 3);
        character.silver = (character.silver || 0) + 400;
        character.exp = (character.exp || 0) + 150;
        inventoryOps?.grantItem?.('MT51001', 1);
        this.completeAct('act_10108_01', character.id, character);
      }
    } else if (actionValue === 'caregiver_repeat_handin') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      if (getQty('MT21003') >= 5 && getQty('CS11004') >= 3) {
        inventoryOps?.removeItemQty?.('MT21003', 5);
        inventoryOps?.removeItemQty?.('CS11004', 3);
        character.silver = (character.silver || 0) + 350;
        character.exp = (character.exp || 0) + 120;
        inventoryOps?.grantItem?.('MT51001', 1);
        this.completeAct('act_10109_01', character.id, character);
      }
    } else if (actionValue === 'foreman_repeat_handin') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      if (getQty('MT21001') >= 5 && getQty('MT11002') >= 5 && getQty('MT11001') >= 3) {
        inventoryOps?.removeItemQty?.('MT21001', 5);
        inventoryOps?.removeItemQty?.('MT11002', 5);
        inventoryOps?.removeItemQty?.('MT11001', 3);
        character.silver = (character.silver || 0) + 450;
        character.exp = (character.exp || 0) + 160;
        inventoryOps?.grantItem?.('MT51001', 1);
        this.completeAct('act_10110_01', character.id, character);
      }
    } else if (actionValue === 'attendant_repeat_handin') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      if (getQty('MT21004') >= 3 && getQty('MT41004') >= 3) {
        inventoryOps?.removeItemQty?.('MT21004', 3);
        inventoryOps?.removeItemQty?.('MT41004', 3);
        character.silver = (character.silver || 0) + 400;
        character.exp = (character.exp || 0) + 150;
        inventoryOps?.grantItem?.('MT51001', 1);
        this.completeAct('act_10111_01', character.id, character);
      }
    } else if (actionValue === 'ql20116_stance_restoration' || actionValue === 'ql20116_stance_kingdom') {
      character.flags.stance_ql20116 = actionValue === 'ql20116_stance_restoration' ? 'RESTORATION' : 'KINGDOM';
      this.currentStoryNodeIndex = 1;
      this.logSystemEventFn(`已記錄立場：[${character.flags.stance_ql20116}]。`, 'story');
    } else if (actionValue === 'ql20117_stance_restoration' || actionValue === 'ql20117_stance_kingdom') {
      character.flags.stance_ql20117 = actionValue === 'ql20117_stance_restoration' ? 'RESTORATION' : 'KINGDOM';
      this.currentStoryNodeIndex = 1;
      this.logSystemEventFn(`已記錄立場：[${character.flags.stance_ql20117}]。`, 'story');
    } else if (actionValue === 'ql20118_stance_restoration' || actionValue === 'ql20118_stance_kingdom') {
      character.flags.stance_ql20118 = actionValue === 'ql20118_stance_restoration' ? 'RESTORATION' : 'KINGDOM';
      this.currentStoryNodeIndex = 1;
      this.logSystemEventFn(`已記錄立場：[${character.flags.stance_ql20118}]。`, 'story');
    } else if (actionValue.startsWith('ql20108_track_') || actionValue.startsWith('ql20109_track_') || actionValue.startsWith('ql20110_track_') || actionValue.startsWith('ql20111_track_') || actionValue.startsWith('ql20112_track_') || actionValue.startsWith('ql20113_track_') || actionValue.startsWith('ql20114_track_') || actionValue.startsWith('ql20115_track_') || actionValue.startsWith('ql20116_track_') || actionValue.startsWith('ql20117_track_') || actionValue.startsWith('ql20118_track_')) {
      const TRACK_MAP: Record<string, { type: 'skill' | 'item'; id: string; silver: number; exp: number; rep: number }> = {
        ql20108_track_a_skill_disassemble: { type: 'skill', id: 'SK40206', silver: 1000, exp: 500, rep: 15 },
        ql20108_track_a_skill_beast: { type: 'skill', id: 'SK10208', silver: 1000, exp: 500, rep: 15 },
        ql20108_track_b_blueprint_goggles: { type: 'item', id: 'MT81004', silver: 1000, exp: 500, rep: 15 },
        ql20109_track_a_skill_herb: { type: 'skill', id: 'SK60002', silver: 1000, exp: 500, rep: 15 },
        ql20109_track_a_skill_fieldprep: { type: 'skill', id: 'SK30206', silver: 1000, exp: 500, rep: 15 },
        ql20109_track_a_skill_flame: { type: 'skill', id: 'SK10213', silver: 1000, exp: 500, rep: 15 },
        ql20109_track_b_blueprint_pouch: { type: 'item', id: 'MT81005', silver: 1000, exp: 500, rep: 15 },
        ql20110_track_a_skill_heavyfoot: { type: 'skill', id: 'SK60003', silver: 1000, exp: 500, rep: 15 },
        ql20110_track_a_skill_repair: { type: 'skill', id: 'SK50208', silver: 1000, exp: 500, rep: 15 },
        ql20110_track_a_skill_breakershell: { type: 'skill', id: 'SK50209', silver: 1000, exp: 500, rep: 15 },
        ql20110_track_b_blueprint_belt: { type: 'item', id: 'MT81006', silver: 1000, exp: 500, rep: 15 },
        ql20111_track_a_skill_requiem: { type: 'skill', id: 'SK70208', silver: 1000, exp: 500, rep: 15 },
        ql20111_track_b_blueprint_bell: { type: 'item', id: 'MT81007', silver: 1000, exp: 500, rep: 15 },
        ql20112_track_a_skill_dualwield: { type: 'skill', id: 'SK60001', silver: 1500, exp: 600, rep: 20 },
        ql20112_track_a_skill_hammer: { type: 'skill', id: 'SK50207', silver: 1500, exp: 600, rep: 20 },
        ql20112_track_b_blueprint_hammer: { type: 'item', id: 'MT81002', silver: 1500, exp: 600, rep: 20 },
        ql20112_track_b_blueprint_dagger: { type: 'item', id: 'MT81003', silver: 1500, exp: 600, rep: 20 },
        ql20113_track_a_skill_guard: { type: 'skill', id: 'SK20208', silver: 1200, exp: 500, rep: 15 },
        ql20113_track_a_skill_scale: { type: 'skill', id: 'SK10209', silver: 1200, exp: 500, rep: 15 },
        ql20113_track_b_blueprint_cloak: { type: 'item', id: 'MT81008', silver: 1200, exp: 500, rep: 15 },
        ql20114_track_a_skill_reap: { type: 'skill', id: 'SK10210', silver: 1200, exp: 500, rep: 15 },
        ql20114_track_b_blueprint_bracer: { type: 'item', id: 'MT81009', silver: 1200, exp: 500, rep: 15 },
        ql20115_track_a_skill_spear: { type: 'skill', id: 'SK10211', silver: 1500, exp: 600, rep: 20 },
        ql20115_track_a_skill_palm: { type: 'skill', id: 'SK10212', silver: 1500, exp: 600, rep: 20 },
        ql20115_track_b_blueprint_shield: { type: 'item', id: 'MT81010', silver: 1500, exp: 600, rep: 20 },
        ql20116_track_a_skill_shadow: { type: 'skill', id: 'SK10214', silver: 1500, exp: 600, rep: 20 },
        ql20116_track_a_skill_intuition: { type: 'skill', id: 'SK60004', silver: 1500, exp: 600, rep: 20 },
        ql20116_track_b_blueprint_mask: { type: 'item', id: 'MT81011', silver: 1500, exp: 600, rep: 20 },
        ql20117_track_a_skill_smashmech: { type: 'skill', id: 'SK50210', silver: 1500, exp: 600, rep: 20 },
        ql20117_track_b_blueprint_ring: { type: 'item', id: 'MT81012', silver: 1500, exp: 600, rep: 20 },
        ql20118_track_a_skill_burst: { type: 'skill', id: 'SK70209', silver: 1500, exp: 600, rep: 20 },
        ql20118_track_a_skill_conserve: { type: 'skill', id: 'SK60005', silver: 1500, exp: 600, rep: 20 },
        ql20118_track_b_blueprint_robe: { type: 'item', id: 'MT81013', silver: 1500, exp: 600, rep: 20 }
      };
      const reward = TRACK_MAP[actionValue];
      if (reward) {
        if (reward.type === 'skill') {
          if (inventoryOps?.learnSkill) {
            inventoryOps.learnSkill(reward.id);
          } else if (Array.isArray(character.skills)) {
            if (!character.skills.includes(reward.id)) character.skills.push(reward.id);
          } else {
            if (!character.skills) character.skills = {};
            character.skills[reward.id] = 1;
          }
        } else {
          if (inventoryOps?.grantItem) {
            inventoryOps.grantItem(reward.id);
          } else if (Array.isArray(character.inventory)) {
            character.inventory.push({ id: reward.id, quantity: 1, name: reward.id });
          }
        }
        character.silver = (character.silver || 0) + reward.silver;
        character.exp = (character.exp || 0) + reward.exp;
        character.reputation = (character.reputation || 0) + reward.rep;
        this.completeAct(this.currentStoryActId, character.id, character);
        this.logSystemEventFn(`完成支線任務！獲得 銀幣 ${reward.silver}、經驗 ${reward.exp} EXP、聲望 ${reward.rep}。`, 'action');
      }
    } else if (actionValue === 'oasis_repeat_handin') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      if (getQty('MT41001') >= 5 && getQty('item_scorpion_venom_gland') >= 3) {
        inventoryOps?.removeItemQty?.('MT41001', 5);
        inventoryOps?.removeItemQty?.('item_scorpion_venom_gland', 3);
        character.silver = (character.silver || 0) + 600;
        character.exp = (character.exp || 0) + 250;
        inventoryOps?.grantItem?.('CS11005', 2);
        this.completeAct('act_10113_01', character.id, character);
      }
    } else if (actionValue === 'forest_repeat_handin') {
      const getQty = (id: string) => inventoryOps?.getItemQty ? inventoryOps.getItemQty(id) : 0;
      if (getQty('item_forest_wolf_fang') >= 5 && getQty('MT21002') >= 5) {
        inventoryOps?.removeItemQty?.('item_forest_wolf_fang', 5);
        inventoryOps?.removeItemQty?.('MT21002', 5);
        character.silver = (character.silver || 0) + 650;
        character.exp = (character.exp || 0) + 280;
        inventoryOps?.grantItem?.('MT52001', 1);
        this.completeAct('act_10114_01', character.id, character);
      }
    } else if (typeof actionValue === 'string' && (actionValue.startsWith('SK') || actionValue.startsWith('sk_') || actionValue.startsWith('skill_'))) {
      if (inventoryOps?.learnSkill) {
        inventoryOps.learnSkill(actionValue);
      }
      this.currentStoryNodeIndex += 1;
      this.logSystemEventFn(`習得戰術技能 [${actionValue}]。`, 'menu');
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
