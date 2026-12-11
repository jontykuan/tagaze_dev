import type { MasterNpcSheet } from '../types';
import { NPC_ID, TOWN_ID, FACILITY_TYPE, QUEST_ACT_ID } from '../constants';

export const HiruruNpc: MasterNpcSheet = {
  id: NPC_ID.HIRURU,
  stringKey: 'hiruru',
  name: '希魯魯',
  roleTitle: '前哨軍醫',
  race: 'highlander',
  gender: 'female',
  relationshipNote: '加加萊的親妹妹，與加加萊佐咪夫婦交情深厚',
  defaultDialogue: '「身體還會痛嗎？別勉強自己，先把這碗溫草藥茶喝了吧。」',
  dialogues: ["「身體還會痛嗎？別勉強自己，先把這碗溫草藥茶喝了吧。」","「下城區的風有點涼呢……出門前記得多披一件外衣喔。」","「如果有哪裡不舒服，隨時回醫護所找我，我都在這裡的。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'outskirts',
      targetFacilityTypeId: FACILITY_TYPE.INFIRMARY,
      isVisible: true
    }
  ]
};

export const BejaNpc: MasterNpcSheet = {
  id: NPC_ID.BEJA,
  stringKey: 'beja',
  name: '貝加',
  roleTitle: '護理長',
  race: 'halfling',
  gender: 'male',
  defaultDialogue: '「放鬆呼吸，脈搏很平穩。傷口癒合期間切忌劇烈活動。」',
  dialogues: ["「放鬆呼吸，脈搏很平穩。傷口癒合期間切忌劇烈活動。」","「委託前務必檢查行囊，止血帶和解毒劑不是擺設。」","「傷患請依序候診，別在醫護所走廊上奔跑。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'outskirts',
      targetFacilityTypeId: FACILITY_TYPE.INFIRMARY,
      isVisible: true
    }
  ]
};

export const BarneyNpc: MasterNpcSheet = {
  id: NPC_ID.BARNEY,
  stringKey: 'barney',
  name: '巴尼',
  roleTitle: '公會軍需調度',
  race: 'beastman',
  gender: 'male',
  defaultDialogue: '「今天也有很多新委託上架！手續馬上好，挑適合的隊伍出發吧，衝衝衝！」',
  dialogues: ["「今天也有很多新委託上架！手續馬上好，挑適合的隊伍出發吧，衝衝衝！」","「出發前檢查好裝備了沒？時間就是戰果，可別在酒館發呆啦！」","「組隊大廳隨時有人在招募，去挑個靠譜的隊長一起出擊吧！」"],
  presenceRules: [
    // Act 00 ~ Act 01: Dynamic presence in Infirmary
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'outskirts',
      targetFacilityTypeId: FACILITY_TYPE.INFIRMARY,
      minActId: QUEST_ACT_ID.ACT_00,
      maxActId: QUEST_ACT_ID.ACT_01,
      minActKey: 'act_10000_00',
      maxActKey: 'act_10000_01',
      dialogueOverride: '「呼哈……呼哈……終於找到你了！公會長多多羅有急事找你！」',
      isVisible: true
    },
    // Forest Line Act 03 ~ Act 04: Hiding in Training Ground
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.TRAINING_GROUND,
      minActKey: 'act_10020_03',
      maxActKey: 'act_10020_04',
      dialogueOverride: '「噓！小聲點！……我偷吃了多多羅公會長的特製菌菇大餐，現在不敢回酒館啊！」',
      isVisible: true
    },
    // Standard: Return to Guild Tavern
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.TAVERN,
      minActId: QUEST_ACT_ID.ACT_02,
      minActKey: 'act_10000_02',
      isVisible: true
    }
  ]
};

export const TotoroNpc: MasterNpcSheet = {
  id: NPC_ID.TOTORO,
  stringKey: 'totoro',
  name: '多多羅',
  roleTitle: '冒險者公會長',
  race: 'marsh_dweller',
  gender: 'male',
  defaultDialogue: '「呵呵，慢慢挑選。聖都公會的招牌，靠的就是各位冒險者的平安歸來。」',
  dialogues: ["「呵呵，慢慢挑選。聖都公會的招牌，靠的就是各位冒險者的平安歸來。」","「出門在外，留得青山在不怕沒柴燒。遇到難纏的魔物，先撤退不丟人。」","「每筆委託的酬勞與手續費，老朽可都在帳冊上記得一清二楚呢。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.TAVERN,
      isVisible: true
    }
  ]
};

