import { IS_ALPHA_TEST } from '../config/gameConfig';
import { MasterFacility, MasterNpcEntry } from '../../data';

export interface NpcActionDescriptor {
  id: string;
  label: string;
  actionType: 'talk' | 'catalog_armor' | 'catalog_weapon' | 'catalog_items' | 'train_skills' | 'story_choice' | 'craft_choice' | 'switch_act' | 'hilulu_tonic' | 'goto_party';
  targetActId?: string;
  choiceId?: string;
  craftId?: string;
}

export interface NpcAffordanceContext {
  character: any | null;
  completedActs: string[];
  isPartyResting: boolean;
  activeSidequestActs?: Record<string, string | null>;
}

export class NpcAffordanceEngine {
  public static getAvailableActions(
    facility: MasterFacility,
    npc: MasterNpcEntry,
    ctx: NpcAffordanceContext
  ): NpcActionDescriptor[] {
    const actions: NpcActionDescriptor[] = [
      {
        id: 'talk',
        label: `與 ${npc.name} 對話`,
        actionType: 'talk'
      }
    ];

    const completedActs = ctx.completedActs || [];
    const isAct05Done = completedActs.includes('act_10000_05');
    const isPrologueDone = isAct05Done;
    const sidequests = ctx.activeSidequestActs || {};

    // 1. Facility Catalogs & Training
    if (isAct05Done) {
      if (facility.id === 'blacksmith' || facility.id === 'forge' || facility.id === 'FC00103') {
        actions.push({
          id: 'catalog_weapon',
          label: '瀏覽武器鍛造目錄',
          actionType: 'catalog_weapon'
        });
        actions.push({
          id: 'catalog_armor',
          label: '瀏覽防具打造目錄',
          actionType: 'catalog_armor'
        });
      }

      if (facility.id === 'item_shop' || facility.id === 'alchemy' || facility.id === 'FC00105') {
        actions.push({
          id: 'catalog_items',
          label: '購買消耗品與道具',
          actionType: 'catalog_items'
        });
      }

      if (facility.id === 'training_ground' || facility.id === 'training' || facility.id === 'sanctuary' || facility.id === 'FC00104' || facility.id === 'FC00108') {
        actions.push({
          id: 'train_skills',
          label: '學習進階技能訓練',
          actionType: 'train_skills'
        });
      }

      if (facility.id === 'tavern' || facility.id === 'guild' || facility.id === 'FC00102') {
        actions.push({
          id: 'goto_party',
          label: '前往冒險者招募看板',
          actionType: 'goto_party'
        });
      }
    }

    // 2. Alpha Test: Hilulu Special Nutrient Tonic
    if (IS_ALPHA_TEST && isPrologueDone && (npc.id === 'hiruru' || npc.id === 'NP05001' || npc.name === '希魯魯') && ctx.isPartyResting) {
      actions.push({
        id: 'hilulu_tonic',
        label: '希魯魯特調營養劑 (100 銀幣)',
        actionType: 'hilulu_tonic'
      });
    }

    // 3. Narrative Story Choices & Sidequests (All require isPrologueDone)
    if (isPrologueDone && (npc.id === 'mumu' || npc.id === 'NP05013' || npc.name === '穆姆' || npc.name === '穆姆修女') && (ctx.character?.reputation || 0) >= 5 && !completedActs.includes('act_10102_01')) {
      actions.push({
        id: 'mumu_smell',
        label: '……好臭？',
        actionType: 'story_choice',
        choiceId: 'mumu_quest_smell'
      });
    }

    if (isPrologueDone && (npc.id === 'mumu' || npc.id === 'NP05013' || npc.name === '穆姆' || npc.name === '穆姆修女')) {
      const activeAct = sidequests['act_side_mumu'];
      if (activeAct) {
        actions.push({
          id: 'mumu_quest_continue',
          label: '繼續任務：神聖的煩惱',
          actionType: 'switch_act',
          targetActId: activeAct
        });
      }
    }

    if (isPrologueDone && (npc.id === 'foca' || npc.id === 'NP05005' || npc.name === '佛卡') && ctx.character?.flags?.foca_forge_armor_unlocked) {
      actions.push({
        id: 'foca_bandolier',
        label: '防具鑄造：野戰肩帶',
        actionType: 'craft_choice',
        craftId: 'foca_craft_bandolier'
      });
    }

    if (isPrologueDone && (npc.id === 'foca' || npc.id === 'NP05005' || npc.name === '佛卡')) {
      const activeAct = sidequests['act_side_foca'];
      if (!completedActs.includes('act_10104_01') && !activeAct) {
        actions.push({
          id: 'foca_quest_start',
          label: '肌肉百鍛成鋼！',
          actionType: 'switch_act',
          targetActId: 'act_10104_01'
        });
      } else if (activeAct) {
        actions.push({
          id: 'foca_quest_continue',
          label: '繼續任務：肌肉百鍛成鋼！',
          actionType: 'switch_act',
          targetActId: activeAct
        });
      }
    }

    if (isPrologueDone && (npc.id === 'kaidra' || npc.id === 'NP05008' || npc.name === '凱德拉')) {
      const activeAct = sidequests['act_side_kaidra'];
      if (!completedActs.includes('act_10105_01') && !activeAct) {
        actions.push({
          id: 'kaidra_quest_start',
          label: '凝視深處',
          actionType: 'switch_act',
          targetActId: 'act_10105_01'
        });
      } else if (activeAct) {
        actions.push({
          id: 'kaidra_quest_continue',
          label: '繼續任務：凝視深處',
          actionType: 'switch_act',
          targetActId: activeAct
        });
      }
    }

    if (isPrologueDone && (npc.id === 'gagarai' || npc.id === 'NP05011' || npc.id === 'zomi' || npc.id === 'NP05009' || npc.name === '加加萊' || npc.name === '佐咪')) {
      const activeAct = sidequests['act_side_couple'];
      if (!completedActs.includes('act_10103_01') && !activeAct) {
        actions.push({
          id: 'couple_quest_start',
          label: '櫃檯上的三八線？',
          actionType: 'switch_act',
          targetActId: 'act_10103_01'
        });
      } else if (activeAct) {
        actions.push({
          id: 'couple_quest_continue',
          label: '繼續任務：日常的風景',
          actionType: 'switch_act',
          targetActId: activeAct
        });
      }
    }

    if (isPrologueDone && (npc.id === 'teyna' || npc.id === 'NP05007' || npc.name === '泰納婆婆' || npc.name === '泰納')) {
      const activeAct = sidequests['act_side_teyna'];
      if (!completedActs.includes('act_10106_01') && !activeAct) {
        actions.push({
          id: 'teyna_quest_start',
          label: '泰納婆婆的草藥蒐集',
          actionType: 'switch_act',
          targetActId: 'act_10106_01'
        });
      } else if (activeAct) {
        actions.push({
          id: 'teyna_quest_continue',
          label: '繼續任務：泰納婆婆的草藥蒐集',
          actionType: 'switch_act',
          targetActId: activeAct
        });
      }
    }

    if (isPrologueDone && (npc.id === 'zomi' || npc.id === 'NP05009' || npc.name === '佐咪')) {
      const activeAct = sidequests['act_side_guard'];
      if (!completedActs.includes('act_10107_01') && !activeAct) {
        actions.push({
          id: 'guard_quest_start',
          label: '城衛兵裝備補給',
          actionType: 'switch_act',
          targetActId: 'act_10107_01'
        });
      } else if (activeAct) {
        actions.push({
          id: 'guard_quest_continue',
          label: '繼續任務：城衛兵裝備補給',
          actionType: 'switch_act',
          targetActId: activeAct
        });
      }
    }

    if (isPrologueDone && (npc.id === 'totoro' || npc.id === 'NP05004' || npc.name === '多多羅')) {
      const activeAct = sidequests['act_side_barbary'];
      if (!completedActs.includes('act_10101_01') && !activeAct) {
        actions.push({
          id: 'barbary_quest_start',
          label: '巴巴利家的項鍊',
          actionType: 'switch_act',
          targetActId: 'act_10101_01'
        });
      } else if (activeAct) {
        actions.push({
          id: 'barbary_quest_continue',
          label: '繼續任務：巴巴利家的項鍊',
          actionType: 'switch_act',
          targetActId: activeAct
        });
      }
    }

    return actions;
  }
}
