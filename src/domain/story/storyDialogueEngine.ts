import { CharacterOrigin } from '../../shared/types/domain';
import { SEEDED_FACILITIES, MasterFacility } from '../../data';

export interface StoryDialogueQuery {
  actId: string;
  facilityId: string;
  npcId?: string;
  origin?: CharacterOrigin;
  completedActs?: string[];
  blackboardContext?: any;
}

export interface StoryDialogueResponse {
  isStory: boolean;
  speakerName: string;
  dialogue: string;
  completeActId?: string;
  grantItems?: string[];
}

export class StoryDialogueEngine {
  public static evaluate(
    query: StoryDialogueQuery,
    facilitiesData: MasterFacility[] = SEEDED_FACILITIES
  ): StoryDialogueResponse {
    const { actId: curAct, npcId, facilityId } = query;

    // 1. Act 00: Infirmary - 希魯魯
    if (curAct === 'act_10000_00' && (facilityId === 'infirmary' || facilityId === 'FC00101' || npcId === 'hiruru' || npcId === 'NP05001')) {
      return {
        isStory: true,
        speakerName: '希魯魯',
        dialogue: '希魯魯：「你醒過來真是太好了！先喝一口暖身甘菊茶～身體已經沒有大礙囉！」'
      };
    }

    // 2. Act 01: Barney in infirmary or Totoro in tavern
    if (curAct === 'act_10000_01') {
      if (facilityId === 'infirmary' || facilityId === 'FC00101' || npcId === 'barney' || npcId === 'NP05003') {
        return {
          isStory: true,
          speakerName: '巴尼',
          dialogue: '巴尼：「多多羅公會長在 [下城區 -> 公會酒館] 等你！快過去找會長吧！衝衝衝！」'
        };
      }
      if (facilityId === 'tavern' || facilityId === 'guild_tavern' || facilityId === 'FC00102' || npcId === 'totoro' || npcId === 'NP05004') {
        return {
          isStory: true,
          speakerName: '多多羅',
          dialogue: '多多羅：「呵呵，你就是巴尼提起的新人吧？老朽在此恭候多時了。請回到故事主線，老朽有要事與你詳談。」'
        };
      }
    }

    // 3. Act 02: Forge - 佛卡
    if (curAct === 'act_10000_02' && (facilityId === 'blacksmith' || facilityId === 'forge' || facilityId === 'FC00103' || npcId === 'foca' || npcId === 'NP05005')) {
      return {
        isStory: true,
        speakerName: '佛卡',
        dialogue: '佛卡：「哎呀～你終於來了！多多羅交代過的事人家都記著呢，快回到故事主線領取你的備用裝備吧～」'
      };
    }

    // 4. Act 03: Training Ground - 樂美
    if (curAct === 'act_10000_03' && (facilityId === 'training_ground' || facilityId === 'training' || facilityId === 'FC00104' || npcId === 'lemei' || npcId === 'NP05006')) {
      return {
        isStory: true,
        speakerName: '樂美教官',
        dialogue: '樂美教官：「小菜鳥，老身等你很久了！站直了，快回主線接受戰術技能啟蒙！」'
      };
    }

    // 5. Act 05: Infirmary - 希魯魯 / Tavern - 巴尼
    if (curAct === 'act_10000_05') {
      if (facilityId === 'infirmary' || facilityId === 'FC00101' || npcId === 'hiruru' || npcId === 'NP05001') {
        return {
          isStory: true,
          speakerName: '希魯魯',
          dialogue: '希魯魯：「呼……傷患都安置妥當了！前輩真可靠～快去 [下城區 -> 公會酒館] 找巴尼回報任務吧！」'
        };
      }
      if (facilityId === 'tavern' || facilityId === 'guild_tavern' || facilityId === 'FC00102' || npcId === 'barney' || npcId === 'NP05003') {
        return {
          isStory: true,
          speakerName: '巴尼',
          dialogue: '巴尼：「救援大獲全勝！快回主線進行屬性加點升級吧！」'
        };
      }
    }

    // Fallback: Specific NPC or Generic Facility Ambient Line
    const fac = facilitiesData.find(f => f.id === facilityId);
    const npc = fac?.npcs?.find(n => n.id === npcId);
    return {
      isStory: false,
      speakerName: npc?.name || fac?.npcName || 'NPC',
      dialogue: npc?.defaultDialogue || fac?.npcResponse || 'NPC 微笑著向你致意。'
    };
  }
}

export type NpcDialogueResponse = any;
