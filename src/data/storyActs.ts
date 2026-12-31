/**
 * Story Acts and Dialogue Nodes Master Seed Data
 */
import { QuestDefinition } from '../domain/quest/types';
import { EventLockDefinition } from '../domain/event/eventLock';

export interface MasterDialogueChoice {
  label: string;
  actionValue?: string;
  nextActId?: string;
  rewardTrack?: 'skill' | 'blueprint';
}

export interface MasterDialogueNode {
  nodeOrder: number;
  speaker: string;
  text: string;
  narrative?: string;
  nodeType?: 'standard' | 'input_name_gender' | 'select_race_origin';
  grantedItems?: string[];
  grantedSkills?: string[];
  choices?: MasterDialogueChoice[];
  eventLock?: EventLockDefinition;
}

export interface MasterQuestAct {
  id: string;
  title: string;
  summary: string;
  nodes: MasterDialogueNode[];
}

// -------------------------------------------------------------
// 1. UNIFIED MAIN QUEST: PROLOGUE 《甦醒 (Awakening)》
// -------------------------------------------------------------
export const MASTER_MAIN_QUEST_AWAKENING: QuestDefinition = {
  id: 'QL10000',
  title: '序章：甦醒',
  category: 'MAIN',
  summary: '在微光搖曳的聖都下城醫務所醒來，失去記憶的冒險者逐步熟悉城鎮、領回裝備並組隊探索。',
  stages: [
    {
      stage: 0,
      stageKey: 'act_10000_00',
      title: '第零節：微光中的甦醒',
      speaker: '希魯魯 & 貝加',
      text: '你在微光搖曳的石造醫務所醒來，貝加護理長引導你回想姓名與血脈源頭。',
      targetFacilityId: 'infirmary',
      targetNpcName: '希魯魯'
    },
    {
      stage: 1,
      stageKey: 'act_10000_01',
      title: '第一節：公會召集令',
      speaker: '巴尼',
      text: '公會職員巴尼闖入醫務所，通知公會長多多羅在公會大廳急召。',
      targetFacilityId: 'tavern',
      targetNpcName: '巴尼 & 多多羅'
    },
    {
      stage: 2,
      stageKey: 'act_10000_02',
      title: '第二節：公會長的囑託',
      speaker: '多多羅',
      text: '多多羅會長揭示聖都局勢，並提醒鍛造鋪的佛卡稍早來公會找你。',
      targetFacilityId: 'blacksmith',
      targetNpcName: '佛卡'
    },
    {
      stage: 3,
      stageKey: 'act_10000_03',
      title: '第三節：裝備歸還與穿戴',
      speaker: '佛卡',
      text: '在鍛造鋪向佛卡領回寄存的備用裝備 [{{item:WP01001}}] 與 [{{item:AR04001}}]，並於物品欄穿戴。',
      targetFacilityId: 'training_ground',
      targetNpcName: '樂美教官'
    },
    {
      stage: 4,
      stageKey: 'act_10000_04',
      title: '第四節：訓練場技能啟蒙',
      speaker: '樂美',
      text: '向樂美教官研習第一招攻擊技能 (強擊/魔彈)，並於技能分頁進行配置。',
      targetFacilityId: 'training_ground',
      targetNpcName: '樂美教官',
      choices: [
        { label: '學習 [強擊](物理重劈打擊)', actionValue: 'SK10101' },
        { label: '學習 [魔彈](魔能遠程射擊)', actionValue: 'SK10401' }
      ]
    },
    {
      stage: 5,
      stageKey: 'act_10000_05',
      title: '第五節：第一次委託',
      speaker: '希魯魯 & 巴尼',
      text: '希魯魯前來請求平原救援護衛，巴尼教學組隊大廳創建隊伍與委託。',
      targetFacilityId: 'tavern',
      targetNpcName: '巴尼 & 希魯魯'
    },
    {
      stage: 6,
      stageKey: 'act_10000_06',
      title: '第六節：酒館的殘席・休整中的小隊',
      speaker: '波波米勒 & 亞德菈',
      text: '前往下城區公會酒館，結識休整中的四人冒險者小隊並學習組隊委託。',
      targetFacilityId: 'tavern',
      targetNpcName: '波波米勒'
    }
  ],
  onCompleteReward: {
    silver: 500,
    exp: 100,
    reputation: 5,
    mailId: 'mail_guild_congrats'
  }
};

