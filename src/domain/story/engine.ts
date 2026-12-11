import type {
  ActScript,
  DialogueNode,
  StoryEngineState,
  StoryAdapter,
  ScriptActionType
} from './types';

export const CHAPTER_1_ACTS: Record<string, ActScript> = {
  act_00: {
    actId: 'act_10000_00',
    title: 'Act 0: 適性測驗 (預留位)',
    nodes: [
      {
        id: 'node_00_1',
        speaker: '旁白',
        text: '【適性測驗預留位】在意識的幽深之處，靈魂正靜靜等待甦醒......',
        isSpoken: false
      }
    ]
  },
  act_01: {
    actId: 'act_10000_01',
    title: 'Act 1: 醫務室醒來與認知測驗',
    nodes: [
      {
        id: 'node_01_1',
        speaker: '希魯魯 護理員',
        text: '哎呀呀，你終於醒過來了呀？先躺著別急著起身，我去通知護理長貝加過來……',
        emotionLeft: 'bubble_happy',
        isSpoken: true
      },
      {
        id: 'node_01_2',
        speaker: '旁白',
        text: '你撫著發疼的頭部坐起身，四周飄散著甘菊的微香。你發現自己失去了過往的記憶。請輸入你的名字：',
        isSpoken: false,
        action: 'name_input'
      },
      {
        id: 'node_01_3',
        speaker: '貝加 護理長',
        text: '我是醫護所護理長貝加。現在要對你進行認知與種族適性測驗。在此之前，請聆聽塔迦澤六大種族的起源特徵：',
        isSpoken: true
      },
      {
        id: 'node_01_3_lore',
        speaker: '貝加 護理長',
        text: '純血人類全能均衡；高原人重裝力量；半精靈具元素魔力；半身人靈巧迴避；沼人擅藥草生存；化獸人具野獸狂化爆發。',
        isSpoken: true
      },
      {
        id: 'node_01_3_choice',
        speaker: '貝加 護理長',
        text: '憑藉你殘存的本能，請選擇你靈魂深處認同的種族面板：',
        isSpoken: true,
        action: 'cognitive_test',
        choices: [
          { label: '1. 純血人類 (Human) - 全能均衡', value: 'human' },
          { label: '2. 高原人 (Highlander) - 重裝力量', value: 'highlander' },
          { label: '3. 半精靈 (Half-Elf) - 元素魔力', value: 'half_elf' },
          { label: '4. 半身人 (Halfling) - 靈巧迴避', value: 'halfling' },
          { label: '5. 沼人 (Swamp-Kin) - 藥草生存', value: 'swamp_kin' },
          { label: '6. 化獸人 (Beast-Kin) - 野獸狂化', value: 'beast_kin' }
        ]
      },
      {
        id: 'node_01_4',
        speaker: '貝加 護理長',
        text: '測驗完成！你的身體數據已登錄。請點擊下方 [Action] 標籤前往【公會大廳】尋找公會長多多羅吧！',
        isSpoken: true,
        requiredNpc: '公會大廳'
      }
    ]
  },
  act_02: {
    actId: 'act_10000_02',
    title: 'Act 2: 前往公會與力量歸零',
    nodes: [
      {
        id: 'node_02_1',
        speaker: '巴尼 職員',
        text: '來了來了來了！等等……你的狀態欄……所有屬性數值竟然全部歸零了！？天啊，當初你為了大家付出那麼多……',
        emotionLeft: 'bubble_alert',
        isSpoken: true,
        requiredNpc: '公會大廳'
      },
      {
        id: 'node_02_2',
        speaker: '主角',
        text: '就算你這麼說，我現在也完全不記得自己以前有多厲害啊……',
        isSpoken: true
      }
    ]
  },
  act_03: {
    actId: 'act_10000_03',
    title: 'Act 3: 見公會長與世界觀講述',
    nodes: [
      {
        id: 'node_03_1',
        speaker: '多多羅 公會長',
        text: '呵呵，歡迎來到公會。聖女葉菈依司犧牲、英雄鐘別克斯殞落後，各地魔物湧動。不論你過去曾是誰，只要有守護的心，如今都是聖都不可或缺的冒險者。',
        isSpoken: true,
        requiredNpc: '公會大廳',
        action: 'world_choice',
        choices: [
          { label: '1. 好吧，我會盡力而為。', value: 'accept_reluctant' },
          { label: '2. 那是當然，守護聖都義不容辭！', value: 'accept_confident' }
        ]
      },
      {
        id: 'node_03_2',
        speaker: '多多羅 公會長',
        text: '工欲善其事，必先利其器。請點擊 [Action] 前往【道具店】找泰納婆婆領取補給藥水，再轉交給鍛造鋪的佛卡吧。',
        isSpoken: true,
        requiredNpc: '道具店'
      }
    ]
  },
  act_04: {
    actId: 'act_10000_04',
    title: 'Act 4: 道具店與鍛造鋪',
    nodes: [
      {
        id: 'node_04_1',
        speaker: '泰納婆婆',
        text: '來，孩子，這是你要的紅藥水 x 5！順便嚐嚐婆婆剛烤好的蜂蜜餅，快幫我送去給鍛造鋪的佛卡吧～',
        isSpoken: true,
        requiredNpc: '道具店'
      },
      {
        id: 'node_04_2',
        speaker: '佛卡',
        text: '討厭啦～這是人家幫你特別調校的 [{{item:WP01001}}] 與 [{{item:AR04001}}]！樂美教官正在【訓練場】等你呢，快去吧～',
        isSpoken: true,
        requiredNpc: '鍛造鋪'
      }
    ]
  },
  act_05: {
    actId: 'act_10000_05',
    title: 'Act 5: 訓練場與技能學習',
    nodes: [
      {
        id: 'node_05_1',
        speaker: '樂美教官',
        text: '小菜鳥！在戰場上戰術高於蠻力！選一招基礎技能（強擊/魔彈），把戰術規則給我牢牢記住！',
        isSpoken: true,
        requiredNpc: '訓練場',
        action: 'learn_skill',
        choices: [
          { label: '強擊 (近戰物理)', value: '強擊' },
          { label: '魔彈 (遠程魔法)', value: '魔彈' }
        ]
      },
      {
        id: 'node_05_2',
        speaker: '樂美教官',
        text: '很好！巴尼在【公會大廳】發布了緊急救援委託，請點擊 [{{tab:action}}] 返回【公會大廳】組隊接取任務吧！',
        isSpoken: true,
        requiredNpc: '公會大廳'
      }
    ]
  },
  act_06: {
    actId: 'act_06',
    title: 'Act 6: 首次城外救援與 QTE',
    nodes: [
      {
        id: 'node_06_1',
        speaker: '巴尼 職員',
        text: '緊急情況！希魯魯要去安迦羅平原 1 救援傷員！快建立隊伍，將希魯魯放在輔助位、自己放在前鋒位進行護衛！',
        isSpoken: true,
        action: 'party_setup'
      },
      {
        id: 'node_06_2',
        speaker: '系統',
        text: '遭遇魔物襲擊！傷員被困在黏液中，準備觸發 QTE 救援！',
        isSpoken: false,
        action: 'trigger_qte'
      }
    ]
  },
  act_07: {
    actId: 'act_07',
    title: 'Act 7: 經驗值與升級引導',
    nodes: [
      {
        id: 'node_07_1',
        speaker: '巴尼 職員',
        text: '太棒了！救援大獲全勝！你獲得了豐厚經驗值，快點擊右側角色欄 -> [ 升級 ] 進行屬性加點吧！',
        isSpoken: true,
        action: 'level_up_guide'
      }
    ]
  },
  act_08: {
    actId: 'act_08',
    title: 'Act 8: 黑晶碎片、論壇與拍賣教學',
    nodes: [
      {
        id: 'node_08_1',
        speaker: '多多羅 公會長',
        text: '這是救援時發現的黑色結晶碎片，蘊含的氣息非同尋常。老朽需要時間查證，你先去【冒險者論壇】看看情報吧。',
        isSpoken: true,
        action: 'forum_guide'
      },
      {
        id: 'node_08_2',
        speaker: '泰納婆婆',
        text: '素材除了賣給婆婆做成草藥果凍，也能到論壇拍賣場掛賣給其他冒險者喔～',
        isSpoken: true,
        action: 'shop_auction_guide'
      }
    ]
  },
  act_09: {
    actId: 'act_09',
    title: 'Act 9: 郵件系統教學',
    nodes: [
      {
        id: 'node_09_1',
        speaker: '希魯魯 護理員',
        text: '謝謝你剛才在平原上的護衛！這 1000 銀幣隨感謝信附上，請務必收下～',
        isSpoken: true,
        action: 'shiruru_mail'
      }
    ]
  },
  // 第一章主線 A 路線：希歐司綠洲
  act_101: {
    actId: 'act_101',
    title: '第一章：沙漠躁動與會長的密卷',
    nodes: [
      {
        id: 'node_101_1',
        speaker: '多多羅 公會長',
        text: '平原東側連接的安迦羅沙漠最近沙暴頻繁，沙行魔物有向外擴散的跡象。老朽這裡有一份古老羊皮卷，記載著沙漠深處可能存在化獸人聚落。',
        isSpoken: true
      },
      {
        id: 'node_101_2',
        speaker: '多多羅 公會長',
        text: '先去找巴尼領取行軍水袋與防風斗篷，然後完成一趟沙漠前哨調查吧！',
        isSpoken: true,
        requiredNpc: '巴尼'
      },
      {
        id: 'node_101_3',
        speaker: '巴尼 職員',
        text: '哎呀呀！要去沙漠嗎？那可是大陣仗！拿好這份【沙漠行軍水袋】，出征時記得多帶水和耐熱藥劑喔！',
        isSpoken: true,
        action: 'desert_expedition'
      }
    ]
  },
  act_102: {
    actId: 'act_102',
    title: '第一章：穿越熱砂！喀喀里希湖畔',
    nodes: [
      {
        id: 'node_102_1',
        speaker: '主角',
        text: '在擊退沙蟲的地方發現了這個刻有爪印的水囊，裡面裝的是甘甜的清泉水。',
        isSpoken: true
      },
      {
        id: 'node_102_2',
        speaker: '多多羅 公會長',
        text: '果然沒錯！那是希歐司綠洲的化獸人標誌！沿著喀喀里希地下水脈前進，就能找到他們的聚落。去吧，將這份聖都公會的善意公文交給綠洲商隊長哈奇。',
        isSpoken: true
      },
      {
        id: 'node_102_3',
        speaker: '系統',
        text: '沙漠航路已標記，希歐司綠洲區域正式解鎖！',
        isSpoken: false
      }
    ]
  },
  act_103: {
    actId: 'act_103',
    title: '第一章：綠洲的化獸人盟友',
    nodes: [
      {
        id: 'node_103_1',
        speaker: '米拉',
        text: '歡迎來到喀喀里希湖畔！遠道而來的旅行者，快喝口冰涼的湖水解解渴吧。',
        isSpoken: true
      },
      {
        id: 'node_103_2',
        speaker: '哈奇 商隊長',
        text: '哈哈！多多羅那老學者的親筆信！太好了，我們正愁沙漠魔物阻斷了香料商路呢！從今天起，希歐司綠洲的設施全部對你開放！',
        isSpoken: true
      },
      {
        id: 'node_103_3',
        speaker: '系統',
        text: '主線【希歐司綠洲線】完成！解鎖綠洲設施與沙漠委託池。',
        isSpoken: false
      }
    ]
  },
  // 第一章主線 B 路線：森之城寨祈魯雅
  act_201: {
    actId: 'act_201',
    title: '第一章：林梢的低語與半精靈委託',
    nodes: [
      {
        id: 'node_201_1',
        speaker: '瑟琳',
        text: '年輕的冒險者，我在你的眼神中看到了沉穩與敏銳。安迦羅森林深處的結界正在衰退，你願意助我一臂之力嗎？',
        isSpoken: true
      },
      {
        id: 'node_201_2',
        speaker: '瑟琳',
        text: '先在訓練場向我展示你的戰術素養吧，若能熟練運用進階技能，我便認可你的實力。',
        isSpoken: true,
        action: 'train_skills'
      }
    ]
  },
  act_202: {
    actId: 'act_202',
    title: '第一章：密林深處的古代封印',
    nodes: [
      {
        id: 'node_202_1',
        speaker: '瑟琳',
        text: '帶上足夠的解毒劑，森林深處的毒瘴非同小可。在林冠中央有一處古代祭壇，擊退盤踞的狂暴蔓藤！',
        isSpoken: true,
        action: 'forest_expedition'
      },
      {
        id: 'node_202_2',
        speaker: '瑟琳',
        text: '做得很出色！封印暫時穩固了。我必須先行返回森之城寨祈魯雅向長老會覆命，後續會有信使與你聯絡。',
        isSpoken: true
      }
    ]
  },
  act_203: {
    actId: 'act_203',
    title: '第一章：信使來信與森之城寨',
    nodes: [
      {
        id: 'node_203_1',
        speaker: '庫爾特 信使',
        text: '呼！總算找到你了！這是瑟琳大人從大密林急件送來的邀請函與通行木牌！',
        isSpoken: true
      },
      {
        id: 'node_203_2',
        speaker: '系統',
        text: '收到來自【森之城寨祈魯雅】的信件，請於郵件清單中查閱。',
        isSpoken: false
      },
      {
        id: 'node_203_3',
        speaker: '系統',
        text: '大密林路徑已暢通，森之城寨祈魯雅區域正式解鎖！',
        isSpoken: false
      }
    ]
  },
  // 第一章終幕：雙線匯流
  act_300: {
    actId: 'act_300',
    title: '第一章終幕：雙路拓荒者',
    nodes: [
      {
        id: 'node_300_1',
        speaker: '多多羅 公會長',
        text: '不可思議……短短時間內，你竟然同時連通了沙漠綠洲與密林城寨兩大要衝！如今聖都的物資與情報網比過去十年間任何時候都要穩固！',
        isSpoken: true
      },
      {
        id: 'node_300_2',
        speaker: '多多羅 公會長',
        text: '冒險者公會正式授予你【雙路拓荒者】勳章與第一章拓荒全額資助金！但別鬆懈，更廣闊的大陸正在前方等待著你。',
        isSpoken: true
      },
      {
        id: 'node_300_3',
        speaker: '系統',
        text: '【第一章：雙路拓荒】正式完結！獲得 5000 銀幣與【雙路拓荒者】稱號！',
        isSpoken: false
      }
    ]
  },
  // 第一章四大常設支線
  side_pipi: {
    actId: 'side_pipi',
    title: '支線：皮皮幫與失竊的項鍊',
    nodes: [
      {
        id: 'node_pipi_1',
        speaker: '系統',
        text: '在酒館門口與一名慌張奔逃的鼠型少年擦肩而過，一枚冰涼油膩的【皮皮幫信物】掉落在你腳邊。',
        isSpoken: false
      },
      {
        id: 'node_pipi_2',
        speaker: '傑米恩 執事',
        text: '請將沾滿污泥的靴子停在大理石線之外。主人正在前廳等候，收起你身上骯髒的下城氣味。',
        isSpoken: true
      },
      {
        id: 'node_pipi_3',
        speaker: '莎奈·巴巴利 夫人',
        text: '下水溝裡那幫見不得光的耗子幫派——『皮皮幫』，昨夜撬了我的私庫，叼走了一條黑曜石蛇瞳項鍊。替我追回它，巴巴利家族必有重賞。',
        isSpoken: true
      },
      {
        id: 'node_pipi_4',
        speaker: '昆比',
        text: '吱！別抓我尾巴！項鍊已經交給克門答大姐頭了！你就算把我打扁我也拿不出來啊！',
        isSpoken: true
      },
      {
        id: 'node_pipi_5',
        speaker: '克門答',
        text: '在黑水台子，規矩就是規矩。帶著項鍊滾去上城區，換貴族賞你的那點碎銀子和虛名；或者，把東西留下，皮皮幫在陰溝裡活命的三樣看家本事——【屏息】、【躡步】、【偷竊】，老娘親自教你。',
        isSpoken: true
      },
      {
        id: 'node_pipi_6',
        speaker: '克門答',
        text: '收好你的呼吸。在爛泥裡求生要閉嘴、縮爪、忍痛吞血。從今天起，暗渠黑市隨時歡迎你。',
        isSpoken: true
      }
    ]
  },
  side_mumu: {
    actId: 'side_mumu',
    title: '支線：穆姆修女的秘密聖水',
    nodes: [
      {
        id: 'node_mumu_1',
        speaker: '穆姆修女',
        text: '願聖光撫平您的疲憊……肉體的傷口可由藥石癒合，但靈魂的疲憊需要神聖的秩序引導。',
        isSpoken: true
      },
      {
        id: 'node_mumu_2',
        speaker: '穆姆修女',
        text: '（四下張望，確認無人後迅速從小袖袋掏出酒扁壺咕咚喝了一大口）呼哈～活過來了！……咳咳咳！你什麼時候站在這裡的！？',
        isSpoken: true
      },
      {
        id: 'node_mumu_3',
        speaker: '穆姆修女',
        text: '這才不是黑麥烈酒！這是提神聖油！……好吧，只要你替穆姆保密，這招【治療】與【恩典】的祈禱秘術，我就毫無保留地教給你！',
        isSpoken: true
      },
      {
        id: 'node_mumu_4',
        speaker: '穆姆修女',
        text: '約好了喔！絕對不能告訴貝加護理長！……如果出征遇到極品黑麥草，記得順手採兩把給我呀～',
        isSpoken: true
      }
    ]
  },
  side_couple: {
    actId: 'side_couple',
    title: '支線：裝備夫妻的拌嘴日常',
    nodes: [
      {
        id: 'node_couple_1',
        speaker: '佐咪',
        text: '加加萊！你看看這批送來的皮甲，邊角粗糙得像被野豬啃過一樣！這樣怎麼賣給冒險者啊！',
        isSpoken: true
      },
      {
        id: 'node_couple_2',
        speaker: '加加萊',
        text: '哎呀老婆別生氣嘛……前線的年輕人只顧著砍魔物，採集素材的時候手法太粗糙了……',
        isSpoken: true
      },
      {
        id: 'node_couple_3',
        speaker: '佐咪',
        text: '聽到了嗎冒險者！打敗魔物後要用巧勁！這本【熟練剝皮指南】拿去好好學學，把完好的皮革帶回來！',
        isSpoken: true
      },
      {
        id: 'node_couple_4',
        speaker: '加加萊',
        text: '嘿嘿，學會之後採集到的高等皮革，我們店裡高價收購喔！',
        isSpoken: true
      }
    ]
  },
  side_foca: {
    actId: 'side_foca',
    title: '支線：鍛造大師佛卡的古法淬火',
    nodes: [
      {
        id: 'node_foca_1',
        speaker: '佛卡',
        text: '哎呀～討厭啦！你手上的短劍怎麼都鈍成這樣了？光靠蠻力砍石頭，劍身都要哭泣了啦～',
        isSpoken: true
      },
      {
        id: 'node_foca_2',
        speaker: '佛卡',
        text: '去平原採集 3 塊【黑鐵礦石】，人家親自教你怎麼用巧勁破壞敵人的硬殼防禦！順便幫你的愛劍做個全身香薰熱油 SPA～',
        isSpoken: true
      },
      {
        id: 'node_foca_3',
        speaker: '佛卡',
        text: '看好了喔～這就是【壞甲擊】的發力姿勢！敵人的甲殼越厚，打下去震盪的威力就越猛！若是打在護盾上，還能產出額外的【強勢】標記呢～',
        isSpoken: true
      }
    ]
  }
};