export const FocaNpc: MasterNpcSheet = {
  id: NPC_ID.FOCA,
  stringKey: 'foca',
  name: '佛卡',
  roleTitle: '鍛造大師',
  race: 'half_elf',
  gender: 'male',
  defaultDialogue: '「討厭啦～短劍就要經常保養呀！拿過來讓人家替你好好淬火一番～」',
  dialogues: ["「討厭啦～短劍就要經常保養呀！拿過來讓人家替你好好淬火一番～」","「揮劍時的手臂線條真漂亮！要不要替護甲再加幾塊精鋼墊片呢？」","「聽見鐵鎚敲擊的節奏了嗎？這才是最美妙的鍛造旋律！」"],
  services: [
    {
      id: 'foca_craft',
      label: '委託裝備保養與修繕',
      actionType: 'craft',
      requiredAct: 'act_10000_03',
      requiredActId: QUEST_ACT_ID.ACT_03
    }
  ],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.BLACKSMITH,
      isVisible: true
    }
  ]
};

export const LemeiNpc: MasterNpcSheet = {
  id: NPC_ID.LEMEI,
  stringKey: 'lemei',
  name: '樂美',
  roleTitle: '衛隊總教官',
  race: 'halfling',
  gender: 'female',
  defaultDialogue: '「小菜鳥！戰場上只有生與死，戰術高於蠻力，站直了！」',
  dialogues: ["「小菜鳥！戰場上只有生與死，戰術高於蠻力，站直了！」","「技能裝備在槽位裡不是好看的，排定好出手順序才是關鍵。」","「手慢了就是掉腦袋！揮劍一萬次，不如在正確時機出一次致命打擊！」"],
  services: [
    {
      id: 'lemei_train',
      label: '接受戰術意識與技能講習',
      actionType: 'train_skills',
      requiredAct: 'act_10000_04',
      requiredActId: QUEST_ACT_ID.ACT_04
    }
  ],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.TRAINING_GROUND,
      isVisible: true
    }
  ]
};

export const TeynaNpc: MasterNpcSheet = {
  id: NPC_ID.TEYNA,
  stringKey: 'teyna',
  name: '泰納',
  roleTitle: '鍊金術士與道具商',
  race: 'beastman',
  gender: 'female',
  defaultDialogue: '「孩子，委託在外生命藥水可不能少帶呀，順便嚐嚐婆婆剛烤好的蜂蜜餅～」',
  dialogues: ["「孩子，委託在外生命藥水可不能少帶呀，順便嚐嚐婆婆剛烤好的蜂蜜餅～」","「平原的風挺刮人的，喝口熱茶暖暖身子再挑選藥草吧。」","「採集回來的多餘素材拿來店裡換成銀幣，婆婆永遠照公道價收購。」"],
  services: [
    {
      id: 'teyna_items',
      label: '查看泰納調和道具目錄',
      actionType: 'catalog_items',
      requiredAct: 'act_07',
      requiredActId: QUEST_ACT_ID.ACT_07
    }
  ],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.ITEM_SHOP,
      isVisible: true
    }
  ]
};