export const SEEDED_QUEST_ACTS: MasterQuestAct[] = [
  {
    id: 'act_10000_00',
    title: '第零節：甦醒',
    summary: '在下城醫護所醒來，確認姓名、性別、種族與出身。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '希魯魯',
        text: '先別急著坐起來，把這碗熱茶喝了。你昏倒在城外草地，是我哥加加萊把你背回來的。'
      },
      {
        nodeOrder: 2,
        speaker: '希魯魯',
        text: '這裡是下城區的醫護所。你的手腳都還能動嗎？有沒有哪裡特別痛？'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '腦中一片空白，除了自己的名字，過往的事情完全記不起來。',
        nodeType: 'input_name_gender'
      },
      {
        nodeOrder: 4,
        speaker: '貝加',
        text: '我是醫護所護理長貝加。既然能說話，看著我的手指，回答你的種族和原本的出身。這關係到病歷登記。',
        nodeType: 'select_race_origin'
      },
      {
        nodeOrder: 5,
        speaker: '貝加',
        text: '瞳孔反應正常，脈搏平穩。身體沒大礙了，下床活動前先在旁邊長凳坐著緩緩。'
      }
    ]
  },
  {
    id: 'act_10000_01',
    title: '第一節：公會召集令',
    summary: '巴尼風風火火前來通報，前往公會酒館會晤多多羅會長。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '巴尼',
        text: '醒了嗎醒了嗎？貝加護理長！我剛從酒館一路衝過來只花了一分半——門我好像忘了關算了不管了！你感覺怎樣？能動嗎能動嗎？'
      },
      {
        nodeOrder: 2,
        speaker: '巴尼',
        text: '等等先別動！我看看——兩隻手、兩條腿，腦袋也還在！希魯魯剛跑去酒館說你醒了，我差點把一整盤麥酒扣在客人頭上！你叫什麼來著？算了現在講我也記不住，待會看登記表！'
      },
      {
        nodeOrder: 3,
        speaker: '玩家',
        text: '……我連自己以前是做什麼的都想不起來。'
      },
      {
        nodeOrder: 4,
        speaker: '巴尼',
        text: '失憶？太棒了！我是說——太遺憾了！不過老實說城外撿回來的十個有八個失憶，根本不打緊！以前是幹嘛的不重要，肯接委託幹活就行！'
      },
      {
        nodeOrder: 5,
        speaker: '巴尼',
        text: '對了正事！多多羅會長在酒館等你！糟糕吧台抹布還泡在桶子裡——出了醫護所右轉，街角掛著雙劍招牌那間就是！我先衝回去了快跟上喔！',
        eventLock: {
          id: 'lock_act01_visit_totoro',
          condition: { type: 'TALK_NPC', npcId: 'NP50040', numericNpcId: 5004 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 102, facilityId: 'FC00102', facilityName: '公會酒館', numericNpcId: 5004, npcId: 'NP50040', npcName: '多多羅', tabLink: 'action' },
          promptText: '請前往 [公會酒館] 與 多多羅 對話。'
        }
      }
    ]
  },
  {
    id: 'act_10000_02',
    title: '第二節：公會長的囑託',
    summary: '前往公會酒館會晤多多羅，了解公會運作並前往鍛造鋪領取裝備。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '推開公會酒館大門。室內瀰漫著麥酒與煙草氣味，吧台後的矮胖沼人正低頭核對帳冊。'
      },
      {
        nodeOrder: 2,
        speaker: '多多羅',
        text: '你就是加加萊背回來的那個新人？算盤先停一下。貝加那邊送來的醫療單據我過目了，公會帳面先替你墊了三十二枚銀幣。'
      },
      {
        nodeOrder: 3,
        speaker: '多多羅',
        text: '失憶無所謂，公會不查戶口，只看委託完成率。安迦羅城外的魔物一天比一天躁動，公會需要能拿得起武器的活人，而不是躺在病床上的負債。'
      },
      {
        nodeOrder: 4,
        speaker: '多多羅',
        text: '鍛造鋪的佛卡稍早把你的隨身裝備整修完畢，剛才托人帶話要你過去領取。沿著下城區街道往東走就是 [鍛造鋪]，去見見他吧。',
        eventLock: {
          id: 'lock_act02_visit_foca',
          condition: { type: 'TALK_NPC', npcId: 'NP50050', numericNpcId: 5005 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 103, facilityId: 'FC00103', facilityName: '鍛造鋪', numericNpcId: 5005, npcId: 'NP50050', npcName: '佛卡', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [鍛造鋪] 與 佛卡 對話。'
        }
      }
    ]
  },
  {
    id: 'act_10000_03',
    title: '第三節：備用裝備與穿戴',
    summary: '在鍛造鋪向佛卡領回整修好的裝備，並於裝備欄進行穿戴。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '走進鍛造鋪。爐火將室內烤得滾燙，身形宛如鐵塔的半精靈正單手揮動百斤鍛錘。聽見腳步聲，他俐落地將剛出爐的鐵器淬入水桶，伴隨著升騰水氣轉過身來。'
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '哎呀～這不是我們的小可愛嗎！加加萊把你背回來時軟趴趴的，可把人家嚇壞了。失憶了？討厭，活著比什麼都重要啦！'
      },
      {
        nodeOrder: 3,
        speaker: '佛卡',
        text: '委託前你寄存的那批傢伙，人家全用頂級油脂幫你擦得亮晶晶囉。喏，拿好你的 [{{item:WP01001}}] 和 [{{item:AR04001}}]。快穿上讓人家瞧瞧合不合身，可不准光著膀子在街上亂晃喔！',
        grantedItems: ['WP01001', 'AR04001'],
        eventLock: {
          id: 'lock_act03_equip_gear',
          condition: { type: 'EQUIP_GEAR', itemIds: ['WP01001', 'AR04001'] },
          target: { tabLink: 'menu' },
          promptText: '請前往 [{{tab:menu}}] -> [{{subtab:equip}}] 穿戴 [{{item:WP01001}}] 與 [{{item:AR04001}}]。'
        }
      },
      {
        nodeOrder: 4,
        speaker: '佛卡',
        text: '嗯～這線條穿起來多標緻呀！空手可沒法出城接委託。對了，訓練場的樂美剛才還在念叨新人怎麼還沒到，快去 [訓練場] 找她，把你的身手練回來！',
        eventLock: {
          id: 'lock_act03_visit_lemei',
          condition: { type: 'TALK_NPC', npcId: 'NP50060', numericNpcId: 5006 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 104, facilityId: 'FC00104', facilityName: '訓練場', numericNpcId: 5006, npcId: 'NP50060', npcName: '樂美', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [訓練場] 與 樂美 對話。'
        }
      }
    ]
  },
  {
    id: 'act_10000_04',
    title: '第四節：訓練場技能啟蒙',
    summary: '向樂美教官重溫戰術意識，喚醒並配置技能，接取平原第一次委託救援。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '樂美',
        text: '把以前寄存在佛卡那裡的裝備領回來了？很好，站姿還算端正。老身聽多多羅說了你失憶的事，但戰場上的魔物可不管你記不記得昨天，手慢了就是掉腦袋。'
      },
      {
        nodeOrder: 2,
        speaker: '樂美',
        text: '腦袋記不得無所謂，握劍施法的身體記憶騙不了人。老身帶你從頭走一遍基礎戰術流程，挑一項你最順手的技能重新開始，老身幫你把感覺找回來。'
      },
      {
        nodeOrder: 3,
        speaker: '樂美',
        text: '憑身體直覺選。習慣近身重壓就選物理打擊的 [{{skill:SK10101}}]，習慣調動魔力就選遠程轟擊的 [{{skill:SK10401}}]。',
        choices: [
          { label: '學習 [{{skill:SK10101}}]', actionValue: 'SK10101' },
          { label: '學習 [{{skill:SK10401}}]', actionValue: 'SK10401' }
        ]
      },
      {
        nodeOrder: 4,
        speaker: '樂美',
        text: '記住剛才身體的發力感！現在打開 [{{tab:menu}}] -> [{{subtab:skill}}]，裝備起來的技能，才能在正確時機發動。',
        eventLock: {
          id: 'lock_act04_equip_skill',
          condition: {
            type: 'EQUIP_SKILL',
            skillIds: ['SK10101', 'SK10401']
          },
          target: { tabLink: 'menu' },
          promptText: '請前往 [{{tab:menu}}] -> [{{subtab:skill}}] 裝備剛學會的戰術技能。'
        }
      },
      {
        nodeOrder: 5,
        speaker: '樂美',
        text: '很好，反應比老身預想的快。技能絕不能胡亂施放，必須排定觸發順序，該防守時防守、該進攻時出手，這就是戰術。'
      },
      {
        nodeOrder: 6,
        speaker: '希魯魯',
        text: '那個……樂美教官，打擾了……安迦羅平原那邊好像有點糟糕呢。採集小隊被好多狂暴野兔和田鼠團團圍住了，有人被咬傷流血了……我的急救箱已經背好了喔，能不能請教官派一支隊伍，陪我一起去把大家接回來呢……？'
      },
      {
        nodeOrder: 7,
        speaker: '樂美',
        text: '聽見了嗎？這就是你的第一次委託。既然拿回了裝備、喚醒了技能，就替公會把人平安救回來！這枚 [{{item:IT00001}}] 拿去，急難時捏碎能加速行軍。立刻前往 [{{tab:party}}] 看板組隊，護衛 {{npc:NP50010}} 出城！',
        eventLock: {
          id: 'lock_act04_complete_mission',
          condition: { type: 'COMPLETE_STANDARD_MISSION' },
          target: { tabLink: 'party' },
          promptText: '請前往 [{{tab:party}}] 看板承接平原委託（如 CM40201 平原初階甘草與碎石採集，或其他常規委託）並完成委託。'
        }
      },
      {
        nodeOrder: 8,
        speaker: '希魯魯',
        text: '呼……太好了，大家都平安無事回來了！多虧有你一路護衛，採集小隊的傷員也順利包紮好了……真的非常謝謝你！'
      },
      {
        nodeOrder: 9,
        speaker: '希魯魯',
        text: '對了！大家採集回來的藥草需要送去道具店處理，泰納婆婆剛才特地交代，要你回城後務必過去道具店一趟，她有熱騰騰的蜂蜜烤餅要招待你呢！'
      }
    ]
  },
  {
    id: 'act_10000_05',
    title: '第五節：道具買賣與論壇拍賣',
    summary: '前往下城區道具店拜訪泰納婆婆，了解補給與素材變現，並開啟冒險者論壇。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '泰納',
        text: '第一次委託平安回來啦？快坐下趁熱咬一口蜂蜜烤餅。平原的風挺刮人的，身子暖了沒？',
        eventLock: {
          id: 'lock_act05_visit_teyna',
          condition: { type: 'TALK_NPC', npcId: 'NP50070', numericNpcId: 5007 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 105, facilityId: 'FC00105', facilityName: '道具店', numericNpcId: 5007, npcId: 'NP50070', npcName: '泰納', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [道具店] 與 泰納 對話。'
        }
      },
      {
        nodeOrder: 2,
        speaker: '泰納',
        text: '出門在外，背包裡常備生命藥水和解毒草是保命的基本功；採集回來的多餘素材也可以拿來店裡換成銀幣。別看婆婆現在整天烤餅，十幾年前我也是在地下暗渠徒手撕開魔獸的呢。'
      },
      {
        nodeOrder: 3,
        speaker: '泰納',
        text: '還有，巴巴利商會出資建立的 [{{system:forum}}] 已經開通了你的權限。大家都在上面交換委託情報，想買賣稀有裝備也能在拍賣板發文。點選底部的 [{{system:forum}}] 查看最新公告與各看板，閱畢後點選 [{{global_mode:adventure}}] 即可返回繼續啟程。',
        eventLock: {
          id: 'lock_act05_open_forum',
          condition: { type: 'SWITCH_TAB', tabName: 'forum' },
          target: { tabLink: 'forum' },
          promptText: '請點擊下方 [{{system:forum}}] 查看論壇公告與各看板，隨後點選 [{{global_mode:adventure}}] 返回冒險。'
        }
      },
      {
        nodeOrder: 4,
        speaker: '劇情旁白',
        text: '完成公會各項整備與第一次委託救援。你在聖都安迦羅正式登錄為合格冒險者，城外的廣闊世界與未知迷霧正等待探索。'
      }
    ]
  },
  {
    id: 'act_10000_06',
    title: '第六節：酒館的殘席・休整中的小隊',
    summary: '前往下城區公會酒館，結識休整中的四人冒險者小隊並學習組隊委託。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '波波米勒',
        text: '痛痛痛……輕點！帕孚拉底！我都說了我是游擊手！那隻暴躁野豬衝過來的時候，我整個人都被撞飛到樹上了！'
      },
      {
        nodeOrder: 2,
        speaker: '帕孚拉底',
        text: '真麻煩……別亂動。要不是我用草藥敷得快，你肋骨現在還在淌血。'
      },
      {
        nodeOrder: 3,
        speaker: '安達姆',
        text: '可惡！要是蓋勒烏札還在，哪輪得到野豬撒野……他到底被沖散到哪裡去了……'
      },
      {
        nodeOrder: 4,
        speaker: '亞德菈',
        text: '安達姆，冷靜點。沒有前鋒壓陣，我們四個人的陣型完全是散的——你沒辦法蓄力出刀，我也隨時會被近身。我們需要休整，也需要招募合適的同伴。'
      },
      {
        nodeOrder: 5,
        speaker: '波波米勒',
        text: '咦？等等……那邊那位新面孔，身手看起來挺俐落的嘛！剛從平原救援回來的就是你吧？'
      },
      {
        nodeOrder: 6,
        speaker: '亞德菈',
        text: '既然你正想熟悉公會的組隊委託，我們也需要透過常態委託維持手感，不如先交換公會徽章？若你出城接單人手不夠，隨時可以用徽章向我們發送訊號。',
        eventLock: {
          id: 'lock_act06_visit_tavern',
          condition: { type: 'SWITCH_TAB', tabName: 'party' },
          target: { tabLink: 'party' },
          promptText: '請前往 [{{tab:party}}] 看板查看隊伍大廳與好友同伴。'
        }
      },
      {
        nodeOrder: 7,
        speaker: '劇情旁白',
        text: '你與波波米勒的小隊交換了冒險者徽章，四人正式成為你的同伴好友。在未來的委託中，你可以隨時邀請他們共同委託。'
      }
    ]
  },
  // =============================================================
  // CHAPTER 1: OASIS LINE (希歐司綠洲主線)
  // =============================================================
  {
    id: 'act_10010_01',
    title: '綠洲線（一）：哈奇商隊的失聯',
    summary: '泰納受到哈奇委託，商隊出發後音訊全無，請主角前往沙漠前哨調查。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '泰納',
        text: '小傢伙，你來得正好！駱駝化獸人商隊長哈奇從聖都出發回綠洲後，遲遲沒有傳回平安抵達的消息……我真的很擔心他！你能幫我去沙漠調查商隊的下落嗎？',
        eventLock: {
          id: 'lock_oasis01_talk_teyna',
          condition: { type: 'TALK_NPC', npcId: 'NP50070', numericNpcId: 5007 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 105, facilityId: 'FC00105', facilityName: '道具店', numericNpcId: 5007, npcId: 'NP50070', npcName: '泰納', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [道具店] 與 泰納 對話。'
        }
      },
      {
        nodeOrder: 2,
        speaker: '泰納',
        text: '請前往 [{{tab:party}}] 看板承接並完成 1 次沙漠委託，回來跟我回報搜索情況吧！',
        eventLock: {
          id: 'lock_oasis01_desert_comm_1',
          condition: { type: 'COMPLETE_STANDARD_MISSION', commissionId: 'CM40006' },
          target: { tabLink: 'party' },
          promptText: '請前往 [{{tab:party}}] 完成沙漠委託 CM40006 後向 泰納 回報。'
        }
      }
    ]
  },
  {
    id: 'act_10010_02',
    title: '綠洲線（二）：風沙中的線索',
    summary: '完成沙漠委託向泰納回報，收集 2 次沙漠線索後指引尋找多多羅。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '泰納',
        text: '你帶回了這個！這是哈奇商隊的 [破損水囊]！果然在沙丘邊緣遭遇了沙暴……請再去沙漠深入調查一次！',
        grantedItems: ['QT91011']
      },
      {
        nodeOrder: 2,
        speaker: '泰納',
        text: '請再完成 1 次沙漠委託，尋找商隊的進一步蹤跡！',
        eventLock: {
          id: 'lock_oasis02_desert_comm_2',
          condition: { type: 'COMPLETE_STANDARD_MISSION', commissionId: 'CM40004' },
          target: { tabLink: 'party' },
          promptText: '請前往 [{{tab:party}}] 完成沙漠委託 CM40004 向 泰納 回報。'
        }
      },
      {
        nodeOrder: 3,
        speaker: '泰納',
        text: '天啊，這是 [故障羅盤]！指針竟然完全偏向西南……這不是迷路，而是整座綠洲的位置發生了地質偏移！快帶著這兩個線索去 [公會酒館] 找公會長多多羅！',
        grantedItems: ['QT91012'],
        eventLock: {
          id: 'lock_oasis02_talk_totoro',
          condition: { type: 'TALK_NPC', npcId: 'NP50040', numericNpcId: 5004 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 102, facilityId: 'FC00102', facilityName: '公會酒館', numericNpcId: 5004, npcId: 'NP50040', npcName: '多多羅', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [公會酒館] 與 多多羅 對話。'
        }
      }
    ]
  },
  {
    id: 'act_10010_03',
    title: '綠洲線（三）：綠洲偏移的真相',
    summary: '多多羅確認綠洲偏移需組織搜救隊，請主角前往貴族宅邸向沙奈拉贊助。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '多多羅',
        text: '唔……王國工程部對外說這是地下水渠改道讓西南沙漠地下水位下降、導致喀喀里希湖與希歐司綠洲偏移……但具體原因還沒查清，商隊一定是照舊地圖走才受困的！'
      },
      {
        nodeOrder: 2,
        speaker: '多多羅',
        text: '公會必須立刻組織大型搜救隊！但長途搜救需要大量防沙裝備與抗熱補給，請前往 [上城區 -> 貴族宅邸] 找沙奈·巴巴利小姐拉贊助物資！',
        eventLock: {
          id: 'lock_oasis03_visit_mansion',
          condition: { type: 'TALK_NPC', npcId: 'NP50100', numericNpcId: 5010 },
          target: { townId: 'TW01001', district: 'upper', facilityTypeId: 107, facilityId: 'FC00107', facilityName: '貴族宅邸', numericNpcId: 5013, npcId: 'NP50100', npcName: '沙奈', tabLink: 'action' },
          promptText: '請前往 [上城區] -> [貴族宅邸] 拜訪 沙奈。'
        }
      }
    ]
  },
  {
    id: 'act_10010_04',
    title: '綠洲線（四）：貴族宅邸的冷遇與支援',
    summary: '傑米恩依出身分歧傲慢擋駕，沙奈及時喝斥並交代找加加萊領取物資。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '傑米恩',
        text: '站住。大小姐身分尊貴，可沒空搭理公會的瑣事。哪來的冒險者，請自重……'
      },
      {
        nodeOrder: 2,
        speaker: '沙奈',
        text: '傑米恩！你又在對公會的客人無禮了！給我退下！……這位冒險者，抱歉讓你見笑了。沙漠商路的安危關乎全城，物資我已交代加加萊準備好，請去裝備店領取吧。'
      },
      {
        nodeOrder: 3,
        speaker: '加加萊',
        text: '嘿嘿，這是大小姐交代的 [沙漠救援物資]！拿去吧！……對了，千萬要對佐咪保密喔，不然她又以為我偷偷藏私房錢了！',
        grantedItems: ['CS91001'],
        eventLock: {
          id: 'lock_oasis04_talk_gagarai',
          condition: { type: 'TALK_NPC', npcId: 'NP50110', numericNpcId: 5011 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 106, facilityId: 'FC00106', facilityName: '裝備店', numericNpcId: 5009, npcId: 'NP50110', npcName: '加加萊', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [裝備店] 與 加加萊 對話。'
        }
      }
    ]
  },
  {
    id: 'act_10010_05',
    title: '綠洲線（五）：集結！沙漠大搜救',
    summary: '向多多羅與泰納回報，解鎖主線專屬委託[飛沙走石！沙漠大搜救]。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '多多羅',
        text: '物資齊備了！泰納身為資深藥劑師，將作為後衛隨隊委託！快去 [{{tab:party}}] 組建至少 3 人的搜救隊出發吧！'
      },
      {
        nodeOrder: 2,
        speaker: '泰納',
        text: '老婆子我雖然年紀大了，但一手急救與火球術可不會輸給年輕人！出發吧！',
        eventLock: {
          id: 'lock_oasis05_complete_rescue',
          condition: { type: 'COMPLETE_STANDARD_MISSION', commissionId: 'CM40101' },
          target: { tabLink: 'party' },
          promptText: '請前往 [{{tab:party}}] 看板承接並完成 [{{commission:CM40101}}] 委託。'
        }
      }
    ]
  },
  {
    id: 'act_10010_06',
    title: '綠洲線（六）：綠洲甘霖與商路開通',
    summary: '成功解救哈奇商隊，向哈奇回報，正式開通[希歐司綠洲]據點！',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '哈奇',
        text: '感謝你們！如果不是你們及時趕到擊退黑蠍群，我和商隊的駱駝都要葬身沙海了！希歐司綠洲的商會集市隨時歡迎你們！',
        grantedItems: ['AR11101'],
        eventLock: {
          id: 'lock_oasis06_desert_rescue',
          condition: { type: 'COMPLETE_STANDARD_MISSION', commissionId: 'CM40101' },
          target: { tabLink: 'party' },
          promptText: '請前往 [{{tab:party}}] 完成沙漠大搜救委託 [{{commission:CM40101}}] 救援哈奇商隊。'
        }
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '[世界地圖更新] 你已成功解救哈奇商隊，世界地圖正式開通 [希歐司綠洲] 據點！'
      }
    ]
  },
  // =============================================================
  // CHAPTER 1: FOREST LINE (森之城寨祈魯雅主線)
  // =============================================================
  {
    id: 'act_10020_01',
    title: '森林線（一）：佐咪的疑雲',
    summary: '佐咪懷疑剛回來的加加萊又溜進森林，請主角完成 1 次森林委託並回報。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佐咪',
        text: '加加萊那根木頭！剛從森林採集回來，板凳都沒坐熱又鬼鬼祟祟跑出城！絕對有事瞞著我！你去森林委託時幫我留意一下他的行蹤！',
        eventLock: {
          id: 'lock_forest01_talk_zomi',
          condition: { type: 'TALK_NPC', npcId: 'NP50090', numericNpcId: 5009 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 106, facilityId: 'FC00106', facilityName: '裝備店', numericNpcId: 5010, npcId: 'NP50090', npcName: '佐咪', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [裝備店] 與 佐咪 對話。'
        }
      },
      {
        nodeOrder: 2,
        speaker: '佐咪',
        text: '去完成 1 次森林委託，回來跟我回報他在森林裡搞什麼鬼！',
        eventLock: {
          id: 'lock_forest01_forest_comm',
          condition: { type: 'COMPLETE_STANDARD_MISSION', commissionId: 'CM40007' },
          target: { tabLink: 'party' },
          promptText: '請前往 [{{tab:party}}] 完成森林委託 CM40007 後向 佐咪 回報。'
        }
      }
    ]
  },
  {
    id: 'act_10020_02',
    title: '森林線（二）：希魯魯的牽線與佛卡的記憶',
    summary: '希魯魯想幫哥哥嫂嫂修復感情，請玩家找佛卡求助；佛卡想起看到巴尼也溜進森林。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '希魯魯',
        text: '聽說嫂嫂又在生哥哥的氣了……加加萊哥哥雖然木訥，但絕不是會亂來的人！請去 [鍛造鋪] 找佛卡大師問問看吧，他們平時最常在一起研討金屬了。',
        eventLock: {
          id: 'lock_forest02_talk_foca',
          condition: { type: 'TALK_NPC', npcId: 'NP50050', numericNpcId: 5005 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 103, facilityId: 'FC00103', facilityName: '鍛造鋪', numericNpcId: 5002, npcId: 'NP50050', npcName: '佛卡', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [鍛造鋪] 與 佛卡 對話。'
        }
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '加加萊外遇？怎麼可能！他眼裡除了鐵礦就只有佐咪了！不過……今天上午我看見加加萊去森林的時候，公會的巴尼也偷偷摸摸溜進森林了，你去問問巴尼吧！'
      }
    ]
  },
  {
    id: 'act_10020_03',
    title: '森林線（三）：失蹤的巴尼與三十菌菇',
    summary: '酒館找不到巴尼，在訓練場找到偷吃菌菇的巴尼；樂美要求收集 30 菌菇賠罪。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '巴尼',
        text: '噓！小聲點！……我偷吃了多多羅公會長的特製菌菇大餐，現在不敢回酒館啊！',
        eventLock: {
          id: 'lock_forest03_talk_barney',
          condition: { type: 'TALK_NPC', npcId: 'NP50030', numericNpcId: 5003 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 104, facilityId: 'FC00104', facilityName: '訓練場', numericNpcId: 5001, npcId: 'NP50030', npcName: '巴尼', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [訓練場] 尋找 巴尼。'
        }
      },
      {
        nodeOrder: 2,
        speaker: '樂美',
        text: '哼！在訓練場吵吵鬧鬧成何體統！替這傢伙去森林收集 15 個 [菌菇] 賠給多多羅，不然全體士兵的訓練都要被吵翻了！',
        eventLock: {
          id: 'lock_forest03_gather_mushrooms',
          condition: { type: 'HAVE_ITEM_QTY', itemId: 'MT21006', minQty: 15 },
          target: { tabLink: 'menu' },
          promptText: '收集 15 個菌菇向 樂美 繳交（可承接森林委託 CM40217，每趟約產 8–10 個，約 2 趟）。'
        }
      }
    ]
  },
  {
    id: 'act_10020_04',
    title: '森林線（四）：爆料！森林裡的尖耳朵少女',
    summary: '已完成菌菇繳交；巴尼爆料看到加加萊在森林與漂亮尖耳朵少女碰面。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '巴尼',
        text: '呼！太感謝你了！……對了，加加萊的事情，我那天在森林深處採菌菇時，真的看到他和一個非常漂亮、長著尖耳朵的女孩子偷偷碰面呢！'
      }
    ]
  },
  {
    id: 'act_10020_05',
    title: '森林線（五）：佐咪破門！偷偷摸摸大作戰',
    summary: '回醫護所商量跟蹤，佐咪暴怒破門強行入隊，解鎖專屬委託[饒不了你！偷偷摸摸大作戰]。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '希魯魯',
        text: '尖耳朵女孩子？！這下糟糕了，千萬不能讓嫂嫂知道……'
      },
      {
        nodeOrder: 2,
        speaker: '佐咪',
        text: '(砰——！醫護所的大門被一腳踢開！) 我都聽到了！加加萊！你死定了！立刻組隊帶我去森林抓人！',
        eventLock: {
          id: 'lock_forest05_complete_tracking',
          condition: { type: 'COMPLETE_STANDARD_MISSION', commissionId: 'CM40102' },
          target: { tabLink: 'party' },
          promptText: '請前往 [{{tab:party}}] 看板承接並完成 [{{commission:CM40102}}] 委託。'
        }
      }
    ]
  },
  {
    id: 'act_10020_06',
    title: '森林線（六）：醫護所更衣！驚人的性別真相',
    summary: '護送返回醫護所，貝加準備更衣，佛卡興奮湊上，貝加揭曉庫爾特是男孩子！',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '貝加',
        text: '傷勢很重，需要立刻解開衣物包紮，所有男士請先迴避退到門外！'
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '哇！這精靈木雕配飾的工藝太精緻了！讓我再看一眼！'
      },
      {
        nodeOrder: 3,
        speaker: '貝加',
        text: '佛卡大師！請自重！……還有，大家不用緊張，這位尖耳朵的小信使其實是個男孩子呦。',
        eventLock: {
          id: 'lock_forest06_talk_beja',
          condition: { type: 'TALK_NPC', npcId: 'NP50020', numericNpcId: 5002 },
          target: { townId: 'TW01001', district: 'outskirts', facilityTypeId: 103, facilityId: 'FC00101', facilityName: '醫護所', numericNpcId: 5006, npcId: 'NP50020', npcName: '貝加', tabLink: 'action' },
          promptText: '請前往 [城外] -> [醫護所]（若尚未與 貝加 對話過，須先呼叫 game_interact_npc）。'
        }
      }
    ]
  },
  {
    id: 'act_10020_07',
    title: '森林線（七）：信使庫爾特的請託',
    summary: '庫爾特說明求援使命，加加萊木訥被罵，回報公會長多多羅，正式開通[森之城寨祈魯雅]！',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '庫爾特',
        text: '我是森之城寨祈魯雅的年輕信使庫爾特！長老瑟琳知情卻拒絕向聖都低頭，但我不能坐視林海繼續異變……這封求援信是我自作主張帶出來的，請聖都公會支援祈魯雅外圍！',
        grantedItems: ['QT91001']
      },
      {
        nodeOrder: 2,
        speaker: '加加萊',
        text: '我就說吧……庫爾特長得跟佐咪一樣可愛，我怎麼可能認錯嘛……'
      },
      {
        nodeOrder: 3,
        speaker: '佐咪',
        text: '笨蛋加加萊！誰准你拿我跟男孩子比了！……不過，這次算你救人有功，原諒你了啦！'
      },
      {
        nodeOrder: 4,
        speaker: '多多羅',
        text: '唔……雖然這封信看來是年輕一輩繞過瑟琳長老遞來的求援，但林海異變不能坐視。公會正式開放前往祈魯雅城寨外圍的通道！',
        eventLock: {
          id: 'lock_forest07_talk_totoro',
          condition: { type: 'TALK_NPC', npcId: 'NP50040', numericNpcId: 5004 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 102, facilityId: 'FC00102', facilityName: '公會酒館', numericNpcId: 5004, npcId: 'NP50040', npcName: '多多羅', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [公會酒館]（若尚未與 多多羅 對話過，須先呼叫 game_interact_npc）。'
        }
      },
      {
        nodeOrder: 5,
        speaker: '劇情旁白',
        text: '[世界地圖更新] 你已成功解救信使庫爾特，世界地圖正式開通 [森之城寨祈魯雅] 據點！'
      }
    ]
  },
  // =============================================================
  // CHAPTER 1 EPILOGUE (第一章尾聲：戰死者之墓與斯提爾抉擇)
  // =============================================================
  {
    id: 'act_10030_01',
    title: '第一章 尾聲（一）：戰死者之墓',
    summary: '完成雙據點開通後，穆姆修女在聖所出現新委託[戰死者之墓]，請玩家帶來一株晨星淚前往後方墓園悼念。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '穆姆修女',
        text: '願聖光庇佑你……（輕輕放下聖水壺）孩子，聽聞你已成功開通綠洲與城寨的商路。如果此刻你未參與任何組隊委託，能否替我帶一株 [晨星淚] 來聖所？我想請你陪我去後方的聖墓走走……',
        eventLock: {
          id: 'lock_ch1_epi01_talk_mumu',
          condition: { type: 'NOT_IN_PARTY' },
          target: { townId: 'TW01001', district: 'upper', facilityTypeId: 108, facilityId: 'FC00108', facilityName: '聖所', numericNpcId: 5012, npcId: 'NP50130', npcName: '穆姆修女', tabLink: 'action' },
          promptText: '請確保未處於組隊委託狀態，前往 [上城區] -> [聖所] 尋找 穆姆修女。'
        }
      },
      {
        nodeOrder: 2,
        speaker: '穆姆修女',
        text: '謝謝你帶來的 [晨星淚]，這微光花卉是悼念亡者最純潔的信物。請隨我到聖所後方的墓園吧。',
        eventLock: {
          id: 'lock_ch1_epi01_bring_tears',
          condition: { type: 'HAVE_ITEM_QTY', itemId: 'MT21004', minQty: 1 },
          target: { tabLink: 'menu' },
          promptText: '背包需持有 1 份 [晨星淚]，與 穆姆修女 對話。'
        }
      }
    ]
  },
  {
    id: 'act_10030_02',
    title: '第一章 尾聲（二）：微光墓園的呼喚與暈厥',
    summary: '墓園祈禱中，玩家看著墓碑上熟悉又陌生的名字突發劇烈頭痛暈倒；醒來發現神秘信件並面臨命運抉擇。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '微風吹拂著墓園的白石十字架，穆姆修女雙手合十低聲詠唱著悼詞。你靜靜注視著墓碑上雕刻的一個個名字……雖然記憶一片空白，但胸口卻莫名湧上一股撕心裂肺的熟悉感。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '突然間，一陣尖銳刺骨的劇痛伴隨劇烈暈眩猛然撞擊你的腦海！眼前一黑，你失去了意識重重倒在青苔石階上……'
      },
      {
        nodeOrder: 3,
        speaker: '希魯魯',
        text: '太好了！你終於醒了！剛才穆姆修女把你背回聖所時，你的呼吸微弱得嚇人……先喝點溫熱的甘菊水緩緩神吧。'
      },
      {
        nodeOrder: 4,
        speaker: '穆姆修女',
        text: '神明保佑……看來只是過度疲憊引起的突發暈眩。確認無大礙就好，請多加休養。'
      },
      {
        nodeOrder: 5,
        speaker: '劇情旁白',
        text: '你步出聖所大門，整理衣袍時猛然發覺懷中不知何時多了一封未署名的密信。與此同時，你的專屬信箱中悄然收到了一封名為 [甦醒吧] 的信件……'
      },
      {
        nodeOrder: 6,
        speaker: '神秘密信',
        text: '信箋展開，筆跡冰冷剛勁：「你的失憶並非意外，而是安迦羅王國的陰謀。若想查明真相，響應召喚——為了斯提爾的榮光。」面對這封匿名密信，你的選擇是——',
        choices: [
          { label: '響應召喚', actionValue: 'stir_answer_call' },
          { label: '將密信交給多多羅，調查王國內潛伏的斯提爾間諜。', actionValue: 'stir_report_totoro' }
        ]
      }
    ]
  },
  {
    id: 'act_10030_03a',
    title: '第一章 尾聲（三A）：斯提爾的召喚',
    summary: '你選擇響應匿名密信的召喚，取得了地下論壇暗號，解鎖冒險者論壇中的隱藏板塊[斯提爾]。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '你將密信貼身收好，依信箋暗號與地下聯絡網接上頭……你已獲得隱藏板塊的閱覽權限！'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '請點選下方 [{{system:forum}}] 頁籤，前往冒險者論壇閱覽隱藏板塊 [斯提爾]，閱讀置頂文章 [告祖國同胞書]。',
        eventLock: {
          id: 'lock_stir_open_forum',
          condition: { type: 'SWITCH_TAB', tabName: 'forum' },
          target: { tabLink: 'forum' },
          promptText: '請點擊下方 [{{system:forum}}] 頁籤閱覽斯提爾密信板塊。'
        }
      }
    ]
  },
  {
    id: 'act_10030_03b',
    title: '第一章 尾聲（三B）：通報公會長',
    summary: '你認為這封信非同小可，決定前往公會酒館將密信交由多多羅公會長處置。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '主角自白',
        text: '這封信絕非惡作劇……這背後牽扯的暗流恐怕關乎整座聖都的存亡。必須立刻交給多多羅公會長。',
        eventLock: {
          id: 'lock_stir_talk_totoro',
          condition: { type: 'TALK_NPC', npcId: 'NP50040', numericNpcId: 5004 },
          target: { townId: 'TW01001', district: 'lower', facilityTypeId: 102, facilityId: 'FC00102', facilityName: '公會酒館', numericNpcId: 5004, npcId: 'NP50040', npcName: '多多羅', tabLink: 'action' },
          promptText: '請前往 [下城區] -> [公會酒館] 與 多多羅 對話。'
        }
      },
      {
        nodeOrder: 2,
        speaker: '多多羅',
        text: '(多多羅會長看著信箋上的鋼印，陷入了長久的沉默……) ……斯提爾的亡魂終究還是找上來了嗎。孩子，感謝你對公會的信任，這份情報至關重要。公會會動用所有密探徹查此事的來歷！'
      },
      {
        nodeOrder: 3,
        speaker: '多多羅',
        text: '這是公會特批的機密調查津貼 50,000 銀幣與 10 點公會聲望，請務必收下，並對此事嚴加保密。'
      },
      {
        nodeOrder: 4,
        speaker: '劇情旁白',
        text: '[第一章完結] 你已將密信呈交公會長，獲得 50,000 銀幣與 10 點聲望。聖都暗流湧動，第二章冒險即將揭開序幕！'
      }
    ]
  },

  // =============================================================
  // CHAPTER 2: DUAL-LINE PARALLEL INVESTIGATION (第二章：支援藥水與雙線拼圖)
  // 嚴格依 docs/story-act-table-2026-12-28.md 幕 2-1 至 2-5 實裝
  // =============================================================
  {
    id: 'act_20000_01',
    title: '第二章 幕 2-1：暗渠接應與帳冊缺口',
    summary: '選邊後的第一件差事：斯提爾線由克門答與昆比接應暗渠取樣，王國線由多多羅帳冊與巴尼調度缺口追查失竊，兩線同時摸到同一批支援藥水的流向異常。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '第一章選邊塵埃落定後，你接下新立場的第一樁差事。無論是循暗渠暗號向克門答與昆比接頭攔截不明藥水樣本，或是隨多多羅、巴尼與樂美核對公會帳冊追查物資缺口，線索都不約而同指向同一批流向異常的支援藥水。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '在安迦羅暗渠陰冷的轉角處，你攔截到貼有官方補給封蠟卻轉往私倉的藥水箱。箱內藥水色澤微異，但目前尚無從得知其中成分與幕後主使。面對這批異常貨物，你決定如何處置？',
        choices: [
          { label: '私下留存一份藥水樣本以備查驗', actionValue: 'ch2_m1_keep_sample' },
          { label: '將查扣貨物全數上繳並留存帳冊紀錄', actionValue: 'ch2_m1_turn_in' }
        ]
      }
    ]
  },
  {
    id: 'act_20000_02',
    title: '第二章 幕 2-2：泰納驗藥與老斥侯認手法',
    summary: '泰納檢驗支援藥水樣本發現與當年王國支援物資同源且含未知認知影響成分；酒館老斥侯則在暗渠現場認出昔日斥候藍舌親傳之開鎖撤離手法。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '道具店內，泰納婆婆在希魯魯與看護協助下檢驗支援藥水樣本，神色驟變：這批藥水的基底竟與當年王國支援物資配方同源，卻額外摻入了一種能干擾認知的未知成分。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '另一頭，酒館老斥侯勘查暗渠失竊現場後低聲斷言，開鎖與撤離的手法正是昔日斥候藍舌親傳。兩路情報在論壇與頻道彼此呼應，但下藥者的動機仍隱沒於迷霧之中。你決定先將這份驗藥結果告訴誰？',
        choices: [
          { label: '先私下回報克門答', actionValue: 'ch2_m2_tell_kemenda' },
          { label: '先呈報公會長多多羅', actionValue: 'ch2_m2_tell_totoro' },
          { label: '整理已確認的線索公開至論壇討論', actionValue: 'ch2_m2_post_public' }
        ]
      }
    ]
  },
  {
    id: 'act_20000_03',
    title: '第二章 幕 2-3：二王子召見與間諜敘事',
    summary: '斯提爾線接觸二王子並接獲耐人尋味的刺探命令；王國線則面對升級的反間諜敘事，察覺官方說法本身帶有刻意加工的統治痕跡。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '聖都局勢驟然收緊。暗線一側，你奉命接觸二王子與相關聯絡人，接下的巡邏刺探命令卻越查越覺語氣與細節充滿違和感；王國一側，樂美與衛兵斥候傳達的公告將斯提爾定性為全人類背叛者，敘事措辭之整齊反而透出刻意加工的痕跡。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '二王子下達的一道關鍵指令明顯反常，卻又說不出具體破綻。面對這條充滿違和感的命令，你打算如何應對？',
        choices: [
          { label: '表面照辦並暗中記下所有異常細節', actionValue: 'ch2_m3_obey' },
          { label: '設法拖延執行以觀察各方反應', actionValue: 'ch2_m3_delay' },
          { label: '將命令異狀回報克門答或己方聯絡人', actionValue: 'ch2_m3_report_kemenda' }
        ]
      }
    ]
  },
  {
    id: 'act_20000_04',
    title: '第二章 幕 2-4：女僕長女兒的委託與大公主的試煉',
    summary: '斯提爾線承接女僕長女兒反調查二王子之私下委託，確認其習慣喜好全變；王國線通過大公主獨立試煉，換取其掌握的二王子異狀情報並接上女僕線。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '兩條暗線終於在王都高牆下交會：一側，女僕長女兒透過昆比私下尋求協助，焦急地表示二王子近來的生活習慣、記憶與喜好彷彿換了一個人；另一側，志在成為首位女王的大公主以情報與武力獨立試煉考驗你的能耐，顯然早將二王子的異狀握作手中籌碼。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '試煉與會談來到關鍵時刻，大公主冷靜地審視著你的來意。你是否要在此刻亮出先前掌握的驗藥情報，以換取她的信任？',
        choices: [
          { label: '亮出驗藥情報換取大公主信任', actionValue: 'ch2_m4_reveal_potion_intel' },
          { label: '暫不亮出情報，改由女僕線自行拼齊線索', actionValue: 'ch2_m4_hold_intel' }
        ]
      }
    ]
  },
  {
    id: 'act_20000_05',
    title: '第二章 幕 2-5：拼圖完成——藥是自己人下的',
    summary: '雙線情報合流，確認支援藥水出自王國自身、暗示確實存在且二王子高度可疑；第二章收束，安迦羅解鎖高階委託與區域擴充序幕。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '暗渠深處奪回的驗藥紀錄、女僕長女兒整理的日常異狀、以及凱德拉在訓練場感知到的微弱暗示魔能，與侍祭、加加萊、佐咪、佛卡等日常證人的零碎記憶終於拼合成型——支援藥水竟是王國自己人配發的，藥水、暗示與間諜敘事彼此扣合，而二王子身上更透出與魔物相關的強烈疑點。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '第二章至此收束，但下藥的最初動機與更深層的真相仍埋藏在聖都之外的沙漠、森林與地下遺跡。這份足以動搖安迦羅的完整證據，你決定交由誰保管？',
        choices: [
          { label: '交由克門答保管', actionValue: 'ch2_m5_give_kemenda' },
          { label: '交由大公主保管', actionValue: 'ch2_m5_give_princess' },
          { label: '由自己妥善保管證據副本', actionValue: 'ch2_m5_keep_self' }
        ]
      }
    ]
  },

  // =============================================================
  // STAGE 3 PART 1: REGIONAL EXPANSION (幕 3-1 至 3-4：綠洲、森林、獸化人)
  // 嚴格依 docs/story-act-table-2026-12-28.md 實裝
  // =============================================================
  {
    id: 'act_30000_01',
    title: '區域擴充 幕 3-1：綠洲水稅與保護費帳本',
    summary: '重返希歐司綠洲追查水源政治，哈奇帳本與塔姆水稅單據對上，假斯提爾基層面孔浮上檯面。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '重返希歐司綠洲後，商隊頭領哈奇拿出歷月保護費帳本，與水稅吏塔姆照實登記的徵收單據一一對上——有人正打著斯提爾旗號在商路上大肆收稅牟利。一旁被徵稅的沙奈隨手安撫了焦躁的馱獸，流露出古怪而溫和的契約紋路痕跡。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '斯提爾線確認收稅者與克門答組織毫無瓜葛，王國線也察覺追查的間諜半數只是牟利掮客。眼前握有完整單據的基層水稅吏塔姆神色忐忑，你決定如何處置他？',
        choices: [
          { label: '當眾公開揭發塔姆與假斯提爾水稅帳目', actionValue: 'ch3_m1_expose_tam' },
          { label: '暫不公開，留塔姆作為活證據以備後續談判', actionValue: 'ch3_m1_keep_tam_witness' }
        ]
      }
    ]
  },
  {
    id: 'act_30000_02',
    title: '區域擴充 幕 3-2：改道證據與第一次同桌',
    summary: '妮可的水道測繪圖證明上游遭人為改道；兩路勢力在希歐司綠洲首次同桌談判，達成先查改道源頭之共識。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '暗渠測繪師妮可攤開最新繪製的綠洲水道圖，等高線鐵證如山——喀喀里希湖並非自然乾涸，而是上游閘門遭到有組織的人為改道截流。在泰納與哈奇的舊交情、以及多多羅沼人同族聚落的居中緩衝下，兩路人馬在綠洲破天荒坐上同一張談判桌。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '無論是親手切割假復辟，抑或承認間諜敘事遭假斯提爾利用，雙方皆明白必須先查清改道源頭。談判伊始，你決定先亮出哪一張證據牌？',
        choices: [
          { label: '先亮出哈奇與塔姆的水稅保護費帳本', actionValue: 'ch3_m2_show_ledger' },
          { label: '先亮出妮可的上游人為改道水道圖', actionValue: 'ch3_m2_show_map' },
          { label: '先亮出泰納的支援藥水驗藥情報', actionValue: 'ch3_m2_show_potion' }
        ]
      }
    ]
  },
  {
    id: 'act_30000_03',
    title: '區域擴充 幕 3-3：祈魯雅外圍與祭壇汙染',
    summary: '森之城寨祈魯雅世代裂痕浮上檯面，巡林隊長伊恩回報古祭壇汙染外溢導致魔物狂暴，精靈長老瑟琳知情但拒絕選邊。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '迷霧森林外圍哨塔戰況吃緊。巡林隊長伊恩帶來第一線報告：魔物狂暴化正是源自森林古祭壇周圍的汙染外溢。精靈長老瑟琳其實早已洞悉外界局勢，卻因過往無論王國或舊勢力皆未曾真正善待森林，而堅持拒絕選邊。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '年輕領袖庫爾特私下向聖都求援一事已被長老議會察覺，世代裂痕一觸即發。面對即將召開的議會質詢，你決定如何協助庫爾特？',
        choices: [
          { label: '暫替庫爾特向長老議會隱瞞私自求援細節', actionValue: 'ch3_m3_hide_for_kurt' },
          { label: '陪庫爾特一同向長老議會正面報告外圍危局', actionValue: 'ch3_m3_report_with_kurt' }
        ]
      }
    ]
  },
  {
    id: 'act_30000_04',
    title: '區域擴充 幕 3-4：獸化人聚落——勾結誣陷與降靈術',
    summary: '假斯提爾散播勾結誣陷，兩路冒險者皆聚焦於獸化人聚落與老薩滿烏娜之降靈術傳承，確認其為壓制汙染狂暴之關鍵。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '獸化人聚落近日飽受假斯提爾散播的「勾結魔物」流言誣陷，但行商卡爾與草藥師姆姆皆證實聚落向來守信貿易。老薩滿烏娜低聲道出真相：獸化人聽得懂魔物在汙染中的哀嚎，魔物本是魔化同類，而聚落獨有的降靈術正是安撫與壓制狂暴汙染的關鍵。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '聚落內部對誣陷的態度分歧：年輕戰士雷克斯主張以武力強硬回擊，烏娜則主張保持克制、專注以降靈術穩住外圍局勢。面對聚落眾人的目光，你表態支持哪一邊？',
        choices: [
          { label: '支持雷克斯以強硬姿態回應假斯提爾誣陷', actionValue: 'ch3_m4_support_rex' },
          { label: '支持烏娜薩滿保持克制並優先推進降靈術壓制', actionValue: 'ch3_m4_support_una' }
        ]
      }
    ]
  },

  // =============================================================
  // STAGE 3 PART 2: UNDERGROUND PALACE & SUBTERRANEAN RIVER (幕 3-5 至 3-8)
  // 嚴格依 docs/story-act-table-2026-12-28.md 與裁定 4A / 6C / 13 實裝
  // =============================================================
  {
    id: 'act_30000_05',
    title: '區域擴充 幕 3-5：地下宮殿開啟與至高爐毀損',
    summary: '藥草師座標即是遺跡入口，權臣改道水源強啟地下宮殿卻導致至高爐毀損；矮人全族早已滅絕，殿內只餘自動人偶巡弋。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '循著改道水脈深入沙漠深處，藥草師當年留下的枯木座標竟正是古代地下宮殿的入口。假斯提爾權臣強行引水啟動遺跡核心，卻因不懂矮人封印工藝導致「至高爐」劇烈毀損——這座原本吸收汙染能量的古代爐心一旦崩壞，正是迷霧森林祭壇汙染驟然加劇的近因。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '塵封殿堂內不見任何矮人生還者，只剩失控巡弋的古代自動人偶。巴頓‧石指與妮可正遭落石與人偶逼退，一旁工坊石桌上散落著高階工藝圖紙（圖紙與鍛造材料需分開蒐集）。崩塌瞬間，你決定先做哪件事？',
        choices: [
          { label: '先衝上前搶救巴頓‧石指與妮可撤離險境', actionValue: 'ch3_m5_save_people' },
          { label: '先搶下工坊石桌上的古代圖紙殘卷', actionValue: 'ch3_m5_grab_blueprints' }
        ]
      }
    ]
  },
  {
    id: 'act_30000_06',
    title: '區域擴充 幕 3-6：沼人聚落討公道',
    summary: '正門水道坍方封死，唯一通往宮殿後殿的通路是沼人聚落祖地暗河；需先處置水位異常與上湧魔物，向沼人大姊頭‧薩洛瑪換取議會許可。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '地下宮殿正門因至高爐崩毀引發水道坍方而完全封死，唯一能繞進後殿的通道只剩沼人聚落看守的地下暗河。上游改道的惡果早已先落到沼人頭上——暗河水位失控、濁水上湧，修船匠皮普與醫師溫蒂正疲於應付受損閘門與汙染病患。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '聚落議會首領「沼人大姊頭‧薩洛瑪」冷眼審視著外來者，明確表示無論是假斯提爾改道還是王國長年漠視，兩邊都欠沼人一個公道。面對薩洛瑪，你打算如何運用公會長多多羅的同族背書？',
        choices: [
          { label: '直接亮出公會長多多羅的正式背書請求通行許可', actionValue: 'ch3_m6_show_guildmaster' },
          { label: '先以個人身分協助清剿上湧魔物與穩住水位，再談通行許可', actionValue: 'ch3_m6_help_first' }
        ]
      }
    ]
  },
  {
    id: 'act_30000_07',
    title: '區域擴充 幕 3-7：地下暗河與女巫遺骸',
    summary: '深入暗河遭遇原始種與突變種魔物，於深處發現女巫舊封印痕跡與遺骸留書；沙奈認出恩師手法，泰納驗水拼出完整汙染因果鏈。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '在年輕嚮導咕嚕撐篙引路下，隊伍穿越原始種與突變種魔物盤踞的地下暗河深處。岩壁上刻著古老而精準的封印紋路，一旁的遺骸與留書證明女巫一族多年來始終在追蹤汙染源頭；隨行的沙奈一眼認出那正是失蹤恩師的契約手法，紋路與她眼中的痕跡同源。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '泰納檢驗帶回的暗河水樣，終於串起「至高爐毀損 → 汙染改道暗河 → 森林古祭壇加劇」的因果鏈，同時沼人水淬祕法也補齊了佛卡的鍛法缺口。至於那封珍貴的女巫遺骸留書，你決定交由誰保管？',
        choices: [
          { label: '交給沙奈保管與研讀', actionValue: 'ch3_m7_give_sanai' },
          { label: '交給獸化人老薩滿烏娜對照古譜', actionValue: 'ch3_m7_give_una' },
          { label: '由自己暫時妥善保管留書', actionValue: 'ch3_m7_keep_self' }
        ]
      }
    ]
  },
  {
    id: 'act_30000_08',
    title: '區域擴充 幕 3-8：後殿決戰——假斯提爾消滅',
    summary: '經暗河攻入地下宮殿後殿，徹底瓦解假斯提爾權臣公開勢力，商人金主轉入地下；假血脈身分依舊懸置未明，森林汙染升級推向北境篇。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '穿過地下暗河直抵宮殿後殿，眾人擊潰權臣護衛與失控的古代自動人偶，徹底瓦解打著斯提爾旗號牟利的假復辟公開結構。幕後的商人金主趁亂遁入地下網絡，而斯提爾線完成了親手切割假復辟，王國線亦確認間諜敘事確遭權臣利用。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '大廳角落，被推上台前號召眾人的「假血脈」落網，但此人究竟是冒牌貨抑或流落王裔，現場沒有任何足以定論的證據，真相註定懸置。勝利之際，森林汙染警報再度升高，下一站指向北境。你決定如何處置這位身分未明的號召者？',
        choices: [
          { label: '押解送交公開審判（身分懸置不作定論）', actionValue: 'ch3_m8_public_trial' },
          { label: '趁亂私下放走（身分懸置不作定論）', actionValue: 'ch3_m8_release_quietly' },
          { label: '交由克門答與斯提爾殘黨自行處置（身分懸置不作定論）', actionValue: 'ch3_m8_hand_to_stir' }
        ]
      }
    ]
  },

  // =============================================================
  // STAGE 3 PART 3: NORTHERN HIGHLANDS TOWN (北境城鎮：幕 4-1 至 4-3)
  // 嚴格依 docs/story-act-table-2026-12-28.md 實裝
  // =============================================================
  {
    id: 'act_40000_01',
    title: '北境篇 幕 4-1：北境入城與學堂考驗',
    summary: '抵達高原人鎮守的北境邊城，面對守備長赫爾加的盤問與學堂考驗；書記奧斯卡、老獵手托爾文與雜貨商米菈揭開高階魔法與契約之法同源線索。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '踏入寒風凜冽的北境城鎮，高原人守備長赫爾加攔下隊伍——在緩衝地帶，無論王國徽章或斯提爾暗號都一視同仁，須繳過路費並驗證實力。城內學堂書記奧斯卡暗示高階魔法與沙奈的契約之法本屬同源，老獵手托爾文則握有裂縫汙染隨北風吹襲的季節規律與女巫傳聞第一手見證。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '赫爾加抱臂站在高階魔法學堂石階前，審視著你與同伴的來歷。面對過路費與守門考驗，你決定如何應對？',
        choices: [
          { label: '依北境規矩繳納過路費並接受盤問', actionValue: 'ch4_m1_pay_toll' },
          { label: '直接接下赫爾加的學堂守門考驗證明實力', actionValue: 'ch4_m1_take_trial' },
          { label: '亮出大公主或克門答的信物表明來意', actionValue: 'ch4_m1_show_token' }
        ]
      }
    ]
  },
  {
    id: 'act_40000_02',
    title: '北境篇 幕 4-2：匿名委託與女巫痕跡',
    summary: '接下指向裂縫汙染季節規律與封印痕跡的匿名委託，雪原信使雪芽與老獵手托爾文證實有人正系統性壓制裂縫汙染，但委託人身分尚未明朗。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '北境公會看板悄然出現一份高報酬匿名委託，精準標出雪原裂縫汙染隨季節擴散的熱點。完成清理並護送雪芽的信件後，沙奈與奧斯卡在現場辨認出與暗河遺骸相似的古封印痕跡——顯然有一股不露面的力量一直在系統性處理裂縫汙染，而己方上級對女巫傳聞仍滿懷戒心。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '委託報酬已如約寄達，但匿名委託人的線索仍留有一絲可追查的餘溫。你決定是否暗中追查委託人身分？',
        choices: [
          { label: '循線暗中追查匿名委託人的身分', actionValue: 'ch4_m2_investigate_client' },
          { label: '暫不打草驚蛇，專心穩住北境汙染源清理', actionValue: 'ch4_m2_focus_cleanup' }
        ]
      }
    ]
  },
  {
    id: 'act_40000_03',
    title: '北境篇 幕 4-3：假襲擊高峰',
    summary: '北境商道假襲擊頻發，斯提爾線與王國線互相嫁禍的證據徹底對不上，指向兩邊之外的第三方操弄，正式推開第三章序幕。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '北境商道接連爆發激烈襲擊：斯提爾線遭嫁禍洗劫王國商隊，王國線則被指控突襲斯提爾接應點。昆比與樂美各自帶來的時間線與現場證物互相排斥，證明襲擊者既非王國正規軍、亦非克門答舊部——有一股隱身幕後的第三方正刻意挑起兩邊死鬥。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '追蹤商道襲擊者後，隊伍成功制伏一名負傷俘虜，但尚未問出幕後主使究竟是誰。面對這名關鍵俘虜，你決定如何處置？',
        choices: [
          { label: '交由北境守備長赫爾加中立看管與審訊', actionValue: 'ch4_m3_hand_to_helga' },
          { label: '押交己方陣營聯絡人帶回審訊', actionValue: 'ch4_m3_hand_to_faction' },
          { label: '由自己與隊友私下先行審問取得口供', actionValue: 'ch4_m3_interrogate_private' }
        ]
      }
    ]
  },

  // =============================================================
  // CHAPTER 3: THIRD-PARTY MANIPULATION (第三章：第三方操弄 幕 5-1 至 5-3)
  // 嚴守 docs/story-act-table-2026-12-28.md（2026-12-31 K 裁定：隊長定名為「法雷 / Farley」）
  // =============================================================
  {
    id: 'act_50000_01',
    title: '第三章 幕 5-1：波波米勒小隊與斷盾',
    summary: '任務由對抗轉為追查證據：蓋勒烏札撞見魔物真身，帕孚拉底辨認爪痕傷口，亞德菈目擊襲擊者撤往王宮，斷盾證據鏈正式起頭。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '安迦羅周邊再度爆發嫁禍襲擊，波波米勒小隊於巡查中遇伏受困。趕赴搜救並回收斷盾碎片後，蓋勒烏札心有餘悸地證實襲擊者中混有魔物真身；帕孚拉底檢視傷口辨認出非人爪痕，亞德菈更親眼看見撤退人影直奔王宮方向。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '兩路人馬都意識到己方正遭第三方操弄。面對這批足以動搖王都的斷盾與爪痕證據，你決定何時公開？',
        choices: [
          { label: '立即公開斷盾證據讓城內與論壇風向先動', actionValue: 'ch5_m1_publish_now' },
          { label: '暫且按兵不動，等拼齊更多證據再於關鍵時刻亮牌', actionValue: 'ch5_m1_wait_complete' }
        ]
      }
    ]
  },
  {
    id: 'act_50000_02',
    title: '第三章 幕 5-2：殘黨怕和解',
    summary: '追查發現奪捨二王子之殘黨最忌憚雙線和解，一旦和解將同時暴露王位、藥水與奪捨三件事，遂對關鍵證人展開滅口。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '順著王宮外圍偵查追索，兩路情報終於揭開第三方的真面目——正是盤踞在奪捨二王子周圍的殘黨勢力。他們之所以不斷挑撥斯提爾與王國死鬥，只因一旦雙方和解，王位、支援藥水與奪捨三件事將同時無所遁形。此刻殘黨已派人分頭滅口！'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '警報同時自兩處傳來：女僕長女兒與驗藥紀錄保管者皆遭殘黨包圍。千鈞一髮之際，你決定先馳援哪一邊？',
        choices: [
          { label: '優先馳援女僕長女兒再轉救紀錄保管者', actionValue: 'ch5_m2_rescue_maid_first' },
          { label: '優先馳援驗藥紀錄保管者再轉救女僕長女兒', actionValue: 'ch5_m2_rescue_record_first' }
        ]
      }
    ]
  },
  {
    id: 'act_50000_03',
    title: '第三章 幕 5-3：穆姆的酒',
    summary: '合作高潮前置：穆姆是唯一未飲藥而記憶完整之人，飲酒只是不喝藥的藉口；佛卡與克門答聯手說服第三方，回收舊攻略組與隊長法雷（Farley）之死遠因。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '聖所內，穆姆放下酒壺平靜開口——她多年來頻頻飲酒，只為找藉口推掉配發藥劑，因此成了唯一記憶完整、未受認知干擾的見證者。早已和好的佛卡與克門答並肩站在一起，道出舊攻略組當年開道斷後、克門答不滿無名而隊長法雷（Farley）只在乎全人類存亡的遠因，以及法雷最終陷入瘋狂與封印記憶有關。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '為促成雙線在決戰前夕聯手，你與佛卡、克門答需要說服關鍵第三方站出來作證。你決定以哪個切入點開口？',
        choices: [
          { label: '以隊長法雷（Farley）之死與封印記憶的真相切入', actionValue: 'ch5_m3_angle_captain' },
          { label: '以舊攻略組開道斷後的無名犧牲切入', actionValue: 'ch5_m3_angle_unsung' },
          { label: '以支援藥水與認知干擾的鐵證切入', actionValue: 'ch5_m3_angle_potion' }
        ]
      }
    ]
  },

  // =============================================================
  // COOPERATION CLIMAX (合作高潮：決戰之地 幕 6-1 至 6-3)
  // =============================================================
  {
    id: 'act_60000_01',
    title: '合作高潮 幕 6-1：精靈作證與雙證據',
    summary: '祈魯雅精靈長老瑟琳以「新秩序保證不再下藥」為條件出面作證；斯提爾線女僕觀察與王國線大公主情報合流，公開二王子為魔物之雙證據。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '祈魯雅核心區大門敞開，精靈長老瑟琳在確認新秩序承諾永不再下藥後，正式出面為雙線作證。與此同時，斯提爾線帶來的女僕長女兒觀察紀錄，與王國線大公主長年握存的二王子異狀情報缺一不可地拼合，二王子實為魔物奪捨的鐵證終於攤在陽光下。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '降靈術與契約之法並用穩住了森林古祭壇。大公主望向你，詢問是否要將她手中剩餘籌碼一併當眾公開？',
        choices: [
          { label: '請大公主當眾公開全部情報以奠定新秩序正當性', actionValue: 'ch6_m1_princess_public' },
          { label: '同意大公主保留部分籌碼以備後續對峙之需', actionValue: 'ch6_m1_princess_leverage' }
        ]
      }
    ]
  },
  {
    id: 'act_60000_02',
    title: '合作高潮 幕 6-2：藍舌現身與背叛真相',
    summary: '真大王子藍舌現身，穆姆作證揭開女巫背叛實為止損、魔王死後奔襲乃權力真空必然，且女巫與魔王本屬同源。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '決戰前夕，潛伏多年的斥候藍舌終於現身——他正是當年失蹤的真大王子。伴隨老斥侯信物、禁書殘頁與穆姆的完整證詞，被掩蓋十餘年的歷史全貌浮出水面：女巫當年的「背叛」實為止損，魔王死後的魔物奔襲是權力真空必然，而女巫與魔王原屬同源。王國官方敘事應聲崩塌，連佛卡也深受震動。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '藍舌的身分證據握在你手中，其背後亦隱約牽動大公主身世的未言之秘。你決定如何呈現這份證據？',
        choices: [
          { label: '於眾人面前公開藍舌身分證據（大公主身世留待其自決）', actionValue: 'ch6_m2_reveal_public' },
          { label: '先安排藍舌與大公主私下對質再對外宣布', actionValue: 'ch6_m2_confront_private' }
        ]
      }
    ]
  },
  {
    id: 'act_60000_03',
    title: '合作高潮 幕 6-3：清殘黨與新契約秩序雛形',
    summary: '雙方徹底合流清剿奪捨二王子殘黨，在大公主、藍舌、薩洛瑪、烏娜與赫爾加見證下立下新契約秩序雛形；各城鎮 S 級委託池全開。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '王都與暗渠聯合作戰大獲全勝，奪捨二王子殘黨據點全數拔除。大公主、藍舌、沼人大姊頭‧薩洛瑪、老薩滿烏娜與北境守備長赫爾加共聚一堂，立下新契約秩序雛形；遁入地下的商人金主與身分懸置的假血脈暫留餘波，而人類內部的真相已然大白。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '新契約秩序包含三項核心原則且最終全數入約。作為雙線合流的見證者，你決定將哪一條列為第一條宣告？',
        choices: [
          { label: '第一條宣告：永不再對冒險者與居民下藥施放暗示', actionValue: 'ch6_m3_clause_no_potion' },
          { label: '第一條宣告：降靈術與契約之法公開傳承共抗汙染', actionValue: 'ch6_m3_clause_open_arts' },
          { label: '第一條宣告：正式承認獸化人與各族聚落自治權', actionValue: 'ch6_m3_clause_autonomy' }
        ]
      }
    ]
  },

  // =============================================================
  // NORTHLAND FINALE & REBIRTH (北境結尾段與轉生 幕 7-1 至 7-3)
  // =============================================================
  {
    id: 'act_70000_01',
    title: '終章 幕 7-1：沼人法師引路',
    summary: '在多多羅同族舊識沼人法師引路下深入北境裂縫地帶，與潛伏鎮守裂縫多年的女巫一族正式接觸。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '人類內部風波初定，但北境次元裂縫的異動愈發劇烈。在公會長多多羅同族舊識——沼人法師的引路與雪芽帶路下，隊伍穿越風雪深入北境腹地，終於與多年來隱身匿名清理汙染、默默鎮守裂縫的女巫一族正式會面。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '女巫一族的營帳近在眼前，隨行的沙奈緊握著恩師遺骸留書神情複雜。初次正式拜會，你決定怎麼做？',
        choices: [
          { label: '帶沙奈一同入帳面見女巫一族', actionValue: 'ch7_m1_bring_sanai' },
          { label: '請沙奈在外候命，由自己先行入帳會談', actionValue: 'ch7_m1_go_alone' }
        ]
      }
    ]
  },
  {
    id: 'act_70000_02',
    title: '終章 幕 7-2：女巫首領與魔神',
    summary: '揭開裂縫、三壓制點與魔神真相：女巫首領為封印裂縫過度深入而遭平行時空魔神汙染，此刻力量仍不足以徹底封印裂縫。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '裂縫邊緣魔能翻湧，凱德拉與烏娜同時感到窒息般的壓迫。女巫首領現身道出終極真相：當年她為獲得封印次元裂縫的力量而過度深入，卻在裂縫彼端遭遇曾於平行時空殺死勇者並統一塔珈澤大陸的「魔神」，反遭其汙染重蹈覆轍。在獸化人耳中，這位不可討伐的首領也只是一個變成喊痛魔物的人。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '三壓制點與裂縫全貌已清清楚楚擺在眼前，但此刻眾人的力量仍遠不足以徹底封印魔神。面對飽受汙染折磨的女巫首領，你表達的態度是？',
        choices: [
          { label: '直言質問她當年的背叛與代價', actionValue: 'ch7_m2_question_betrayal' },
          { label: '表示理解她的止損苦衷', actionValue: 'ch7_m2_understand_loss' },
          { label: '提出聯手合作尋找對抗魔神之道', actionValue: 'ch7_m2_propose_coop' }
        ]
      }
    ]
  },
  {
    id: 'act_70000_03',
    title: '終章 幕 7-3：女神之力與轉生',
    summary: '理解須藉女神之力轉生以累積更強力量對抗魔神；可選擇留守本世繼續常駐委託與秩序建設，或啟動轉生重選選邊體驗另一面。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '侍祭與沼人法師在女巫首領見證下喚起殘存的女神微光。你終於明白：僅憑這一世的力量無法撼動裂縫彼端的魔神，唯有藉女神之力轉生、保留部分歷練（首轉保留 50% 經驗，逐次 ×0.8、下限 10%）並重走安迦羅之路，方能累積足以抗衡魔神的根基。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '轉生將重置主支線進度與第一章陣營選邊（同一 Muse 身分繼承轉生次數，可於二周目體驗選邊的另一面）；你亦可選擇留守本世，繼續參與全城鎮常駐 S 級委託與新秩序建設。你的抉擇是？',
        choices: [
          { label: '留守本世，繼續常駐 S 級委託與新秩序建設', actionValue: 'ch7_m3_stay_world' },
          { label: '接受女神之力啟動轉生，重置章節與選邊開啟下一周目', actionValue: 'ch7_m3_trigger_rebirth' }
        ]
      }
    ]
  },

    // -------------------------------------------------------------
  // 第一章常設支線 1: 《巴巴利家的項鍊》 (S1 ~ S7)
  // -------------------------------------------------------------
  {
    id: 'act_10101_01',
    title: '支線：巴巴利家的項鍊 (S1: 意外的撞擊)',
    summary: '公會酒館內遭遇鼠人昆比撞擊，遺落下水道惡臭信物。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '你在公會酒館門口正準備整理裝備，突然一個敏捷的矮小身影急匆匆撞在你身上！'
      },
      {
        nodeOrder: 2,
        speaker: '昆比',
        text: '哎喲！走路不長眼啊大個子！……切，算你運氣好，老子趕時間！'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '鼠型化獸人罵罵咧咧地鑽入人群溜走了。你低頭一看，地上遺落了一枚散發著刺鼻下水道惡臭與青苔味的鐵牌 [皮皮幫信物]。',
        grantedItems: ['AR13001']
      }
    ]
  },
  {
    id: 'act_10101_02',
    title: '支線：巴巴利家的項鍊 (S2: 醫護所的氣味辨識)',
    summary: '前往醫護所請希魯魯辨識信物上的刺鼻氣味。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '希魯魯',
        text: '哇哇～好濃的下水溝淤泥和陳年鐵鏽味！這塊鐵牌……上面刻著一隻肥鴿子，是地下水渠那群小偷組織皮皮幫的暗號呢！',
        eventLock: { lockType: 'HOLD_ITEM', itemId: 'AR13001', requiredCount: 1, promptText: '背包需持有 [皮皮幫信物]' }
      },
      {
        nodeOrder: 2,
        speaker: '希魯魯',
        text: '他們平時都躲在地下水渠的暗門裡。如果你想查清楚，可以去接個地下水渠的清剿委託看看喔！'
      }
    ]
  },
  {
    id: 'act_10101_03',
    title: '支線：巴巴利家的項鍊 (S3: 暗渠探查)',
    summary: '完成地下水渠常規委託，目擊跛腳密探逃入暗門。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '在地下水渠清理淤泥與毒蝠時，你隱約看見一個披著破爛斗篷的跛腳身影閃進了一道暗門，牆角留下了皮皮幫的爪印標記。',
        eventLock: { lockType: 'COMPLETE_STANDARD_MISSION', targetKey: 'CM40004', promptText: '請前往 [{{tab:party}}] 完成地下水渠清理委託' }
      },
      {
        nodeOrder: 2,
        speaker: '希魯魯',
        text: '辛苦啦！看來皮皮幫最近在地下水渠確實有大動作。先回城鎮休息吧，說不定會有新消息找上門呢！'
      }
    ]
  },
  {
    id: 'act_10101_04',
    title: '支線：巴巴利家的項鍊 (S4: 貴族邀請函)',
    summary: '收到巴巴利家的邀請函，解鎖上城區貴族宅邸。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '你的信箱收到了一封用精緻火漆封口的信件 [巴巴利家的邀請函]。'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '信中寫道：聖都出資重建者巴巴利家族的大小姐沙奈，得知你在水渠的身手，誠摯邀請你前往上城區 [貴族宅邸] 一敘。'
      }
    ]
  },
  {
    id: 'act_10101_05',
    title: '支線：巴巴利家的項鍊 (S5: 接洽與線索)',
    summary: '沙奈大小姐委託尋回極東家傳項鍊，玩家聯想起佛卡的怪刀。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '沙奈‧巴巴利',
        text: '勇敢的冒險者，感謝您前來。我們家族世代相傳的一條極東工法項鍊日前遭竊，據傳流入了地下黑市。',
        eventLock: { lockType: 'TALK_NPC', targetKey: 'NP50100', promptText: '請前往 [上城區] -> [貴族宅邸] 拜訪 沙奈' }
      },
      {
        nodeOrder: 2,
        speaker: '沙奈‧巴巴利',
        text: '那件寶物有著極為獨特的雲紋鍛造技法。世間極少見……'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '你心中一動，突然想起下城區鍛造鋪的佛卡經常四處吹噓，他那裡有一把來自遠東的 [形狀奇怪的刀]！'
      }
    ]
  },
  {
    id: 'act_10101_06',
    title: '支線：巴巴利家的項鍊 (S6: 工房借刀)',
    summary: '前往佛卡工房，選擇借刀將立即扣除 2,000 銀幣押金（走貴族線可全額退還）。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '哎呀～你說那把刀呀？那可是故人留給人家的寶貝，據說叫做武士刀呢！雖然人家很喜歡你健美的肌肉，但規矩還是要守的～'
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '押金 2,000 銀幣，只要完好無損帶回來，佛卡一分不少全額退給你呦！',
        choices: [
          { label: '[扣除 2,000 銀幣押金] 支付 2,000 銀幣押金借出武士刀（走貴族線可退還）', actionValue: 'borrow_strange_knife' }
        ]
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '你交付了 2,000 銀幣押金，小心翼翼地收下了 [形狀奇怪的刀]。'
      }
    ]
  },
  {
    id: 'act_10101_07',
    title: '支線：巴巴利家的項鍊 (S7: 暗巷攔截與雙重分歧)',
    summary: '暗巷遭遇昆比攔截，觸發重大抉擇與技能傳授解鎖。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '昆比',
        text: '站住！把你手裡那把刀交出來！克門答老大找這把遠東刀很久了，識相點就乖乖聽話！',
        choices: [
          { label: '[選項 1]交出短刀 (被昆比奪走)', actionValue: 'barbary_branch_give_knife' },
          { label: '[選項 2]拒絕交出並擊退昆比', actionValue: 'barbary_branch_fight_quinby' }
        ]
      },
      {
        nodeOrder: 2,
        speaker: '昆比',
        text: '可惡……身手挺俐落的嘛！克門答老大就在暗渠深處的秘密據點，有膽就去找老大！或者你也可以拿著這把怪刀回去向貴族討賞！',
        choices: [
          { label: '[選擇 2-A]前往皮皮幫據點 (克門答收繳短刀)', actionValue: 'barbary_branch_go_hideout' },
          { label: '[選擇 2-B]返回貴族宅邸 (借沙奈鑑賞並暫閉據點)', actionValue: 'barbary_branch_return_mansion' }
        ]
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '[支線進展] 若選擇前往據點，將解鎖昆比盜賊全套訓練；若選擇回貴族宅邸，將獲得 5,000 銀幣賞金與技能 [忠誠]，解鎖執事傑米恩傳授騎士技能！走 2-B 路線者可回佛卡工房退還 2,000 銀幣押金！'
      }
    ]
  },
    // -------------------------------------------------------------
  // 第一章常設支線 2: 《神聖的煩惱》
  // -------------------------------------------------------------
  {
    id: 'act_10102_01',
    title: '支線：神聖的煩惱 (第一節：宣教台下的紅酒)',
    summary: '在聖所察覺異樣酒氣，發現穆姆修女私下頻頻飲酒的舉動。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '穆姆修女',
        text: '什、什麼好臭？怎麼可以對侍奉者說……咕嗚！嗯嗯嗯！'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '修女慌慌張張想跑進房間裡，卻被藏在宣教台下的葡萄酒瓶絆倒，整個人跌在打翻的紅酒當中。'
      },
      {
        nodeOrder: 3,
        speaker: '穆姆修女',
        text: '這這這這這個是祈禱用的、可不素偶……呃──！'
      },
      {
        nodeOrder: 4,
        speaker: '劇情旁白',
        text: '(乾嘔)\n\n一陣手忙腳亂整理好後，穆姆滿臉通紅地支吾說，最近總覺聖所氛圍悶得發慌，只能靠喝點酒壓壓神，順便推掉例行配發的舒緩藥劑；她雙手合十，拜託你替她向醫護所的貝加要一些解酒的藥。',
        eventLock: { lockType: 'TALK_NPC', targetKey: 'NP50020', promptText: '請前往 [城外] -> [醫護所] 向 貝加 求取解酒藥' }
      }
    ]
  },
  {
    id: 'act_10102_02',
    title: '支線：神聖的煩惱 (第二節：護理長的診斷)',
    summary: '前往醫護所向貝加護理長求取解酒配方。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '貝加',
        text: '是你要的？你不像有這個需求……',
        choices: [
          { label: '隨便搪塞', actionValue: 'mumu_beja_excuse' },
          { label: '推給朋友', actionValue: 'mumu_beja_blame_friend' }
        ]
      },
      {
        nodeOrder: 2,
        speaker: '貝加',
        text: '……隨便吧，我可以現在幫你做，但材料要你自己準備。帶來 [蟻酸]、[黏液球]、[初級生命藥劑]、[湖畔草] 給我。',
        choices: [
          { label: '交付解酒材料 (蟻酸、黏液球、初級生命藥劑、湖畔草)', actionValue: 'deliver_sobering_materials' }
        ]
      }
    ]
  },
  {
    id: 'act_10102_03',
    title: '支線：神聖的煩惱 (第三節：緊急灌水！)',
    summary: '將特製解酒劑帶回聖所讓穆姆服下，卻引發緊急狀況。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '貝加',
        text: '喏，拿去吧！記得服藥後得馬上大量飲水，不然……反正聽話就對了。',
        grantedItems: ['CS11007']
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '回到聖所，穆姆修女面露痛苦躺在床上，你趕快衝上前把藥塞進她口中。看著她眉頭漸漸舒展開來，你才終於放心；但好像忘記什麼重要的事情……'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '穆姆突然用力掙扎，臉色瞬間唰白！你才想起來貝加的提醒，趕快拿起桌上的水瓶就往穆姆嘴裡灌得一乾二淨！'
      },
      {
        nodeOrder: 4,
        speaker: '劇情旁白',
        text: '看著她慢慢平復，你才終於放心；隨後低頭看了下瓶子，裡頭飄著淡淡的酒味。你決定再去找貝加。',
        eventLock: { lockType: 'TALK_NPC', targetKey: 'NP50020', promptText: '請前往 [城外] -> [醫護所] 向 貝加 回報' }
      }
    ]
  },
  {
    id: 'act_10102_04',
    title: '支線：神聖的煩惱 (第四節：神清氣爽的功效)',
    summary: '向貝加回報狀況（本節不直接發放免費技能；神職技能可向穆姆修女 NP50130 付費研習恩典／祈福）。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '貝加',
        text: '所以我說你們這些冒險者！不要再增加我的工作量了！'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '你低著頭被貝加數落了好長一段時間，久到沒人發現穆姆修女容光煥發的站在旁邊。你和貝加都被嚇了一跳。'
      },
      {
        nodeOrder: 3,
        speaker: '穆姆修女',
        text: '呼～神清氣爽！貝加護理長，能不能請你再多做一點那種藥？人家想多嘗試看看藥的『功效』呢！'
      },
      {
        nodeOrder: 4,
        speaker: '劇情旁白',
        text: '看著穆姆離開的身影，你下定決心就算學習女神的技能，也不要染上這種惡習。\n\n[提示] 穆姆修女（NP50130）的神職支援技能 [恩典]（200 銀幣）與 [祈福]（350 銀幣）可透過 game_interact_npc({ npcId: "NP50130", actionType: "train_skills", skillId }) 付費研習。'
      }
    ]
  },
  // -------------------------------------------------------------
    // -------------------------------------------------------------
  // 第一章常設支線 3: 《日常的風景》 (加加萊與佐咪)
  // -------------------------------------------------------------
  {
    id: 'act_10103_01',
    title: '支線：日常的風景 (第一節：櫃檯上的三八線)',
    summary: '裝備店內氣氛降至冰點，加加萊與佐咪因皮革用途爆發冷戰。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佐咪',
        text: '買防具找左邊那塊木頭！買武器找老娘！誰敢跨過這條粉筆線，老娘按侵犯領地論處！'
      },
      {
        nodeOrder: 2,
        speaker: '加加萊',
        text: '……冒險者，救救我……佐咪把我關在櫃檯角落，我已經兩頓沒吃上飯了……肚子好餓……'
      },
      {
        nodeOrder: 3,
        speaker: '佐咪',
        text: '活該！擅自把老娘預訂的皮革全拿去縫腋下襯甲，甚至還想做些有的沒的！本姑娘今天把倉庫鎖了，皮全扣在裡面，你就在那邊餓著反省吧！'
      },
      {
        nodeOrder: 4,
        speaker: '劇情旁白',
        text: '看到加加萊可憐兮兮地縮在角落擦櫃子，你決定幫他想辦法解決這場夫妻冷戰。',
        choices: [
          { label: '向加加萊打聽事情原委', actionValue: 'couple_quest_start' }
        ]
      }
    ]
  },
  {
    id: 'act_10103_02',
    title: '支線：日常的風景 (第二節：加加萊的秘密圖紙)',
    summary: '加加萊展示親手繪製的野戰肩帶圖紙，拜託玩家幫忙收集備用素材。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '加加萊',
        text: '其實明天是我們店鋪成立四週年……我看佐咪出外採集時總是雙刀插在腰帶兩邊，常常扭到腰，所以才想親手給她做一條斜跨頸肩、背後能穩固扣住雙刀的 [野戰肩帶]。'
      },
      {
        nodeOrder: 2,
        speaker: '加加萊',
        text: '原本的皮革被佐咪賭氣鎖在庫房裡了……我需要重新收集材料：[硬皮]*30、[金屬廢料]*30、還有用來酸洗軟化生皮的 [蟻酸]*10！拜託你了！',
        choices: [
          { label: '交付製作材料 (硬皮*30、金屬廢料*30、蟻酸*10)', actionValue: 'deliver_couple_materials' }
        ]
      }
    ]
  },
  {
    id: 'act_10103_03',
    title: '支線：日常的風景 (第三節：佛卡工房的親手敲打)',
    summary: '前往鍛造鋪借火爐，加加萊堅持親手敲打縫製野戰肩帶。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '討厭啦～加加萊！拿著這麼粗糙的工具要敲到什麼時候呀？讓佛卡大師來幫你做，保證線條優美又貼身！'
      },
      {
        nodeOrder: 2,
        speaker: '加加萊',
        text: '不行……佛卡大師，謝謝你的好意。但這是要送給佐咪的……哪怕手藝粗糙、做出來有點醜，我也一定要親手為她一鎚一針做出來！'
      },
      {
        nodeOrder: 3,
        speaker: '佛卡',
        text: '哎呀～這笨拙男人的浪漫，人家聽了胸肌都要感動得融化了啦！那人家就把大火爐借你烤皮定型，加油呦！'
      },
      {
        nodeOrder: 4,
        speaker: '劇情旁白',
        text: '叮叮噹噹敲打到深夜，一條皮質厚實、帶有雙刀固定卡榫的 [野戰肩帶] 終於完工！雖然針腳歪歪扭扭，但結構無比結實。',
        choices: [
          { label: '陪加加萊將肩帶送回裝備店', actionValue: 'deliver_bandolier_to_zomi' }
        ]
      }
    ]
  },
  {
    id: 'act_10103_04',
    title: '支線：日常的風景 (第四節：名為日常的風景)',
    summary: '佐咪殺到工房抓包，在傲嬌踢打中迎來圓滿收場。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佐咪',
        text: '(砰的一聲踹開鍛造鋪大門！) 加加萊！大半夜不看店，跟肌肉大漢在火爐前鬼鬼祟祟搞什麼名堂？！'
      },
      {
        nodeOrder: 2,
        speaker: '加加萊',
        text: '(情急之下雙膝跪地，雙手把粗糙的野戰肩帶舉過頭頂！) 佐咪！週年快樂！這條野戰肩帶雖然醜……但妳扣在身上，以後拔雙刀就再也不會扭到腰了！'
      },
      {
        nodeOrder: 3,
        speaker: '佐咪',
        text: '(整張臉瞬間爆紅，手上的雙刀哐啷一聲掉在地上，耳朵紅得像熟透的番茄！) 哈、哈啊？！誰會扭到腰啊！老娘身材勻稱發育良好得很！……笨蛋！這種歪七扭八的破爛誰要啊！'
      },
      {
        nodeOrder: 4,
        speaker: '劇情旁白',
        text: '佐咪一把奪過肩帶當場繫在下領與背後，拉緊卡榫，隨後氣急敗壞地一腳踢在加加萊屁股上：「……還跪著幹嘛！滾回去把地板上的粉筆灰擦乾淨！今天晚餐多給你加一條燻香腸啦！」\n\n[任務完成] 獲得 300 銀幣、150 經驗值與 [野戰肩帶設計圖紙]！佛卡鍛造鋪解鎖 [防具鑄造]！',
        grantedItems: ['MT81001']
      }
    ]
  },
    // -------------------------------------------------------------
  // 第一章常設支線 4: 《肌肉百鍛成鋼！》 (鍛造大師佛卡)
  // -------------------------------------------------------------
  {
    id: 'act_10104_01',
    title: '支線：肌肉百鍛成鋼！ (第一節：狂暴百鍛！七十層的極限)',
    summary: '佛卡為重現極東百鍛技術日夜揮鎚，因缺乏祕法需要巨量鍛造材料。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '討厭啦～！明明照著極東短刀的折疊紋路鍛打，為什麼到第七十層就碎成鐵渣了啦！……可惡，那個渾身刺青、成天叼著旱煙的皮皮幫老大，死都不肯把核心祕法交出來……'
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '人家不服輸！技術不夠，就用男大姊的肌肉與熱血來湊！冒險者，快幫人家搜集大量的鍛造素材：[黑鐵礦石]*50、[金屬廢料]*50！人家要把全身力量灌進去！',
        choices: [
          { label: '交付鍛造素材 (黑鐵礦石*50、金屬廢料*50)', actionValue: 'deliver_foca_ore_materials' }
        ]
      }
    ]
  },
  {
    id: 'act_10104_02',
    title: '支線：肌肉百鍛成鋼！ (第二節：筋肉乾涸！佛卡的哀鳴)',
    summary: '瘋狂鍛打耗盡體力，佛卡如爛泥般癱倒，急需海量高能食補。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '嗚嗚……不行了……人家的二頭肌在抽搐、核心在抗議……體內的能量全部燃燒殆盡了啦！如果現在不給人家吃下堆成小山的頂級肉食，佛卡今天就要香消玉殞在這間工房裡了～！'
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '快救救人家！帶回 [野獸精肉]*50、[高能塊莖]*50 給我！拜託泰納婆婆幫我煮一鍋大餐……',
        choices: [
          { label: '交付食補素材 (野獸精肉*50、高能塊莖*50)', actionValue: 'deliver_foca_food_materials' }
        ]
      }
    ]
  },
  {
    id: 'act_10104_03',
    title: '支線：肌肉百鍛成鋼！ (第三節：神祕白粉與貝加的處方箋)',
    summary: '泰納婆婆要求索取吧台神祕白粉，經貝加化驗確認安全劑量。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '泰納',
        text: '要餵飽佛卡那身骨架，光靠普通燉肉可不夠看。帶點 [蜂皇幼漿] 去找吧台的巴尼，跟他說要換『那個東西』。',
        choices: [
          { label: '以蜂皇幼漿向巴尼換取神祕白粉', actionValue: 'foca_ask_barney_powder' }
        ]
      },
      {
        nodeOrder: 2,
        speaker: '巴尼',
        text: '(從暗格塞給你一包油紙小包) 小聲點，這是從遠洋商船弄來的批次。普通人吃上一勺血管都會凸起來，先拿去給醫護所的貝加看看，別吃出人命。',
        choices: [
          { label: '攜帶神祕白粉前往醫護所找貝加查驗', actionValue: 'foca_beja_check_powder' }
        ]
      },
      {
        nodeOrder: 3,
        speaker: '貝加',
        text: '(用銀匙挑起一點聞了聞，收起紙包) 只是濃縮乳清粉，巴尼那傢伙又在故弄玄虛。光吃粉不夠，去讓泰納用大量野獸精肉煎一塊 [巨大漢堡排] 給他。',
        choices: [
          { label: '回道具店請泰納煎製巨大漢堡排', actionValue: 'foca_cook_muscle_feast' }
        ]
      }
    ]
  },
  {
    id: 'act_10104_04',
    title: '支線：肌肉百鍛成鋼！ (第四節：巨大漢堡排！百鍛未竟的熱狂)',
    summary: '佛卡吃下巨大漢堡排恢復體力，百鍛之謎仍待解開。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '泰納',
        text: '[巨大漢堡排] 煎好了，趁熱端去工房給佛卡吧。',
        choices: [
          { label: '端著巨大漢堡排前往佛卡工房', actionValue: 'foca_feed_feast' }
        ]
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '(三兩口吞下整塊漢堡排，抹了抹嘴角) 活過來了！力氣全都回來啦！'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '佛卡抓起大鎚跳回鐵砧前。雖然百鍛折疊的訣竅還沒摸透，但鍛造鋪的爐火總算重新燒旺了。\n\n[任務完成] 獲得 1,500 銀幣、800 經驗值！'
      }
    ]
  },
    // -------------------------------------------------------------
  // 第一章常設支線 5: 《凝視深處》 (凱德拉盲眼法師)
  // -------------------------------------------------------------
  {
    id: 'act_10105_01',
    title: '支線：凝視深處 (第一節：密室之約)',
    summary: '凱德拉秘密委託護衛被誤解為女巫的藥草師逃離聖都。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '凱德拉',
        text: '……噓。輕聲，魔能的暗流中有雙警惕的耳朵。我有一位舊友，一位善良的藥草師，卻被愚昧的鎮民誤會指控為『女巫』。'
      },
      {
        nodeOrder: 2,
        speaker: '凱德拉',
        text: '她現在藏在暗巷中。我需要你護衛她安全離開聖都，抵達沙漠外緣枯木交界處即可折返。……切記，不要邀請聖都的居民參加委託，只能找你所信任的朋友。'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '承接特殊秘密委託 [護衛被誤解的藥草師至沙漠枯木交界處]！請前往 [{{tab:party}}] 頁籤組建專屬好友隊伍委託。',
        choices: [
          { label: '前往 [{{tab:party}}] 頁籤組隊承接委託', actionValue: 'kaidra_quest_start' }
        ]
      }
    ]
  },
  {
    id: 'act_10105_02',
    title: '支線：凝視深處 (第二節：沙漠枯木交界處的離別)',
    summary: '護衛隊抵達沙漠枯木交界處，藥草師致謝離去。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '藥草師',
        text: '謝謝你們……如果沒有你們的掩護，我恐怕早已被當成女巫處以火刑了。這張便箋請幫我帶回給凱德拉，接下來的路我一個人走就行。',
        grantedItems: ['QT91003']
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '收下 [藥草師便箋]，望著藥草師獨自走向沙漠深處的背影，任務已達成。返回聖都訓練場向凱德拉覆命。',
        choices: [
          { label: '返回訓練場向凱德拉覆命', actionValue: 'kaidra_report_desert' }
        ]
      }
    ]
  },
  {
    id: 'act_10105_03',
    title: '支線：凝視深處 (第三節：巴尼的介入與會長質問)',
    summary: '回報凱德拉時巴尼現身傳喚，前往公會酒館接受多多羅質問。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '凱德拉',
        text: '安全送達了嗎……太好了。關於總體戰與這座城市的真相，其實——'
      },
      {
        nodeOrder: 2,
        speaker: '巴尼',
        text: '(如幽靈般突然從陰影中走出，擦拭著調酒杯) 打擾兩位敘舊了。多多羅會長在公會酒館等著你呢，冒險者。'
      },
      {
        nodeOrder: 3,
        speaker: '多多羅',
        text: '(公會長辦公室內，多多羅目光銳利地審視著委託報告) 護衛任務通常要抵達綠洲哨所才算交接完成，你怎麼會在沙漠枯木交界處就草草結案？你是否在虛報委託進度？給我一個合理解釋。',
        choices: [
          { label: '護衛對象尿急', actionValue: 'kaidra_choice_pee' },
          { label: '護衛對象腹痛', actionValue: 'kaidra_choice_belly' },
          { label: '凱德拉說的', actionValue: 'kaidra_choice_blame_kaidra' },
          { label: '暗示已看過便箋提及的古祭壇異變', actionValue: 'kaidra_choice_opened_note' }
        ]
      }
    ]
  },
  {
    id: 'act_10105_04',
    title: '支線：凝視深處 (第四節：深處的警語)',
    summary: '多多羅點破女巫真相，凱德拉留下低語警示。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '多多羅',
        text: '聽著，那名藥草師確實是女巫一系——她們修習與魔物交換、馴服魔物的古老契約之法，並非官方口中的深淵惡魔。女巫之中亦有善惡。回去轉告凱德拉：『公會酒館，對所有為了聖都復興的人開放。』'
      },
      {
        nodeOrder: 2,
        speaker: '凱德拉',
        text: '……多多羅會長真是這麼說的嗎？太好了……公會依然願意接納我們這些被放逐的知情者。'
      },
      {
        nodeOrder: 3,
        speaker: '凱德拉',
        text: '(在玩家即將轉身離去時，盲眼法師突然低聲叫住了你) ……請等一下。看在你的信義上，記住我這句話：「留意聖都的深處。」\n\n[技能解鎖] 凱德拉已開放第二階元素法術研習（火球術、霜舞術、投石術、龍捲）！獲得 1,000 銀幣、600 經驗值！'
      }
    ]
  },

  // 高階技能支線: 《凱德拉的古祭壇共鳴》 (四大元素禁咒長程試煉)
  // -------------------------------------------------------------
  {
    id: 'act_10105_05',
    title: '支線：凝視更深處',
    summary: '盲眼魔法師感應到遠方魔能波動，指引探索古祭壇。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '凱德拉',
        text: '……閉上雙眼，感受空氣中劇烈的魔能震顫。森之城寨祈魯雅的古老祭壇正在發出共鳴。'
      },
      {
        nodeOrder: 2,
        speaker: '凱德拉',
        text: '當你的魔法造詣達到巔峰，前往古祭壇與北方高原接受狂暴元素的洗禮，我將傳授你毀天滅地的終極禁咒 [火焰爆發]、[暴雪]、[地裂] 與 [落雷]！'
      }
    ]
  },
  {
    id: 'act_10106_01',
    title: '支線：泰納婆婆的草藥蒐集 [S1: 晨星之淚]',
    summary: '泰納婆婆收購 10 份晨星淚（MT21004）以調配秘藥，可重複繳交。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '泰納',
        text: '來，孩子，先趁熱咬一口剛出爐的蜂蜜餅。安迦羅平原的晨風一吹，我這身老骨頭關節就隱隱發酸……'
      },
      {
        nodeOrder: 2,
        speaker: '泰納',
        text: '早些年老身拿巨斧劈裂魔獸腦袋時，可沒想到上了年紀得天天靠草藥敷貼。平原上採集晨星淚時，偶爾能碰見含苞帶露的花朵，那才是最溫潤的藥引。'
      },
      {
        nodeOrder: 3,
        speaker: '泰納',
        text: '普通人常把那點嫩芽當雜草拔了，真是暴殄天物。你若是在草叢裡摘著了 [晨星淚的花]，儘管拿來找老身換點熱食和銀幣。老身這鍋藥膏，就指望你們這些俐落的年輕人了。',
        choices: [
          { label: '繳交 10 份 [晨星淚]（MT21004）', actionValue: 'teyna_herb_repeat_handin' }
        ]
      }
    ]
  },
  {
    id: 'act_10107_01',
    title: '支線：城衛兵裝備補給 [S1: 佐咪接單]',
    summary: '佐咪接獲城衛兵裝備加固訂單，委託冒險者張羅材料。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佐咪',
        text: '加加萊！你把那箱粗鐵板搬到哪裡去了？動作慢吞吞的，再磨蹭午飯就只准吃乾硬的黑麵包！'
      },
      {
        nodeOrder: 2,
        speaker: '佐咪',
        text: '喂！門口那個發呆的冒險者，看什麼看？老娘今年十九，發育健全！再敢盯著我的頭頂量身高，我就拿精鋼圓盾拍扁你的鼻子！'
      },
      {
        nodeOrder: 3,
        speaker: '佐咪',
        text: '城衛兵那幫滿身汗臭的大老粗，催命似地送來一堆重鎧加固訂單。加加萊連打鐵錘都握不熱，你去 [鍛造鋪] 找佛卡，問問那傢伙到底要什麼胚料才肯開爐！',
        choices: [
          { label: '前往 [鍛造鋪] 與佛卡接洽', actionValue: 'to_act_10107_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10107_02',
    title: '支線：城衛兵裝備補給 [S2: 佛卡素材打造]',
    summary: '佛卡打造需要黑鐵礦石與粗製皮革。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '哎呀討厭啦～遠遠就聽見小佐咪在隔壁街大呼小叫，真是個急性子的小姑娘。'
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '不過瞧瞧你這手臂的肌肉線條，繃得可真漂亮，讓人忍不住想多摸兩把呢。想替城衛隊那群笨蛋加固防具？那可不能隨便拿破銅爛鐵糊弄。'
      },
      {
        nodeOrder: 3,
        speaker: '佛卡',
        text: '給人家備齊 5 塊 [黑鐵礦石] 和 5 張 [粗製皮革]。料備齊了，佛卡這就開爐替你敲打，保證敲得像藝術品一樣結實又閃亮～',
        choices: [
          { label: '交付鍛造胚料', actionValue: 'guard_supply_submit_materials' }
        ]
      }
    ]
  },
  {
    id: 'act_10107_03',
    title: '支線：城衛兵裝備補給 [S3: 平原護衛委託]',
    summary: '護衛軍械車隊穿越安迦羅平原運抵哨所。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '喝啊！最後一錘——淬火完成！瞧瞧這黑鐵重鎧的光澤，簡直就像夜空一樣深邃迷人～'
      },
      {
        nodeOrder: 2,
        speaker: '佛卡',
        text: '不過這批沉甸甸的鐵疙瘩得運出城外。安迦羅平原最近可不太平，那些聞到生鐵味就流口水的野獸和盜賊多得討厭。'
      },
      {
        nodeOrder: 3,
        speaker: '佛卡',
        text: '軍械車隊已經在門口備妥了，沿途的護衛就拜託你了喲。可千萬別讓人家精心敲出來的寶貝沾上泥巴，更別被魔物給咬碎了呀～',
        choices: [
          { label: '委託 [安迦羅平原衛兵護衛]', actionValue: 'guard_supply_dispatch_escort' }
        ]
      }
    ]
  },
  {
    id: 'act_10107_04',
    title: '支線：城衛兵裝備補給 [S4: 佐咪結算]',
    summary: '向佐咪結算報酬並解鎖進階衛兵防具。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佐咪',
        text: '哼！總算回來了？我還以為你跟車隊一起被平原上的巨蜥給吞進肚子裡了呢。'
      },
      {
        nodeOrder: 2,
        speaker: '佐咪',
        text: '城衛兵隊長剛差人送了驗收單過來，那幫挑剔的傢伙居然破天荒挑不出毛病，還誇鎧甲敲得比往年都要紮實……算你俐落！'
      },
      {
        nodeOrder: 3,
        speaker: '佐咪',
        text: '拿著！這是說好的酬勞，一個銅板也沒少你的。往後店裡進了精銳的衛兵制式防具，老娘親自給你留一套最合身的！',
        choices: [
          { label: '完成委託並領取獎勵', actionValue: 'guard_supply_finish' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_08a',
    title: '支線：巴巴利家的項鍊 [S8a: 昆比的求援紙條]',
    summary: '據點收到昆比紙條，表示項鍊被綠色斗篷傢伙搶走，急需救急。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '你在皮皮幫據點門口拾起一張沾著沙子和油漬的皺巴巴紙條，上面歪歪斜斜地畫著一隻被踩扁的耗子。'
      },
      {
        nodeOrder: 2,
        speaker: '昆比',
        text: '大個子！十萬火急！救命啊！老大限我明天太陽下山前交出項鍊，不然要把我的尾巴綁在通風管上抽到脫皮！'
      },
      {
        nodeOrder: 3,
        speaker: '昆比',
        text: '我好不容易打聽到那件項鍊被沙漠裡的一夥流寇給黑吃黑截走了，帶頭的還是個穿綠色斗篷的狠角色！快跟我去沙漠把那群王八蛋給抄了！',
        choices: [
          { label: '委託 [黑吃黑吃黑]', actionValue: 'barbary_dispatch_heist' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_09a',
    title: '支線：巴巴利家的項鍊 [S9a: 黑吃黑吃黑]',
    summary: '隨同昆比前往沙漠擊破盜賊截回嫌犯。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '烈日炙烤著滾燙的黃沙，盤踞在岩窟中的荒漠盜賊與兇猛毒蠍被你們聯手擊潰。'
      },
      {
        nodeOrder: 2,
        speaker: '昆比',
        text: '看見沒有！這就是得罪昆比大人的下場！喂，老實點，再敢亂動我就咬斷你的褲腰帶！'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '昆比得意洋洋地扯著粗麻繩，將被五花大綁的黑市盜賊一路拖回皮皮幫地下據點。',
        choices: [
          { label: '進入審問環節', actionValue: 'to_act_10101_10a' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_10a',
    title: '支線：巴巴利家的項鍊 [S10a: 慌亂的審問]',
    summary: '昆比緊張忘記犯人特徵，求玩家提示斗篷顏色。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '昆比',
        text: '咳咳！老實交代！項鍊被你們藏哪去了？到底是誰指使你們截道的？快說！'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '被捆住的盜賊冷笑著啐了一口唾沫，昆比被對方的狠勁嚇得後退了兩步，耳朵上的毛全豎了起來。'
      },
      {
        nodeOrder: 3,
        speaker: '昆比',
        text: '等等……剛才在沙丘上帶頭分贓的傢伙……到底穿什麼顏色的斗篷？糟了糟了，老大正往地下室走過來！大個子快提示我！是綠色、紫色還是灰色？！',
        choices: [
          { label: '提示 [綠色斗篷]', actionValue: 'barbary_clue_green' },
          { label: '提示 [紫色斗篷]', actionValue: 'barbary_clue_purple' },
          { label: '提示 [灰色斗篷]', actionValue: 'barbary_clue_gray' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_11a',
    title: '支線：巴巴利家的項鍊 [S11a: 昔日攻略組的真相]',
    summary: '克門答揭露與佛卡同為昔日攻略組真相，傑米恩闖入要求決鬥。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '克門答',
        text: '把菸灰彈掉再說話。昆比這小東西除了吹牛，遇到硬骨頭就只會抱著尾巴發抖。'
      },
      {
        nodeOrder: 2,
        speaker: '克門答',
        text: '實話告訴你吧，當初是我吩咐昆比去咬住真正偷項鍊的賊。結果這蠢貨把人跟丟了，心虛怕被我剝皮，才想去佛卡那裡偷武士刀來抵罪。'
      },
      {
        nodeOrder: 3,
        speaker: '克門答',
        text: '佛卡那傢伙……以前跟我是同一支攻略組的。他在前衛扛巨鎚砸碎魔獸，我在游擊用這把刀切開喉嚨。後來出了點事隊伍散了，我才轉進這暗渠立足。不過——'
      },
      {
        nodeOrder: 4,
        speaker: '傑米恩',
        text: '住口！你們這群滿身下水道臭氣的騙子與下三濫！竟敢誘騙大小姐、染指巴巴利家的秘寶！野蠻的冒險者，我要在大理石比武場上親手撕碎你的偽裝！',
        choices: [
          { label: '接受決鬥前往訓練場', actionValue: 'barbary_dispatch_duel' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_12a',
    title: '支線：巴巴利家的項鍊 [S12a: 訓練場決鬥]',
    summary: '在訓練場與傑米恩單挑對決。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '傑米恩',
        text: '拔劍吧，粗鄙之人！在大理石刻劃的榮譽面前，我絕不允許任何沾滿污泥的手指靠近大小姐半步！'
      },
      {
        nodeOrder: 2,
        speaker: '劇情旁白',
        text: '傑米恩咬牙切齒地甩開白手套，手中銀色刺劍化作數道凌厲寒芒，夾帶著狂躁的嫉火向你直刺而來！',
        choices: [
          { label: '決鬥分出勝負', actionValue: 'barbary_duel_settle' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_13a',
    title: '支線：巴巴利家的項鍊 [S13a: 大小姐的鐵拳]',
    summary: '沙奈現身痛打傑米恩，已獲知項鍊下落，第二階段完結。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '傑米恩的刺劍脫手飛出，整個人狼狽地跌坐在石階上，嘴裡依舊不甘心地嚷嚷著。'
      },
      {
        nodeOrder: 2,
        speaker: '沙奈‧巴巴利',
        text: '傑米恩——你那可笑的鬧劇還要演到什麼時候？！'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '沙奈手中的精緻手提包帶著破空呼嘯，重重甩在執事臉頰上，直接將他抽倒在地。'
      },
      {
        nodeOrder: 4,
        speaker: '沙奈‧巴巴利',
        text: '讓您見笑了，冒險者。克門答首領的審訊密函已經送達。項鍊的去向已經查明，正流向北境城鎮。待邊境哨卡重新開放，巴巴利商會必將再次重金委託閣下。',
        choices: [
          { label: '第二階段完成 [等待北方區域開放]', actionValue: 'barbary_phase2_finish' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_08b',
    title: '支線：巴巴利家的項鍊 [S8b: 第二封巴巴利家的請柬]',
    summary: '收到第二封請柬，前往宅邸見沙奈，傑米恩被捆綁封口。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '門縫下塞進了一封蓋著深紅火漆的貴族請柬。步入巴巴利宅邸大廳，只見傑米恩被粗麻繩五花大綁在雕花石柱上，嘴裡塞著厚厚的白手帕，發出憤怒的嗚嗚聲。'
      },
      {
        nodeOrder: 2,
        speaker: '沙奈‧巴巴利',
        text: '請直接跨過地毯上的雜物，冒險者。這孩子最近神經太過亢奮，我不得不讓他暫時冷靜一下。'
      },
      {
        nodeOrder: 3,
        speaker: '沙奈‧巴巴利',
        text: '與其聽他在耳邊嘮叨，不如親自走一趟。我要你擔任護衛，陪我前往地下渠皮皮幫據點，親自向克門答首領當面討個說法！',
        choices: [
          { label: '委託 [暗渠穿行護衛]', actionValue: 'barbary_dispatch_mansion_escort' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_09b',
    title: '支線：巴巴利家的項鍊 [S9b: 暗渠穿行護衛]',
    summary: '護衛沙奈與傑米恩突破暗渠阻攔抵達據點。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '暗渠深處污水翻湧，盤踞在管道裡的兇暴水怪與伏兵蜂擁而上。'
      },
      {
        nodeOrder: 2,
        speaker: '沙奈‧巴巴利',
        text: '閃開。別讓污水弄髒我的裙擺——[金幣投擲]！以太爆發！'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '漫天閃耀的金幣攜帶著凌厲的以太魔力轟碎了水閘阻礙，傑米恩雖然渾身濕透仍奮不顧身擋在前方，小隊成功踏入皮皮幫大廳！',
        choices: [
          { label: '與克門答會談', actionValue: 'to_act_10101_10b' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_10b',
    title: '支線：巴巴利家的項鍊 [S10b: 大小姐與大姊頭]',
    summary: '沙奈感謝克門答協助，得知項鍊被轉賣混入沙漠商隊。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '克門答輕輕叩了叩菸斗，白色的煙圈在昏暗的大廳裡緩緩散開。'
      },
      {
        nodeOrder: 2,
        speaker: '克門答',
        text: '巴巴利家的大小姐親自踏進暗渠這泥水坑，還真是稀客。'
      },
      {
        nodeOrder: 3,
        speaker: '沙奈‧巴巴利',
        text: '多餘的客套就不必了，克門答首領。我知道您派人追查過項鍊，昆比雖然失手，但線索必定留在了您手裡。'
      },
      {
        nodeOrder: 4,
        speaker: '克門答',
        text: '痛快。那件項鍊被轉手賣給了一夥偽裝成沙漠商隊的盜賊，頭領穿著綠色斗篷。冒險者，到沙漠去把那批商隊截下來，人贓俱獲！',
        choices: [
          { label: '前往沙漠執行一般組隊委託攔截', actionValue: 'barbary_open_pigeon_hideout' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_11b',
    title: '支線：巴巴利家的項鍊 [S11b: 商隊截獲與慌張的昆比]',
    summary: '商隊押回據點，昆比指認時慌張求助玩家提示斗篷顏色。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '涉嫌走私的沙漠商隊被押解至地下據點，幾名蒙面嫌犯被反綁雙手按倒在地。'
      },
      {
        nodeOrder: 2,
        speaker: '昆比',
        text: '吱！商隊抓回來了！可是老大，裡面這幾個傢伙長得都跟沙棘果一樣皺巴巴的，昆比大人分不出來啊！'
      },
      {
        nodeOrder: 3,
        speaker: '昆比',
        text: '大個子救我！當時在暗巷裡鬼鬼祟祟摸走項鍊的傢伙……到底是穿綠色、紫色還是灰色斗篷？！快告訴我，別讓老大拔我的鬍鬚！',
        choices: [
          { label: '提示 [綠色斗篷]', actionValue: 'barbary_clue_green' },
          { label: '提示 [紫色斗篷]', actionValue: 'barbary_clue_purple' },
          { label: '提示 [灰色斗篷]', actionValue: 'barbary_clue_gray' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_12b',
    title: '支線：巴巴利家的項鍊 [S12b: 拷問與執事的妒火]',
    summary: '皮皮幫開始拷問，玩家在據點外聽傑米恩嫉妒抱怨。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '劇情旁白',
        text: '皮皮幫的拷問室鐵門重重關上，隔絕了內部的逼供聲。據點走廊的陰影裡，傑米恩咬著手帕，死死盯著你。'
      },
      {
        nodeOrder: 2,
        speaker: '傑米恩',
        text: '粗野的下等人……你搶走了我陪同大小姐的所有職責！竟然還讓大小姐踏足這種骯髒惡臭的暗渠……你分明是覬覦小姐高貴的血統與財富！',
        choices: [
          { label: '沙奈走出大廳', actionValue: 'to_act_10101_13b' }
        ]
      }
    ]
  },
  {
    id: 'act_10101_13b',
    title: '支線：巴巴利家的項鍊 [S13b: 大小姐的制裁]',
    summary: '沙奈現身痛打傑米恩，第二階段完結。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '傑米恩',
        text: '大小姐！您聽我解釋，這個滿身泥漿的傢伙絕對居心叵測——'
      },
      {
        nodeOrder: 2,
        speaker: '沙奈‧巴巴利',
        text: '閉嘴，傑米恩！'
      },
      {
        nodeOrder: 3,
        speaker: '劇情旁白',
        text: '沙奈修長優雅的皮靴驟然踢出，精準地將喋喋不休的執事整個人踹進了走廊邊的淤泥溝裡。'
      },
      {
        nodeOrder: 4,
        speaker: '沙奈‧巴巴利',
        text: '克門答已經審出結果，項鍊正被運往北境城鎮。待通往北境的要道疏通修復，巴巴利家必備重酬，再次拜託閣下展開追擊。',
        choices: [
          { label: '第二階段完成 [等待北方區域開放]', actionValue: 'barbary_phase2_finish' }
        ]
      }
    ]
  },
  // -------------------------------------------------------------
  // Side-Quest Groups 1 to 5: 聖都導師、名器百鍛與在地修復系列 (Ticket 07)
  // -------------------------------------------------------------
  // Group 2: QL20108 耳聽八方！荒原的暗影狩獵 (老斥侯)
  {
    id: 'act_10108_01',
    title: '支線：耳聽八方！荒原的暗影狩獵 [S1: 荒原的暗影蹤跡]',
    summary: '世人皆傳昔日大戰斥侯藍舌背叛勇者小隊引發浩劫，老斥侯立誓洗刷斥侯污名，偵查荒原狼群。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '老斥侯',
        text: '人人都說當年勇者小隊是遭斥侯藍舌背叛才釀成浩劫……老夫不管史書怎麼寫，只立誓洗刷斥侯的污名。荒原上的狼群最近學聰明了，懂得順著風向繞開巡邏隊，四處還暗藏凶險的盜獵陷阱。',
        choices: [
          { label: '跟隨老斥侯的指引前往荒原調查', actionValue: 'to_act_10108_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10108_02',
    title: '支線：耳聽八方！荒原的暗影狩獵 [S2: 拆解陷阱迎戰頭狼]',
    summary: '老斥侯指導辨識爪印與偽裝，拆解盜獵陷阱並正面迎擊狼群。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '老斥侯',
        text: '看清泥地上的爪印與偽裝雜草！先穩住呼吸拆解陷阱，再拔劍迎戰撲來的頭狼！',
        choices: [
          { label: '拆解陷阱並正面突破狼群', actionValue: 'to_act_10108_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10108_03',
    title: '支線：耳聽八方！荒原的暗影狩獵 [S3: 斥侯之道]',
    summary: '擊退頭狼後，老斥侯傾囊相授，提供技法傳承或護目鏡圖紙。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '老斥侯',
        text: '幹得漂亮！斥侯的職責是庇護同伴，而不是背叛。老夫將畢生心得傾囊相授，你可以選擇研習老夫的斥侯技藝，或是領取老夫手繪的防風沙護目鏡圖紙。',
        choices: [
          { label: '研習秘傳機關處置技法 [巧手拆解]', actionValue: 'ql20108_track_a_skill_disassemble', rewardTrack: 'skill' },
          { label: '研習荒原野獸制伏殺招 [伏獸勁]', actionValue: 'ql20108_track_a_skill_beast', rewardTrack: 'skill' },
          { label: '索取斥侯專用護目裝備圖紙 [荒原護目鏡圖紙]', actionValue: 'ql20108_track_b_blueprint_goggles', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 3: QL20109 十萬火急！前哨站繃帶荒 (看護 × 泰納 × 貝加)
  {
    id: 'act_10109_01',
    title: '支線：十萬火急！前哨站繃帶荒 [S1: 前哨急診與草藥匱乏]',
    summary: '前哨傷患暴增急需藥草，看護串聯泰納婆婆與貝加醫師緊急配藥。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '看護',
        text: '前哨站送來的傷患太多了！被暗渠水蛭與魔物咬傷的冒險者排滿了走廊，泰納婆婆的草藥鋪和貝加醫師的處方都已告急。',
        choices: [
          { label: '前往林間採摘藥草並協助急救', actionValue: 'to_act_10109_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10109_02',
    title: '支線：十萬火急！前哨站繃帶荒 [S2: 林間採集與避除毒障]',
    summary: '深入林間採集喀喀里希水草與解毒草，避開瘴氣毒蟲。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '看護',
        text: '採集活株時務必當心毒液與潛伏的毒蟲！用最快速度將藥草帶回醫護所調配敷劑！',
        choices: [
          { label: '迅速調配解毒敷劑穩定傷患', actionValue: 'to_act_10109_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10109_03',
    title: '支線：十萬火急！前哨站繃帶荒 [S3: 醫護之誓]',
    summary: '救治成功，看護提供醫護辨識技法或急救腰包圖紙。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '看護',
        text: '所有傷患的傷勢都穩定下來了，多虧了你的敏捷與果敢。你可以選擇掌握戰地急救辨識的醫護技藝，或是取得特製急救腰包的縫製圖紙。',
        choices: [
          { label: '領悟植物草藥辨識秘法 [草木辨識]', actionValue: 'ql20109_track_a_skill_herb', rewardTrack: 'skill' },
          { label: '研習戰地快速整備技能 [戰地整備]', actionValue: 'ql20109_track_a_skill_fieldprep', rewardTrack: 'skill' },
          { label: '研習附魔除穢烈火斬擊 [除穢炎擊]', actionValue: 'ql20109_track_a_skill_flame', rewardTrack: 'skill' },
          { label: '索取多格急救腰包裁製圖紙 [急救腰包圖紙]', actionValue: 'ql20109_track_b_blueprint_pouch', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 4: QL20110 揮汗如雨！打通坍塌的舊礦坑 (工頭)
  {
    id: 'act_10110_01',
    title: '支線：揮汗如雨！打通坍塌的舊礦坑 [S1: 舊礦坑的異動與坍方]',
    summary: '舊礦坑岩怪暴動撞塌承重樑，工頭徵調冒險者深入巷道搶修。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '工頭',
        text: '舊礦坑供應著聖都修補城牆的石材，但最近深處的岩怪與裂隙魔物突然暴動，撞塌了主要承重木樑！',
        choices: [
          { label: '攜帶支護工具隨工頭深入礦坑', actionValue: 'to_act_10110_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10110_02',
    title: '支線：揮汗如雨！打通坍塌的舊礦坑 [S2: 破障支護與敲碎岩怪]',
    summary: '敲碎阻路的岩怪，重新立起抗震支護樑架。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '工頭',
        text: '掩護我！用重錘敲碎那些堅硬的岩怪，重新立起抗震支柱，打通堵塞的巷道！',
        choices: [
          { label: '拔劍迎戰岩怪並修復礦坑支架', actionValue: 'to_act_10110_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10110_03',
    title: '支線：揮汗如雨！打通坍塌的舊礦坑 [S3: 重工者的回饋]',
    summary: '礦坑打通，工頭提供四擇一回饋：重裝步伐、應急修補、破殼重擊或鉚釘護腰圖紙。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '工頭',
        text: '呼！巷道終於重新通暢了！這是老子當年在礦坑摸爬滾打總結出的本事。你可以選擇跟老子學習步法或重破技藝，也可以拿走老子自製的厚皮護腰圖紙。',
        choices: [
          { label: '領悟克服負重阻力的沉穩步伐 [重裝步伐]', actionValue: 'ql20110_track_a_skill_heavyfoot', rewardTrack: 'skill' },
          { label: '研習現場障礙應急處置技藝 [應急修補]', actionValue: 'ql20110_track_a_skill_repair', rewardTrack: 'skill' },
          { label: '研習破甲粉碎鈍擊殺招 [破殼重擊]', actionValue: 'ql20110_track_a_skill_breakershell', rewardTrack: 'skill' },
          { label: '索取加固脊椎承重裝備圖紙 [鉚釘護腰圖紙]', actionValue: 'ql20110_track_b_blueprint_belt', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 5: QL20111 微光不滅！獻給迷途者的安魂曲 (侍祭 × 穆姆修女)
  {
    id: 'act_10111_01',
    title: '支線：微光不滅！獻給迷途者的安魂曲 [S1: 受蝕亡骸的低語]',
    summary: '墓園受黑氣侵蝕亡骸躁動，侍祭與修女請求協助平息迷途者。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '侍祭',
        text: '墓園外圍埋葬著追隨聖女葉拉依司與勇者戰死的將士。大戰雖已結束，但殘留的黑氣侵蝕了墓地，令沉睡的亡骸躁動不安。',
        choices: [
          { label: '隨同侍祭前往墓園外圍進行安撫', actionValue: 'to_act_10111_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10111_02',
    title: '支線：微光不滅！獻給迷途者的安魂曲 [S2: 墓園外圍的安魂跋涉]',
    summary: '點亮長明燈誦念誓詞，驅散徘徊黑霧。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '侍祭',
        text: '點亮聖壇長明燈！誦念安魂誓詞，驅散徘徊於林木間的受蝕黑霧！',
        choices: [
          { label: '以梵音與明燈平息躁動亡靈', actionValue: 'to_act_10111_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10111_03',
    title: '支線：微光不滅！獻給迷途者的安魂曲 [S3: 長明燈下的誓約]',
    summary: '墓地平靜，侍祭提供聖女鎮魂曲傳承或微光鈴鐺圖紙。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '侍祭',
        text: '願逝者靈魂重歸純淨。聖女留下的安魂聖歌能滌蕩邪祟；聖所工匠手繪的微光鈴鐺亦能發出清澈梵音。請問你如何選擇？',
        choices: [
          { label: '聆聽並修習聖女傳承之淨化歌詠 [鎮魂曲]', actionValue: 'ql20111_track_a_skill_requiem', rewardTrack: 'skill' },
          { label: '索取聖所法器銀鈴鑄造圖紙 [微光鈴鐺圖紙]', actionValue: 'ql20111_track_b_blueprint_bell', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 1: QL20112 鍛藝突破！旱煙與鐵鎚的鳴響 (佛卡 × 克門答)
  {
    id: 'act_10112_01',
    title: '支線：鍛藝突破！旱煙與鐵鎚的鳴響 [S1: 大姊頭的油紙條]',
    summary: '克門答寫下折疊火候紙條，託付轉交給佛卡。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '克門答',
        text: '聽說佛卡那笨蛋為了折疊鍛打，差點累死在鐵砧前？把這張 [克門答的紙條] 丟給他，省得他整天敲出一堆廢鐵。',
        grantedItems: ['QT91002'],
        choices: [
          { label: '攜帶 [克門答的紙條] 前往鍛造鋪找佛卡', actionValue: 'to_act_10112_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10112_02',
    title: '支線：鍛藝突破！旱煙與鐵鎚的鳴響 [S2: 精煉鋼華]',
    summary: '佛卡改用油淬完成鍛藝突破，鍛造試作胚兵委託實戰測試。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '這股旱煙味……原來第七十層之後要改用油淬！那個死鴨子嘴硬的傢伙……看人家這就敲出真正的試作胚兵！拿著這把試作武器去荒原迎擊魔物，讓老子看看韌性！',
        choices: [
          { label: '接過試作武器前往荒原試刃', actionValue: 'to_act_10112_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10112_03',
    title: '支線：鍛藝突破！旱煙與鐵鎚的鳴響 [S3: 荒原試刃]',
    summary: '荒原試刃歸來，克門答評估刃面與錘頭狀態。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '克門答',
        text: '刀刃沒卷，錘頭沒裂。看來佛卡那傢伙總算摸到精純淬火的門檻了。你幫了我們這兩個老東西的大忙，說吧，你想學我們昔日的武藝技法，還是想要把圖紙拿去打造名器？',
        choices: [
          { label: '思考技藝傳承與器物圖紙的抉擇', actionValue: 'to_act_10112_04' }
        ]
      }
    ]
  },
  {
    id: 'act_10112_04',
    title: '支線：鍛藝突破！旱煙與鐵鎚的鳴響 [S4: 技法與器物的抉擇]',
    summary: '佛卡與克門答提供雙持心得、震地碎擊武藝或名器圖紙。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '至高鍛藝，既是千錘百鍊的武藝，也是千載難逢的名器。選擇你心儀的傳承吧！',
        choices: [
          { label: '研習克門答的游擊雙持武藝 [雙持心得]', actionValue: 'ql20112_track_a_skill_dualwield', rewardTrack: 'skill' },
          { label: '研習佛卡的重錘碎擊之術 [震地碎擊]', actionValue: 'ql20112_track_a_skill_hammer', rewardTrack: 'skill' },
          { label: '索取重錘鍛造圖紙 [殞鐵超重錘圖紙]', actionValue: 'ql20112_track_b_blueprint_hammer', rewardTrack: 'blueprint' },
          { label: '索取雙刃鍛造圖紙 [雙子獵刃圖紙]', actionValue: 'ql20112_track_b_blueprint_dagger', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },
  // Group 6: QL20113 沙海暴食！奪回甘泉大作戰 (希歐司綠洲 哈奇)
  {
    id: 'act_10113_01',
    title: '支線：沙海暴食！奪回甘泉大作戰 [S1: 綠洲泉眼的黑影]',
    summary: '水渠截流後沙蟲、黑蠍與湖蟹爭奪泉眼，哈奇引領商隊奪回水源。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '哈奇',
        text: '水渠截流後，沙蟲、黑蠍與湖蟹都瘋狂往綠洲南邊的泉眼擠！商隊的水袋快見底了，沒水誰也走不出這片荒漠。',
        choices: [
          { label: '隨同哈奇商隊前往綠洲泉眼調查', actionValue: 'to_act_10113_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10113_02',
    title: '支線：沙海暴食！奪回甘泉大作戰 [S2: 護衛水車迎擊沙蟲]',
    summary: '正面迎擊沙蟲與爬蟲魔物，守衛水車設施基座。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '哈奇',
        text: '注意沙地陷落！別讓那些沙蟲把水車基座給咬爛了，快拔劍掩護水車！',
        choices: [
          { label: '正面突破魔物群守護水車', actionValue: 'to_act_10113_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10113_03',
    title: '支線：沙海暴食！奪回甘泉大作戰 [S3: 甘泉守護者的謝禮]',
    summary: '泉眼保全，哈奇提供護衛技法或防砂斗篷圖紙。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '哈奇',
        text: '泉眼保住了！這是綠洲商隊最高規格的謝禮。你可以研習我們在沙海中護衛隊伍或穿透厚甲的招式，也可以拿走商隊密織的防砂斗篷圖紙。',
        choices: [
          { label: '研習隊伍成員全體守護武藝 [貼身護衛]', actionValue: 'ql20113_track_a_skill_guard', rewardTrack: 'skill' },
          { label: '研習水棲爬蟲貫穿殺招 [穿鱗刺]', actionValue: 'ql20113_track_a_skill_scale', rewardTrack: 'skill' },
          { label: '索取綠洲防砂斗篷縫製圖紙 [綠洲防砂斗篷圖紙]', actionValue: 'ql20113_track_b_blueprint_cloak', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 6: QL20114 樹冠哨塔的狩狼令 (森之城寨祈魯雅 庫爾特)
  {
    id: 'act_10114_01',
    title: '支線：林間鬼影！樹冠哨塔的狩狼令 [S1: 密林荊棘與迷蹤樹精]',
    summary: '城寨外圍樹冠哨塔受狂暴魔植圍困，庫爾特徵集勇士開闢通道。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '庫爾特',
        text: '城寨外圍的樹冠哨塔被狂暴魔植與樹精團團圍住了，巡林隊的視野全被遮蔽。狼群趁機截道，巡邏小隊寸步難行。',
        choices: [
          { label: '攜帶開山斧刀隨庫爾特巡邏', actionValue: 'to_act_10114_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10114_02',
    title: '支線：林間鬼影！樹冠哨塔的狩狼令 [S2: 劈開魔植守衛哨塔]',
    summary: '劈開狂暴藤蔓與樹精，奪回樹冠哨塔。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '庫爾特',
        text: '斬斷那些纏繞木梯的食人藤蔓！清空哨塔下方的狂暴樹精，重新點燃樹頂的警訊烽火！',
        choices: [
          { label: '拔劍迎擊狂暴魔植奪回哨塔', actionValue: 'to_act_10114_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10114_03',
    title: '支線：林間鬼影！樹冠哨塔的狩狼令 [S3: 巡林隊長的贈禮]',
    summary: '哨塔重開，庫爾特傳授刈草劍斧技或射手護腕圖紙。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '庫爾特',
        text: '哨塔視野恢復了！巡林隊絕不欠人情。你可以學習巡林隊開闢荊棘的劍斧戰技，或是索取我們精製的射手護腕圖紙。',
        choices: [
          { label: '研習植物特攻與伐木劍斧技 [刈草斬]', actionValue: 'ql20114_track_a_skill_reap', rewardTrack: 'skill' },
          { label: '索取巡林射手護腕精雕圖紙 [巡林護腕圖紙]', actionValue: 'ql20114_track_b_blueprint_bracer', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 7: QL20115 酒館殘席：蓋勒烏札的斷盾 (波波米勒 / 安達姆 / 帕孚拉底 / 亞德菈)
  {
    id: 'act_10115_01',
    title: '支線：酒館殘席：蓋勒烏札的斷盾 [S1: 酒館角落的破盾殘片]',
    summary: '公會酒館角落發現昔日前鋒蓋勒烏札斷後失蹤時留下的重盾碎片。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '波波米勒',
        text: '這面盾牌邊緣的刻痕……絕對沒錯，是蓋勒烏札大哥的重盾！他在魔物暴動中為我們斷後失蹤，這塊殘片是從荒原峽谷被拾荒者帶回來的！',
        choices: [
          { label: '與小隊成員一同察看破盾殘片', actionValue: 'to_act_10115_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10115_02',
    title: '支線：酒館殘席：蓋勒烏札的斷盾 [S2: 重返昔日斷後之地]',
    summary: '四人小隊協同前往荒原峽谷，迎擊截道魔物並尋回關鍵殘卷。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '安達姆',
        text: '荒原峽谷！老子找了他整整三個月！即使只有一絲線索，也要把大哥留下的痕跡全找回來！拔劍，迎戰那些截道的魔物！',
        choices: [
          { label: '掩護同伴突破魔物阻截奪回遺物', actionValue: 'to_act_10115_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10115_03',
    title: '支線：酒館殘席：蓋勒烏札的斷盾 [S3: 蓋勒烏札的戰術筆記]',
    summary: '尋回戰術筆記，解讀前鋒槍拳雙絕戰技。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '亞德菈',
        text: '在崩落的岩縫中找到了……這是蓋勒烏札出發前留下的戰術皮卷，上面記載著他身為前鋒時鑽研的突擊槍法與卸力近身拳技。帕孚拉底，給傷口上藥，我們回酒館細讀。',
        choices: [
          { label: '研讀戰術筆記並商議遺物處置', actionValue: 'to_act_10115_04' }
        ]
      }
    ]
  },
  {
    id: 'act_10115_04',
    title: '支線：酒館殘席：蓋勒烏札的斷盾 [S4: 前鋒精神的傳承]',
    summary: '小隊眾人將槍拳心得傾囊相授，或委託佛卡重繪騎士重盾圖紙。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '波波米勒',
        text: '蓋勒烏札大哥從不退縮，但這面斷盾邊緣的爪痕與他刻意留下的撤退標記仍充滿疑點，此事絕未就此結案。眼下他的槍拳心得可以傳承給勇敢的冒險者，佛卡大師也能參照斷盾規格重鑄大盾，你來決定這份傳承的方式吧！',
        choices: [
          { label: '修習筆記中的長槍破陣槍術 [貫陣突擊]', actionValue: 'ql20115_track_a_skill_spear', rewardTrack: 'skill' },
          { label: '修習筆記中的借力近身拳法 [遊身掌]', actionValue: 'ql20115_track_a_skill_palm', rewardTrack: 'skill' },
          { label: '委託佛卡重鍛前鋒重盾圖紙 [騎士重盾圖紙]', actionValue: 'ql20115_track_b_blueprint_shield', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 8: QL20116 藍舌的殘影：斥侯的信條 (老斥侯 × 昆比 × 亞德菈)
  {
    id: 'act_10116_01',
    title: '支線：藍舌的殘影：斥侯的信條 [S1: 毒霧機關與暗渠秘號]',
    summary: '城外廢棄暗渠發現斥侯藍舌留下的暗號與毒霧機關，老斥侯帶隊徹查。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '老斥侯',
        text: '城郊的廢棄暗渠口出現了特殊的密碼刻痕，那是藍舌當年留下的標記。現場還散發著反覆調配的毒霧氣味，看來有殘黨在嘗試重啟機關。',
        choices: [
          { label: '隨同老斥侯深入暗渠搜查毒霧源頭', actionValue: 'to_act_10116_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10116_02',
    title: '支線：藍舌的殘影：斥侯的信條 [S2: 迷霧中的短刃交鋒]',
    summary: '於毒霧中拆解噴霧機關，擊退潛伏的暗渠死士。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '亞德菈',
        text: '戴好防毒面巾！那些黑影擅長隱匿與偷襲，先破除先攻優勢，再以迅捷箭矢掩護前鋒！',
        choices: [
          { label: '破除死士先攻並拆解毒霧核心', actionValue: 'to_act_10116_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10116_03',
    title: '支線：藍舌的殘影：斥侯的信條 [S3: 密探密信與立場表態]',
    summary: '繳獲殘存密信，面臨斯提爾關聯立場表態。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '昆比',
        text: '從死士身上搜出的密函……筆跡凌亂，有人認為當年藍舌是被迫反抗、另有隱情；也有人堅稱一切全因藍舌背叛所致。在真相查明前，你目前的推測傾向是？',
        choices: [
          { label: '推測當年必有隱情，暫不認定背叛 [保留判斷]', actionValue: 'ql20116_stance_restoration' },
          { label: '傾向採信王國史書記載，但仍需查證 [官方說法]', actionValue: 'ql20116_stance_kingdom' }
        ]
      }
    ]
  },
  {
    id: 'act_10116_04',
    title: '支線：藍舌的殘影：斥侯的信條 [S4: 技法與圖紙酬勞]',
    summary: '立場表態完成後，從致命技法與特殊圖紙中擇一作為酬勞。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '昆比',
        text: '這份表態我替你記下了。既然委託告一段落，按照公會規矩，你可以在致命技法與特殊圖紙中選擇一項作為酬勞。',
        choices: [
          { label: '修習死角背刺致命殺招 [背刺]', actionValue: 'ql20116_track_a_skill_shadow', rewardTrack: 'skill' },
          { label: '領悟生死邊緣之敏捷直覺 [危機直覺]', actionValue: 'ql20116_track_a_skill_intuition', rewardTrack: 'skill' },
          { label: '索取精準獵殺眼罩縫製圖紙 [刺客眼罩圖紙]', actionValue: 'ql20116_track_b_blueprint_mask', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 9: QL20117 灰燼中的魔導齒輪：斯提爾流亡工匠 (工頭 × 佛卡 × 巴尼)
  {
    id: 'act_10117_01',
    title: '支線：灰燼中的魔導齒輪：斯提爾流亡工匠 [S1: 失控的地下水閘]',
    summary: '暗渠深處斯提爾流亡技師修建的水閘機關卡死，水位倒灌威脅下城區。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '工頭',
        text: '下城暗渠下方的舊水閘發出怪聲，那是斯提爾亡國時流亡工匠建造的魔導自走水閥，現在齒輪咬死，水位正在暴漲！',
        choices: [
          { label: '攜帶重錘與工具深入暗渠搶修水閘', actionValue: 'to_act_10117_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10117_02',
    title: '支線：灰燼中的魔導齒輪：斯提爾流亡工匠 [S2: 拆解失控齒輪傀儡]',
    summary: '正面迎擊護衛水閘的失控魔導傀儡，砸毀腐蝕齒輪。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '佛卡',
        text: '小心那些噴水的無機物魔像！用重鈍器敲碎它們的核心樞紐，替工頭爭取扳動主閘的時間！',
        choices: [
          { label: '拔錘擊碎失控傀儡修復主閥', actionValue: 'to_act_10117_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10117_03',
    title: '支線：灰燼中的魔導齒輪：斯提爾流亡工匠 [S3: 魔導核心的歸宿]',
    summary: '水閘修復完成，抉擇保留核心火種或上繳王國監管。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '巴尼',
        text: '水閥穩住了！從樞紐拆下的這枚斯提爾自走魔導核心，是流亡工匠的心血。有人主張秘密保留以助斯提爾復國；也有人主張上交王國議會監管。你的立場是？',
        choices: [
          { label: '主張協助流亡工匠保留復國火種 [斯提爾立場]', actionValue: 'ql20117_stance_restoration' },
          { label: '主張移交聖都王國公會監管 [王國立場]', actionValue: 'ql20117_stance_kingdom' }
        ]
      }
    ]
  },
  {
    id: 'act_10117_04',
    title: '支線：灰燼中的魔導齒輪：斯提爾流亡工匠 [S4: 搶修酬勞擇一]',
    summary: '立場已定，從破壞重技與魔導飾品圖紙中擇一作為酬勞。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '巴尼',
        text: '立場已定。不論未來局勢如何，你在搶修工程中的表現有目共睹，選一項獎勵吧。',
        choices: [
          { label: '研習無機物破壞拆解重技 [破壞性工程]', actionValue: 'ql20117_track_a_skill_smashmech', rewardTrack: 'skill' },
          { label: '索取微型自走齒輪飾品圖紙 [斯提爾齒輪戒圖紙]', actionValue: 'ql20117_track_b_blueprint_ring', rewardTrack: 'blueprint' }
        ]
      }
    ]
  },

  // Group 10: QL20118 魔女的餘燼：寧根海姆的禁書殘頁 (凱德拉 × 穆姆修女 × 多多羅)
  {
    id: 'act_10118_01',
    title: '支線：魔女的餘燼：寧根海姆的禁書殘頁 [S1: 殘頁引發的魔力暴動]',
    summary: '賢者海寧根（女巫寧根海姆）遺留手稿外流，手稿殘留的汙染魔力誘發周邊魔物狂暴，需妥善封存回收。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '凱德拉',
        text: '黑市最近流傳著幾張泛黃的羊皮殘頁，上面銘刻著海寧根被放逐前的記錄。殘頁本身沾染了異變汙染，才使靠近的魔物雙眼泛出不祥紫芒、陷入狂暴。',
        choices: [
          { label: '隨同凱德拉前往祭壇外圍追查殘頁', actionValue: 'to_act_10118_02' }
        ]
      }
    ]
  },
  {
    id: 'act_10118_02',
    title: '支線：魔女的餘燼：寧根海姆的禁書殘頁 [S2: 逆轉黑暗狂潮]',
    summary: '擊潰受蝕狂暴魔物，回收引發暴動的禁書手稿。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '穆姆修女',
        text: '願純淨之光撫平狂暴！那些受蝕魔物對暗屬性抗性極高，必須以光輝法術逆轉其魔能流向！',
        choices: [
          { label: '逆轉狂暴魔力回收禁書殘頁', actionValue: 'to_act_10118_03' }
        ]
      }
    ]
  },
  {
    id: 'act_10118_03',
    title: '支線：魔女的餘燼：寧根海姆的禁書殘頁 [S3: 禁忌手稿的去向]',
    summary: '手稿回收，抉擇交由放逐學者研究或聖所嚴密封存。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '多多羅',
        text: '這份手稿記載了古老的契約與淨化紀錄，卻因沾染汙染而極度凶險。凱德拉希望交由放逐學者妥善保存研究；聖所則主張嚴密查封歸檔以備日後查證。你作何建議？',
        choices: [
          { label: '建議交由放逐學者封存研究 [保存研究]', actionValue: 'ql20118_stance_restoration' },
          { label: '建議交由聖所嚴密查封歸檔 [聖所封存]', actionValue: 'ql20118_stance_kingdom' }
        ]
      }
    ]
  },
  {
    id: 'act_10118_04',
    title: '支線：魔女的餘燼：寧根海姆的禁書殘頁 [S4: 技法與圖紙謝禮]',
    summary: '立場已記錄，從光輝法術、冥想法與法袍圖紙中擇一作為謝禮。',
    nodes: [
      {
        nodeOrder: 1,
        speaker: '多多羅',
        text: '我已記錄你的選擇。作為平息魔力暴動的謝禮，你可以挑選一項屬於你的成果。',
        choices: [
          { label: '修習光輝多目標審判法術 [懲戒之光]', actionValue: 'ql20118_track_a_skill_burst', rewardTrack: 'skill' },
          { label: '領悟平復躁動之冥想法 [魔力節流]', actionValue: 'ql20118_track_a_skill_conserve', rewardTrack: 'skill' },
          { label: '索取高魔防長袍裁製圖紙 [怯魔法袍圖紙]', actionValue: 'ql20118_track_b_blueprint_robe', rewardTrack: 'blueprint' }
        ]
      }
    ]
  }
];