import { ACT_ID_MAP } from '../types/entityId';

for (const [oldKey, newKey] of Object.entries(ACT_ID_MAP)) {
  if (CHAPTER_1_ACTS[oldKey]) {
    CHAPTER_1_ACTS[newKey] = CHAPTER_1_ACTS[oldKey];
  }
}

export function createStoryEngine(actScript: ActScript): StoryEngineState {
  if (!actScript.nodes || actScript.nodes.length === 0) {
    throw new Error('Act script must contain at least one dialogue node.');
  }

  return {
    actScript,
    currentIndex: 0,
    currentNode: actScript.nodes[0],
    isCompleted: false
  };
}

export function advanceStory(state: StoryEngineState): StoryEngineState {
  if (state.isCompleted) {
    return state;
  }

  const nextIndex = state.currentIndex + 1;
  if (nextIndex >= state.actScript.nodes.length) {
    return {
      ...state,
      isCompleted: true
    };
  }

  return {
    ...state,
    currentIndex: nextIndex,
    currentNode: state.actScript.nodes[nextIndex]
  };
}

export function executeStoryAction(
  action: ScriptActionType,
  payload: Record<string, unknown>,
  gameState: Record<string, unknown>
): Record<string, unknown> {
  const updated = { ...gameState };

  switch (action) {
    case 'name_input':
      if (typeof payload.playerName === 'string') {
        updated.playerName = payload.playerName;
      }
      break;
    case 'cognitive_test':
      if (typeof payload.gender === 'string') updated.gender = payload.gender;
      if (typeof payload.race === 'string') updated.race = payload.race;
      break;
    case 'shiruru_mail':
      const currentSilver = typeof updated.silver === 'number' ? updated.silver : 0;
      updated.silver = currentSilver + 1000;
      const mailbox = Array.isArray(updated.mailbox) ? [...updated.mailbox] : [];
      mailbox.push({ from: '希魯魯', silver: 1000 });
      updated.mailbox = mailbox;
      break;
    default:
      break;
  }

  return updated;
}

export function filterLogStreamMessages(nodes: DialogueNode[]): string[] {
  return nodes
    .filter((n) => n.isSpoken)
    .map((n) => `[劇情對話] ${n.speaker}: ${n.text}`);
}

export class LocalJsonStoryAdapter implements StoryAdapter {
  private scripts: Record<string, ActScript>;

  constructor(scripts: Record<string, unknown>) {
    this.scripts = scripts as Record<string, ActScript>;
  }

  async fetchActScript(actId: string): Promise<ActScript> {
    const script = this.scripts[actId] || CHAPTER_1_ACTS[actId];
    if (!script) {
      throw new Error(`Story act "${actId}" not found in local JSON store.`);
    }
    return script;
  }
}

export class StoryScriptRepository {
  private adapter: StoryAdapter;

  constructor(adapter: StoryAdapter) {
    this.adapter = adapter;
  }

  async getActScript(actId: string): Promise<ActScript> {
    return this.adapter.fetchActScript(actId);
  }
}