export const GagaraiNpc: MasterNpcSheet = {
  id: NPC_ID.GAGARAI,
  stringKey: 'gagarai',
  name: '加加萊',
  roleTitle: '防具商人',
  race: 'highlander',
  gender: 'male',
  relationshipNote: '希魯魯的親哥哥，佐咪的丈夫。性格憨厚怕老婆，但極度重視家人與防具品質。',
  defaultDialogue: '「我妹希魯魯交代過，一定要給你最結實的防具！挑件合適的胸甲吧！……老婆我沒有偷看佐咪，我立刻擦櫃子！」',
  dialogues: ["「我妹希魯魯交代過，一定要給你最結實的防具！挑件合適的胸甲吧！……老婆我沒有偷看佐咪，我立刻擦櫃子！」","「防具就是冒險者的第二條命，這面精鋼圓盾能擋住致命一擊！」","「……老婆我沒有偷看客人！我這就去把門口的木箱搬進來！」"],
  services: [
    {
      id: 'gagarai_armor',
      label: '查看加加萊防具目錄',
      actionType: 'catalog_armor',
      requiredAct: 'act_07',
      requiredActId: QUEST_ACT_ID.ACT_07
    }
  ],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.EQUIP_SHOP,
      isVisible: true
    }
  ]
};

export const ZomiNpc: MasterNpcSheet = {
  id: NPC_ID.ZOMI,
  stringKey: 'zomi',
  name: '佐咪',
  roleTitle: '武器商人',
  race: 'human',
  gender: 'female',
  relationshipNote: '加加萊的妻子。性格霸氣豪爽，掌管全店財務與武器目錄。',
  defaultDialogue: '「說了多少次！老娘是發育良好的人類！才不是小女孩！挑一把順手的武器啦！」',
  dialogues: ["「說了多少次！老娘是發育良好的人類！才不是小女孩！挑一把順手的武器啦！」","「店裡的刀劍都是一等一的好鋼，買不起就別用髒手亂摸！」","「加加萊！你又在發什麼呆！還不快把剛進的一批硬木弓擦乾淨！」"],
  services: [
    {
      id: 'zomi_weapon',
      label: '查看佐咪武器目錄',
      actionType: 'catalog_weapon',
      requiredAct: 'act_07',
      requiredActId: QUEST_ACT_ID.ACT_07
    }
  ],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.EQUIP_SHOP,
      isVisible: true
    }
  ]
};

export const SanaiNpc: MasterNpcSheet = {
  id: NPC_ID.SANAI,
  stringKey: 'sanai_babali',
  name: '莎奈·巴巴利',
  roleTitle: '貴族夫人',
  race: 'beastman',
  gender: 'female',
  relationshipNote: '巴巴利家族主事者，關注冒險者公會與領地重建進度。',
  defaultDialogue: '「您好，冒險者。守護聖都的努力令人欽佩，巴巴利商會隨時為您提供便利。」',
  dialogues: ["「您好，冒險者。守護聖都的努力令人欽佩，巴巴利商會隨時為您提供便利。」","「若在荒野遇上商會的車隊，還請多多照拂。祝您此行平安順遂。」","「請不必拘謹……我的眼睛只是生來如此，並無惡意，請隨意參觀。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'upper',
      targetFacilityTypeId: FACILITY_TYPE.ESTATE,
      minActId: QUEST_ACT_ID.ACT_01,
      minActKey: 'act_10000_01',
      isVisible: true
    },
    {
      targetTownId: TOWN_ID.BABALI_ESTATE,
      targetDistrictId: 'upper',
      targetFacilityTypeId: FACILITY_TYPE.ESTATE,
      isVisible: true
    }
  ]
};

export const HachiNpc: MasterNpcSheet = {
  id: NPC_ID.HACHI,
  stringKey: 'hachi',
  name: '哈奇',
  roleTitle: '綠洲商隊長',
  race: 'beastman',
  gender: 'male',
  defaultDialogue: '「歡迎來到希歐司綠洲！只要有水和熱誠，每位冒險者都是沙漠之友！」',
  presenceRules: [
    {
      targetTownId: TOWN_ID.SIOS_OASIS,
      targetDistrictId: 'oasis_market',
      targetFacilityTypeId: FACILITY_TYPE.CARAVAN_MARKET,
      isVisible: true
    }
  ]
};

export const MiraNpc: MasterNpcSheet = {
  id: NPC_ID.MIRA,
  stringKey: 'mira',
  name: '米拉',
  roleTitle: '喀喀里希湖漁獵者',
  race: 'marsh_dweller',
  gender: 'female',
  defaultDialogue: '「湖水今天依然清澈，但沙漠深處的沙蟲最近有些不安分呢。」',
  presenceRules: [
    {
      targetTownId: TOWN_ID.SIOS_OASIS,
      targetDistrictId: 'oasis_center',
      targetFacilityTypeId: FACILITY_TYPE.OASIS_WATER_HUB,
      isVisible: true
    }
  ]
};

export const CelineNpc: MasterNpcSheet = {
  id: NPC_ID.CELINE,
  stringKey: 'celine',
  name: '瑟琳',
  roleTitle: '密林游俠導師',
  race: 'half_elf',
  gender: 'female',
  defaultDialogue: '「風會帶來林海的警示，不要小看每一片落葉的軌跡。」',
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.TRAINING_GROUND,
      minActId: QUEST_ACT_ID.ACT_201,
      minActKey: 'act_10020_01',
      maxActId: QUEST_ACT_ID.ACT_202,
      isVisible: true
    },
    {
      targetTownId: TOWN_ID.QILUYA_FORTRESS,
      targetDistrictId: 'fortress_top',
      targetFacilityTypeId: FACILITY_TYPE.FORTRESS_OUTPOST,
      minActId: QUEST_ACT_ID.ACT_203,
      isVisible: true
    }
  ]
};

export const KurtNpc: MasterNpcSheet = {
  id: NPC_ID.KURT,
  stringKey: 'kurt',
  name: '庫爾特',
  roleTitle: '祈魯雅信使',
  race: 'half_elf',
  gender: 'male',
  relationshipNote: '森之城寨信使。半精靈少年正太，身形纖細、長相清秀，常在劇情中被誤認為女孩子。',
  defaultDialogue: '「呼……呼……無論風雨多大，森之城寨的信件必定準時送達！」',
  dialogues: ["「呼……呼……無論風雨多大，森之城寨的信件必定準時送達！」","「我、我是男生啦！請不要一直盯著我的臉看……信件已經蓋好郵戳了！」","「穿越森林的路途很危險，多虧有冒險者前輩們護衛商路呢。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.TAVERN,
      minActId: QUEST_ACT_ID.ACT_201,
      maxActId: QUEST_ACT_ID.ACT_202,
      isVisible: true
    },
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'outskirts',
      targetFacilityTypeId: FACILITY_TYPE.INFIRMARY,
      minActKey: 'act_10020_06',
      maxActKey: 'act_10020_07',
      isVisible: true
    },
    {
      targetTownId: TOWN_ID.QILUYA_FORTRESS,
      targetDistrictId: 'fortress_top',
      targetFacilityTypeId: FACILITY_TYPE.FORTRESS_OUTPOST,
      minActId: QUEST_ACT_ID.ACT_203,
      minActKey: 'act_203',
      isVisible: true
    }
  ]
};

export const QuinbyNpc: MasterNpcSheet = {
  id: NPC_ID.QUINBY,
  stringKey: 'quinby',
  name: '昆比',
  roleTitle: '街頭扒手',
  race: 'beastman',
  gender: 'male',
  defaultDialogue: '「嘿嘿，想學幾招在暗處討生活的本事嗎？手腳可得放快點！」',
  dialogues: ["「嘿嘿，想學幾招在暗處討生活的本事嗎？手腳可得放快點！」","「別抓我的尾巴！那枚信物只是借來看看的……克門答大姐頭救命啊！」","「暗巷的情報我最清楚，只要代價合適，什麼小道消息都能打聽到。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.TAVERN,
      minActId: QUEST_ACT_ID.SIDE_PIPI,
      minActKey: 'side_pipi',
      isVisible: true
    }
  ]
};

export const KementaNpc: MasterNpcSheet = {
  id: NPC_ID.KEMENTA,
  stringKey: 'kementa',
  name: '克門答',
  roleTitle: '皮皮幫首領',
  race: 'marsh_dweller',
  gender: 'female',
  defaultDialogue: '「地下水渠的規矩只有一條：別把外面的麻煩帶進來。」',
  dialogues: ["「地下水渠的規矩只有一條：別把外面的麻煩帶進來。」","「在泥水裡討生活，拳頭硬和守信用一樣重要。」","「帶著你的銀幣和信物說話，這裡不歡迎好奇的閒人。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.SEWER_BLACK_MARKET,
      minActId: QUEST_ACT_ID.SIDE_PIPI,
      minActKey: 'side_pipi',
      isVisible: true
    }
  ]
};

export const MumuNpc: MasterNpcSheet = {
  id: NPC_ID.MUMU,
  stringKey: 'mumu',
  name: '穆姆修女',
  roleTitle: '聖所修女',
  race: 'half_elf',
  gender: 'female',
  defaultDialogue: '「願聖光撫平您的創傷……呼哈，聖水壺裡的黑麥酒真夠味……咳！願主庇佑你。」',
  dialogues: ["「願聖光撫平您的創傷……呼哈，聖水壺裡的黑麥酒真夠味……咳！願主庇佑你。」","「迷途的靈魂啊，在聖所前點燃一盞微光吧。若有黑麥酒當供品就更好了。」","「神殿的石階很涼，坐在這裡禱告，心靈和酒壺都會變得很寧靜呢。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'upper',
      targetFacilityTypeId: FACILITY_TYPE.SANCTUARY,
      minActId: QUEST_ACT_ID.ACT_01,
      minActKey: 'act_10000_01',
      isVisible: true
    }
  ]
};

export const GermienNpc: MasterNpcSheet = {
  id: NPC_ID.GERMIEN,
  stringKey: 'germien',
  name: '傑米恩',
  roleTitle: '專屬執事',
  race: 'half_elf',
  gender: 'male',
  defaultDialogue: '「請遵照貴族公館禮儀，將沾染血泥的武器停在大理石線之外。主人的時間不是用來聽泥腿子喘粗氣的。」',
  dialogues: ["「請遵照貴族公館禮儀，將沾染血泥的武器停在大理石線之外。主人的時間不是用來聽泥腿子喘粗氣的。」","「大小姐的時間非常寶貴，若無要事請勿在大廳內隨意逗留。」","「優雅是上城區的唯一準則，請各位冒險者保持禮貌的社交距離。」"],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'upper',
      targetFacilityTypeId: FACILITY_TYPE.ESTATE,
      minActId: QUEST_ACT_ID.ACT_01,
      minActKey: 'act_10000_01',
      isVisible: true
    }
  ]
};

export const KaidraNpc: MasterNpcSheet = {
  id: NPC_ID.KAIDRA,
  stringKey: 'kaidra',
  name: '凱德拉',
  roleTitle: '盲眼魔法師',
  race: 'marsh_dweller',
  gender: 'male',
  defaultDialogue: '「……魔能在你的身側流動。雙眼雖不能視，但魔法的軌跡從不說謊。」',
  dialogues: ["「……魔能在你的身側流動。雙眼雖不能視，但魔法的軌跡從不說謊。」","「靜下心來，傾聽空氣中元素的共鳴，魔法自會回應你的引導。」","「訓練場的風帶有元素碰撞的餘震，前來研習新的法術嗎？」"],
  services: [
    {
      id: 'kaidra_train',
      label: '研習元素魔法',
      actionType: 'train_skills',
      requiredAct: 'act_10000_04',
      requiredActId: QUEST_ACT_ID.ACT_04
    }
  ],
  presenceRules: [
    {
      targetTownId: TOWN_ID.ANKALA_CITY,
      targetDistrictId: 'lower',
      targetFacilityTypeId: FACILITY_TYPE.TRAINING_GROUND,
      minActId: QUEST_ACT_ID.ACT_01,
      minActKey: 'act_10000_01',
      isVisible: true
    }
  ]
};

export const ALL_MASTER_NPCS: MasterNpcSheet[] = [
  HiruruNpc,
  BejaNpc,
  BarneyNpc,
  TotoroNpc,
  FocaNpc,
  LemeiNpc,
  TeynaNpc,
  GagaraiNpc,
  ZomiNpc,
  SanaiNpc,
  HachiNpc,
  MiraNpc,
  CelineNpc,
  KurtNpc,
  QuinbyNpc,
  KementaNpc,
  MumuNpc,
  GermienNpc,
  KaidraNpc
];
