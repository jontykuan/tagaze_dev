import { REGIONAL_TOWN_NPC_ROSTER, REGIONAL_TOWNS, findRegionalTown, type TownNpcSeed, type RegionalTownSeed } from './townNpcRoster';
export { REGIONAL_TOWN_NPC_ROSTER, REGIONAL_TOWNS, findRegionalTown, type TownNpcSeed, type RegionalTownSeed, type TownOperationTier } from './townNpcRoster';

/**
 * Town Facilities and NPCs Master Seed Data
 */
export interface NpcServiceAction {
  id: string;
  label: string;
  actionType: 'dialogue' | 'catalog_armor' | 'catalog_weapon' | 'catalog_items' | 'train_skills' | 'craft' | 'custom_action';
  requiredAct?: string;
}

export interface MasterNpc {
  id: string;
  numericId: number;
  name: string;
  role: string;
  facilityId: string;
  defaultDialogue: string;
  dialogues?: string[];
  services?: NpcServiceAction[];
  canonicalId?: string;
  legacyId?: string;
  variantIndex?: number;
}

export interface MasterNpcEntry {
  id: string;
  numericId?: number;
  name: string;
  role: string;
  requiredAct?: string;
  defaultDialogue: string;
  dialogues?: string[];
  services?: NpcServiceAction[];
  canonicalId?: string;
  legacyId?: string;
  variantIndex?: number;
}

export interface MasterFacility {
  id: string;
  legacyId?: string;
  name: string;
  districtId: 'upper' | 'lower' | 'outskirts';
  regionId: string;
  requiredAct?: string;
  npcName: string;
  description: string;
  npcResponse: string;
  npcs?: MasterNpcEntry[];
}

export const SEEDED_FACILITIES: MasterFacility[] = [
  // 上城區 (Upper District)
  {
    id: 'FC00108',
    legacyId: 'sanctuary',
    name: '聖所',
    districtId: 'upper',
    regionId: 'TW01001',
    requiredAct: 'act_10000_01',
    npcName: '穆姆修女',
    description: '神聖祈禱之地，提供神職服事進階訓練。',
    npcResponse: '「願微光庇佑你，迷途的旅人。若願奉獻心力，請接受聖所的服事訓練。」',
    npcs: [
      {
        id: 'NP50130', canonicalId: 'NP50130', legacyId: 'NP05013', numericId: 5013, variantIndex: 0,
        name: '穆姆修女',
        role: '神職導師',
        defaultDialogue: '「願聖光撫平您的創傷……呼哈，聖水壺裡的黑麥酒真夠味……咳！願主庇佑你。」',
        dialogues: ["「願聖光撫平您的創傷……呼哈，聖水壺裡的黑麥酒真夠味……咳！願主庇佑你。」","「迷途的靈魂啊，在聖所前點燃一盞微光吧。若有黑麥酒當供品就更好了。」","「神殿的石階很涼，坐在這裡禱告，心靈和酒壺都會變得很寧靜呢。」"],
        services: [
          { id: 'mumu_quest_smell', label: '……好臭？', actionType: 'custom_action' },
          { id: 'train_holy', label: '研習神職支援技藝', actionType: 'train_skills' }
        ]
      },
      {
        id: 'NP50200', canonicalId: 'NP50200', legacyId: 'NP05020', numericId: 5020, variantIndex: 0,
        name: '侍祭',
        role: '侍祭',
        defaultDialogue: '「聖壇前請肅靜。若想研習治癒創傷的祈禱，請隨我前來。」',
        dialogues: [
          '「聖壇前請肅靜。若想研習治癒創傷的祈禱，請隨我前來。」',
          '「神殿燭火日夜不熄，祈願遠行之人皆能平安歸返。」',
          '「靜下心感受以太的流動，微光自會指引受傷的同伴。」'
        ],
        services: [
          { id: 'attendant_train', label: '研習神職支援技藝', actionType: 'train_skills' }
        ]
      }
    ]
  },
  {
    id: 'FC00107',
    legacyId: 'noble_mansion',
    name: '貴族宅邸',
    districtId: 'upper',
    regionId: 'TW01001',
    requiredAct: 'act_10000_01',
    npcName: '沙奈大小姐 & 傑米恩',
    description: '聖都出資重建者巴巴利家族宅邸。',
    npcResponse: '傑米恩：「請離大小姐五步遠……」沙奈大小姐：「傑米恩不得無禮！勇敢的冒險者，請進。」',
    npcs: [
      {
        id: 'NP50100', canonicalId: 'NP50100', legacyId: 'NP05010', numericId: 5010, variantIndex: 0,
        name: '沙奈‧巴巴利',
        role: '商會千金（蛇型獸化人混血）',
        defaultDialogue: '「您好，冒險者。守護聖都的努力令人欽佩，巴巴利商會隨時為您提供便利。」',
        dialogues: ["「您好，冒險者。守護聖都的努力令人欽佩，巴巴利商會隨時為您提供便利。」","「若在荒野遇上商會的車隊，還請多多照拂。祝您此行平安順遂。」","「請不必拘謹……我的眼睛是修煉契約之法留下的痕跡，並無惡意，請隨意參觀。」"]
      },
      {
        id: 'NP50140', canonicalId: 'NP50140', legacyId: 'NP05014', numericId: 5014, variantIndex: 0,
        name: '傑米恩',
        role: '專屬執事',
        defaultDialogue: '「請遵照貴族公館禮儀，將沾染血泥的武器停在大理石線之外。主人的時間不是用來聽泥腿子喘粗氣的。」',
        dialogues: ["「請遵照貴族公館禮儀，將沾染血泥的武器停在大理石線之外。主人的時間不是用來聽泥腿子喘粗氣的。」","「大小姐的時間非常寶貴，若無要事請勿在大廳內隨意逗留。」","「優雅是上城區的唯一準則，請各位冒險者保持禮貌的社交距離。」"],
        services: [
          { id: 'train_knight', label: '學習騎士防禦技能', actionType: 'train_skills' }
        ]
      }
    ]
  },

  // 下城區 (Lower District)
  {
    id: 'FC00102',
    legacyId: 'tavern',
    name: '公會酒館',
    districtId: 'lower',
    regionId: 'TW01001',
    npcName: '巴尼 & 多多羅 & 老斥侯',
    description: '接取懸賞委託、組織隊伍出發並打聽最新情報。',
    npcResponse: '巴尼：「快快快！今天也有好多委託！」多多羅：「呵呵，坐下喝杯茶慢慢挑選吧。」',
    npcs: [
      {
        id: 'NP50030', canonicalId: 'NP50030', legacyId: 'NP05003', numericId: 5003, variantIndex: 0,
        name: '巴尼',
        role: '公會物資調度',
        defaultDialogue: '「今天也有很多新委託上架！手續馬上好，挑適合的隊伍出發吧，衝衝衝！」',
        dialogues: ["「今天也有很多新委託上架！手續馬上好，挑適合的隊伍出發吧，衝衝衝！」","「出發前檢查好裝備了沒？時間就是進度，可別在酒館發呆啦！」","「組隊大廳隨時有人在招募，去挑個靠譜的隊長一起出發吧！」"]
      },
      {
        id: 'NP50040', canonicalId: 'NP50040', legacyId: 'NP05004', numericId: 5004, variantIndex: 0,
        name: '多多羅',
        role: '公會長',
        defaultDialogue: '「呵呵，慢慢挑選。聖都公會的招牌，靠的就是各位冒險者的平安歸來。」',
        dialogues: ["「呵呵，慢慢挑選。聖都公會的招牌，靠的就是各位冒險者的平安歸來。」","「出門在外，留得青山在不怕沒柴燒。遇到難纏的魔物，先撤退不丟人。」","「每筆委託的酬勞與手續費，老朽可都在帳冊上記得一清二楚呢。」"]
      },
      {
        id: 'NP50210', canonicalId: 'NP50210', legacyId: 'NP05021', numericId: 5021, variantIndex: 0,
        name: '老斥侯',
        role: '老斥侯',
        defaultDialogue: '「野外荒原的風吹草動都瞞不過老夫的眼睛。想學索敵與探路技藝就過來坐吧。」',
        dialogues: [
          '「野外荒原的風吹草動都瞞不過老夫的眼睛。想學索敵與探路技藝就過來坐吧。」',
          '「走在最前面的人，耳朵要比刀刃更靈光。提前看清迷霧，隊伍才不會踩進陷阱。」',
          '「隱匿腳步不是膽小，而是讓獵物察覺不到你的存在。」'
        ],
        services: [
          { id: 'scout_train', label: '研習偵查探勘技藝', actionType: 'train_skills' }
        ]
      }
    ]
  },
  {
    id: 'FC00103',
    legacyId: 'blacksmith',
    name: '鍛造鋪',
    districtId: 'lower',
    regionId: 'TW01001',
    npcName: '佛卡 & 工頭',
    description: '提供武器防具保養、修繕與素材精煉。',
    npcResponse: '「討厭啦～想要加固你的裝備嗎？只要有足夠的黑鐵礦石，人家隨時為你揮動鐵鎚喔！」',
    npcs: [
      {
        id: 'NP50050', canonicalId: 'NP50050', legacyId: 'NP05005', numericId: 5005, variantIndex: 0,
        name: '佛卡',
        role: '鍛造大師',
        defaultDialogue: '「討厭啦～短劍就要經常保養呀！拿過來讓人家替你好好淬火一番～」',
        dialogues: ["「討厭啦～短劍就要經常保養呀！拿過來讓人家替你好好淬火一番～」","「揮劍時的手臂線條真漂亮！要不要替護甲再加幾塊精鋼墊片呢？」","「聽見鐵鎚敲擊的節奏了嗎？這才是最美妙的鍛造旋律！」"],
        services: [
          {
            id: 'foca_craft',
            label: '委託裝備保養與修繕',
            actionType: 'craft',
            requiredAct: 'act_10000_03'
          },
          {
            id: 'foca_forge_armor',
            label: '防具鑄造',
            actionType: 'craft'
          }
        ]
      },
      {
        id: 'NP50220', canonicalId: 'NP50220', legacyId: 'NP05022', numericId: 5022, variantIndex: 0,
        name: '工頭',
        role: '工頭',
        defaultDialogue: '「手腳要勤快，工具要趁手。想學野外採掘與障礙排除的工項手藝，就找我吧。」',
        dialogues: [
          '「手腳要勤快，工具要趁手。想學野外採掘與障礙排除的工項手藝，就找我吧。」',
          '「遇到堵死洞口的落石，蠻力硬砸只會崩塌，看準石紋鑿擊才是內行工夫。」',
          '「修繕機件跟打鐵一樣，心浮氣躁是成不了事的。」'
        ],
        services: [
          { id: 'foreman_train', label: '研習工項修護技藝', actionType: 'train_skills' },
          { id: 'foreman_exchange_blueprint', label: '兌換鍛造圖紙', actionType: 'custom_action' }
        ]
      }
    ]
  },
  {
    id: 'FC00106',
    name: '裝備店',
    districtId: 'lower',
    regionId: 'TW01001',
    npcName: '加加萊 & 佐咪',
    description: '夫妻經營的冒險者專用裝備店，販售各階防具與武器。',
    npcResponse: '加加萊：「我妹希魯魯交代過，一定要給你最結實的防具！」佐咪：「少廢話！好武器都在老娘這，要買趁早！」',
    npcs: [
      {
        id: 'NP50110', canonicalId: 'NP50110', legacyId: 'NP05011', numericId: 5011, variantIndex: 0,
        name: '加加萊',
        role: '防具商人',
        defaultDialogue: '「我妹希魯魯交代過，一定要給你最結實的防具！挑件合適的胸甲吧！……老婆我沒有偷看佐咪，我立刻擦櫃子！」',
        dialogues: ["「我妹希魯魯交代過，一定要給你最結實的防具！挑件合適的胸甲吧！……老婆我沒有偷看佐咪，我立刻擦櫃子！」","「防具就是冒險者的第二條命，這面精鋼圓盾能擋住致命一擊！」","「……老婆我沒有偷看客人！我這就去把門口的木箱搬進來！」"],
        services: [
          {
            id: 'gagarai_armor',
            label: '查看加加萊防具目錄',
            actionType: 'catalog_armor',
            requiredAct: 'act_10000_05'
          }
        ]
      },
      {
        id: 'NP50090', canonicalId: 'NP50090', legacyId: 'NP05009', numericId: 5009, variantIndex: 0,
        name: '佐咪',
        role: '武器商人',
        defaultDialogue: '「說了多少次！老娘是發育良好的人類！才不是小女孩！挑一把順手的武器啦！」',
        dialogues: ["「說了多少次！老娘是發育良好的人類！才不是小女孩！挑一把順手的武器啦！」","「店裡的刀劍都是一等一的好鋼，買不起就別用髒手亂摸！」","「加加萊！你又在發什麼呆！還不快把剛進的一批硬木弓擦乾淨！」"],
        services: [
          {
            id: 'zomi_weapon',
            label: '查看佐咪武器目錄',
            actionType: 'catalog_weapon',
            requiredAct: 'act_10000_05'
          }
        ]
      }
    ]
  },
  {
    id: 'FC00104',
    legacyId: 'training_ground',
    name: '訓練場',
    districtId: 'lower',
    regionId: 'TW01001',
    npcName: '樂美 & 凱德拉',
    description: '花費 100 銀幣自由研習各類基礎與進階應對技藝。',
    npcResponse: '「小菜鳥！技藝高於蠻力！每招 100 銀幣，選你想鍛鍊的技能！」',
    npcs: [
      {
        id: 'NP50060', canonicalId: 'NP50060', legacyId: 'NP05006', numericId: 5006, variantIndex: 0,
        name: '樂美',
        role: '總教官',
        defaultDialogue: '「小菜鳥！冒險途中只有生與死，技藝高於蠻力，站直了！」',
        dialogues: ["「小菜鳥！冒險途中只有生與死，技藝高於蠻力，站直了！」","「技能裝備在槽位裡不是好看的，排定好出手順序才是關鍵。」","「手慢了就是掉腦袋！揮劍一萬次，不如在正確時機出一次致命打擊！」"],
        services: [
          {
            id: 'lemei_train',
            label: '研習應對技藝',
            actionType: 'train_skills',
            requiredAct: 'act_10000_04'
          }
        ]
      },
      {
        id: 'NP50080', canonicalId: 'NP50080', legacyId: 'NP05008', numericId: 5008, variantIndex: 0,
        name: '凱德拉',
        role: '盲眼魔法師（沼人男性）',
        requiredAct: 'act_10000_01',
        defaultDialogue: '「……魔能在你的身側流動。他輕抬盲眼微側過頭：雙眼雖不能視，但魔法的軌跡從不說謊。」',
        dialogues: ["「……魔能在你的身側流動。雙眼雖不能視，但魔法的軌跡從不說謊。」","「靜下心來，傾聽空氣中元素的共鳴，魔法自會回應你的引導。」","「訓練場的風帶有元素碰撞的餘震，前來研習新的法術嗎？」"],
        services: [
          {
            id: 'kaidra_train',
            label: '研習元素魔法',
            actionType: 'train_skills',
            requiredAct: 'act_10000_04'
          },
          {
            id: 'kaidra_refine_fairy_crystal',
            label: '仙子媒介提煉',
            actionType: 'custom_action',
            requiredAct: 'act_10000_05'
          }
        ]
      }
    ]
  },
  {
    id: 'FC00105',
    name: '道具店',
    districtId: 'lower',
    regionId: 'TW01001',
    npcName: '泰納',
    description: '販售紅藍藥水、解毒草，並代為收購素材製作治療果凍。',
    npcResponse: '「孩子，又受傷啦？快來嚐嚐婆婆剛烤好的蜂蜜餡餅，藥水也都備齊了～」',
    npcs: [
      {
        id: 'NP50070', canonicalId: 'NP50070', legacyId: 'NP05007', numericId: 5007, variantIndex: 0,
        name: '泰納',
        role: '道具店主',
        defaultDialogue: '「孩子，委託在外生命藥水可不能少帶呀，順便嚐嚐婆婆剛烤好的蜂蜜餅～」',
        dialogues: ["「孩子，委託在外生命藥水可不能少帶呀，順便嚐嚐婆婆剛烤好的蜂蜜餅～」","「平原的風挺刮人的，喝口熱茶暖暖身子再挑選藥草吧。」","「採集回來的多餘素材拿來店裡換成銀幣，婆婆永遠照公道價收購。」"],
        services: [
          {
            id: 'teyna_items',
            label: '購買補給藥水與物資',
            actionType: 'catalog_items',
            requiredAct: 'act_10000_05'
          }
        ]
      }
    ]
  },

  // 城外 (Outskirts)
  {
    id: 'FC00101',
    legacyId: 'infirmary',
    name: '醫護所',
    districtId: 'outskirts',
    regionId: 'TW01001',
    npcName: '希魯魯 & 貝加 & 看護',
    description: '聖都城郊的應急醫護所，收容受傷的冒險者與病患。',
    npcResponse: '「哎呀呀～你醒了呀？傷口還疼嗎？快躺下別亂動，先喝口希魯魯特製的熱甘菊茶吧～」',
    npcs: [
      {
        id: 'NP50010', canonicalId: 'NP50010', legacyId: 'NP05001', numericId: 5001, variantIndex: 0,
        name: '希魯魯',
        role: '城郊醫師',
        defaultDialogue: '「身體還會痛嗎？別勉強自己，先把這碗溫草藥茶喝了吧。」',
        dialogues: ["「身體還會痛嗎？別勉強自己，先把這碗溫草藥茶喝了吧。」","「下城區的風有點涼呢……出門前記得多披一件外衣喔。」","「如果有哪裡不舒服，隨時回醫護所找我，我都在這裡的。」"]
      },
      {
        id: 'NP50020', canonicalId: 'NP50020', legacyId: 'NP05002', numericId: 5002, variantIndex: 0,
        name: '貝加',
        role: '醫護所護理長',
        defaultDialogue: '「放鬆呼吸，脈搏很平穩。傷口癒合期間切忌劇烈活動。」',
        dialogues: ["「放鬆呼吸，脈搏很平穩。傷口癒合期間切忌劇烈活動。」","「出發前務必檢查行囊，止血帶和解毒劑不是擺設。」","「傷患請依序候診，別在醫護所走廊上奔跑。」"],
        services: [
          { id: 'beja_sober_medicine', label: '求取解酒藥劑', actionType: 'custom_action' }
        ]
      },
      {
        id: 'NP50230', canonicalId: 'NP50230', legacyId: 'NP05023', numericId: 5023, variantIndex: 0,
        name: '看護',
        role: '看護',
        defaultDialogue: '「深呼吸，別慌張。若想研習急救包紮與護理手藝，隨時跟我說。」',
        dialogues: [
          '「深呼吸，別慌張。若想研習急救包紮與護理手藝，隨時跟我說。」',
          '「創口若是沾染泥砂，務必先以清水沖洗，切莫硬纏紗布。」',
          '「隨身備妥藥草膏與乾淨布巾，危急關頭能救下同伴的性命。」'
        ],
        services: [
          { id: 'caregiver_train', label: '研習急救支援技藝', actionType: 'train_skills' },
          { id: 'caregiver_brew_stamina', label: '調配體力恢復藥劑', actionType: 'custom_action' }
        ]
      }
    ]
  },
  {
    id: 'sewer_entrance',
    name: '下水道入口',
    districtId: 'outskirts',
    regionId: 'TW01001',
    npcName: '衛兵斥候',
    description: '通往聖都地下排水暗渠的鏽蝕鐵閘門。',
    npcResponse: '「地下渠內巨鼠猖獗，若無組隊準備請勿擅自深入。」',
    npcs: [
      {
        id: 'NP50300', canonicalId: 'NP50300', legacyId: 'guard_scout', numericId: 5030, variantIndex: 0,
        name: '衛兵斥候',
        role: '城門衛兵',
        defaultDialogue: '「地下渠內巨鼠猖獗，若無組隊準備請勿擅自深入。」'
      }
    ]
  },
  {
    id: 'strange_empty_house',
    name: '奇怪的空屋',
    districtId: 'outskirts',
    regionId: 'TW01005',
    npcName: '無',
    description: '城郊角落一間無人居住的荒廢石屋，門扉半掩，屋內散落雜物但空無一人。',
    npcResponse: '屋內寂靜無聲，只有微風吹動蛛網的細微聲響。',
    npcs: []
  },
  {
    id: 'FC00111',
    legacyId: 'pigeon_hideout',
    name: '皮皮幫據點',
    districtId: 'outskirts',
    regionId: 'TW01005',
    npcName: '克門答 & 昆比',
    description: '地下暗渠深處的秘密巢穴，皮皮幫成員在此交換情報與黑市交易。',
    npcResponse: '昆比：「別東張西望的！老大就在裡面。」克門答：「只要有銀幣和信物，這裡就是你的避風港。」',
    npcs: [
      {
        id: 'NP50120', canonicalId: 'NP50120', legacyId: 'NP05012', numericId: 5012, variantIndex: 0,
        name: '克門答',
        role: '皮皮幫首領',
        defaultDialogue: '「地下水渠的規矩只有一條：別把外面的麻煩帶進來。」',
        dialogues: ["「地下水渠的規矩只有一條：別把外面的麻煩帶進來。」","「在泥水裡討生活，拳頭硬和守信用一樣重要。」","「帶著你的銀幣和信物說話，這裡不歡迎好奇的閒人。」"]
      },
      {
        id: 'NP50150', canonicalId: 'NP50150', legacyId: 'NP05015', numericId: 5015, variantIndex: 0,
        name: '昆比',
        role: '街頭扒手',
        defaultDialogue: '「嘿嘿，想學幾招在暗處討生活的本事嗎？手腳可得放快點！」',
        dialogues: ["「嘿嘿，想學幾招在暗處討生活的本事嗎？手腳可得放快點！」","「別抓我的尾巴！那枚信物只是借來看看的……克門答大姐頭救命啊！」","「暗巷的情報我最清楚，只要代價合適，什麼小道消息都能打聽到。」"],
        services: [
          { id: 'train_thief', label: '學習盜賊技能', actionType: 'train_skills' }
        ]
      }
    ]
  }
];

// -------------------------------------------------------------
// 3.5 MASTER NPCS
// -------------------------------------------------------------
export const SEEDED_NPCS: MasterNpc[] = [
  { id: 'NP50010', canonicalId: 'NP50010', legacyId: 'NP05001', numericId: 5001, variantIndex: 0, name: '希魯魯', role: '城郊醫師', facilityId: 'FC00101', defaultDialogue: '「身體還會痛嗎？別勉強自己，先把這碗溫草藥茶喝了吧。」', dialogues: ["「身體還會痛嗎？別勉強自己，先把這碗溫草藥茶喝了吧。」","「下城區的風有點涼呢……出門前記得多披一件外衣喔。」","「如果有哪裡不舒服，隨時回醫護所找我，我都在這裡的。」"] },
  { id: 'NP50020', canonicalId: 'NP50020', legacyId: 'NP05002', numericId: 5002, variantIndex: 0, name: '貝加', role: '醫護所護理長', facilityId: 'FC00101', defaultDialogue: '「放鬆呼吸，脈搏很平穩。傷口癒合期間切忌劇烈活動。」', dialogues: ["「放鬆呼吸，脈搏很平穩。傷口癒合期間切忌劇烈活動。」","「出發前務必檢查行囊，止血帶和解毒劑不是擺設。」","「傷患請依序候診，別在醫護所走廊上奔跑。」"] },
  { id: 'NP50030', canonicalId: 'NP50030', legacyId: 'NP05003', numericId: 5003, variantIndex: 0, name: '巴尼', role: '公會物資調度', facilityId: 'FC00102', defaultDialogue: '「今天也有很多新委託上架！手續馬上好，挑適合的隊伍出發吧，衝衝衝！」', dialogues: ["「今天也有很多新委託上架！手續馬上好，挑適合的隊伍出發吧，衝衝衝！」","「出發前檢查好裝備了沒？時間就是進度，可別在酒館發呆啦！」","「組隊大廳隨時有人在招募，去挑個靠譜的隊長一起出發吧！」"] },
  { id: 'NP50040', canonicalId: 'NP50040', legacyId: 'NP05004', numericId: 5004, variantIndex: 0, name: '多多羅', role: '冒險者公會長', facilityId: 'FC00102', defaultDialogue: '「呵呵，慢慢挑選。聖都公會的招牌，靠的就是各位冒險者的平安歸來。」', dialogues: ["「呵呵，慢慢挑選。聖都公會的招牌，靠的就是各位冒險者的平安歸來。」","「出門在外，留得青山在不怕沒柴燒。遇到難纏的魔物，先撤退不丟人。」","「每筆委託的酬勞與手續費，老朽可都在帳冊上記得一清二楚呢。」"] },
  { id: 'NP50050', canonicalId: 'NP50050', legacyId: 'NP05005', numericId: 5005, variantIndex: 0, name: '佛卡', role: '鍛造大師', facilityId: 'FC00103', defaultDialogue: '「討厭啦～短劍就要經常保養呀！拿過來讓人家替你好好淬火一番～」', dialogues: ["「討厭啦～短劍就要經常保養呀！拿過來讓人家替你好好淬火一番～」","「揮劍時的手臂線條真漂亮！要不要替護甲再加幾塊精鋼墊片呢？」","「聽見鐵鎚敲擊的節奏了嗎？這才是最美妙的鍛造旋律！」"] },
  { id: 'NP50060', canonicalId: 'NP50060', legacyId: 'NP05006', numericId: 5006, variantIndex: 0, name: '樂美', role: '總教官', facilityId: 'FC00104', defaultDialogue: '「小菜鳥！冒險途中只有生與死，技藝高於蠻力，站直了！」', dialogues: ["「小菜鳥！冒險途中只有生與死，技藝高於蠻力，站直了！」","「技能裝備在槽位裡不是好看的，排定好出手順序才是關鍵。」","「手慢了就是掉腦袋！揮劍一萬次，不如在正確時機出一次致命打擊！」"] },
  { id: 'NP50070', canonicalId: 'NP50070', legacyId: 'NP05007', numericId: 5007, variantIndex: 0, name: '泰納', role: '道具商人與鍊金術士', facilityId: 'FC00105', defaultDialogue: '「孩子，出門在外生命藥水可不能少帶呀，順便嚐嚐婆婆剛烤好的蜂蜜餅～」', dialogues: ["「孩子，出門在外生命藥水可不能少帶呀，順便嚐嚐婆婆剛烤好的蜂蜜餅～」","「平原的風挺刮人的，喝口熱茶暖暖身子再挑選藥草吧。」","「採集回來的多餘素材拿來店裡換成銀幣，婆婆永遠照公道價收購。」"] },
  { id: 'NP50080', canonicalId: 'NP50080', legacyId: 'NP05008', numericId: 5008, variantIndex: 0, name: '凱德拉', role: '盲眼魔法師', facilityId: 'FC00104', defaultDialogue: '「……魔能在你的身側流動。雙眼雖不能視，但魔法的軌跡從不說謊。」', dialogues: ["「……魔能在你的身側流動。雙眼雖不能視，但魔法的軌跡從不說謊。」","「靜下心來，傾聽空氣中元素的共鳴，魔法自會回應你的引導。」","「訓練場的風帶有元素碰撞的餘震，前來研習新的法術嗎？」"] },
  { id: 'NP50120', canonicalId: 'NP50120', legacyId: 'NP05012', numericId: 5012, variantIndex: 0, name: '克門答', role: '皮皮幫首領', facilityId: 'FC00111', defaultDialogue: '「地下水渠的規矩只有一條：別把外面的麻煩帶進來。」', dialogues: ["「地下水渠的規矩只有一條：別把外面的麻煩帶進來。」","「在泥水裡討生活，拳頭硬和守信用一樣重要。」","「帶著你的銀幣和信物說話，這裡不歡迎好奇的閒人。」"] },
  { id: 'NP50150', canonicalId: 'NP50150', legacyId: 'NP05015', numericId: 5015, variantIndex: 0, name: '昆比', role: '街頭扒手', facilityId: 'FC00111', defaultDialogue: '「嘿嘿，想學幾招在暗處討生活的本事嗎？手腳可得放快點！」', dialogues: ["「嘿嘿，想學幾招在暗處討生活的本事嗎？手腳可得放快點！」","「別抓我的尾巴！那枚信物只是借來看看的……克門答大姐頭救命啊！」","「暗巷的情報我最清楚，只要代價合適，什麼小道消息都能打聽到。」"] },
  { id: 'NP50200', canonicalId: 'NP50200', legacyId: 'NP05020', numericId: 5020, variantIndex: 0, name: '侍祭', role: '侍祭', facilityId: 'FC00108', defaultDialogue: '「聖壇前請肅靜。若想研習治癒創傷的祈禱，請隨我前來。」', dialogues: ["「聖壇前請肅靜。若想研習治癒創傷的祈禱，請隨我前來。」","「神殿燭火日夜不熄，祈願遠行之人皆能平安歸返。」","「靜下心感受以太的流動，微光自會指引受傷的同伴。」"] },
  { id: 'NP50210', canonicalId: 'NP50210', legacyId: 'NP05021', numericId: 5021, variantIndex: 0, name: '老斥侯', role: '老斥侯', facilityId: 'FC00102', defaultDialogue: '「野外荒原的風吹草動都瞞不過老夫的眼睛。想學索敵與探路技藝就過來坐吧。」', dialogues: ["「野外荒原的風吹草動都瞞不過老夫的眼睛。想學索敵與探路技藝就過來坐吧。」","「走在最前面的人，耳朵要比刀刃更靈光。提前看清迷霧，隊伍才不會踩進陷阱。」","「隱匿腳步不是膽小，而是讓獵物察覺不到你的存在。」"] },
  { id: 'NP50220', canonicalId: 'NP50220', legacyId: 'NP05022', numericId: 5022, variantIndex: 0, name: '工頭', role: '工頭', facilityId: 'FC00103', defaultDialogue: '「手腳要勤快，工具要趁手。想學野外採掘與障礙排除的工項手藝，就找我吧。」', dialogues: ["「手腳要勤快，工具要趁手。想學野外採掘與障礙排除的工項手藝，就找我吧。」","「遇到堵死洞口的落石，蠻力硬砸只會崩塌，看準石紋鑿擊才是內行工夫。」","「修繕機件跟打鐵一樣，心浮氣躁是成不了事的。」"] },
  { id: 'NP50230', canonicalId: 'NP50230', legacyId: 'NP05023', numericId: 5023, variantIndex: 0, name: '看護', role: '看護', facilityId: 'FC00101', defaultDialogue: '「深呼吸，別慌張。若想研習急救包紮與護理手藝，隨時跟我說。」', dialogues: ["「深呼吸，別慌張。若想研習急救包紮與護理手藝，隨時跟我說。」","「創口若是沾染泥砂，務必先以清水沖洗，切莫硬纏紗布。」","「隨身備妥藥草膏與乾淨布巾，危急關頭能救下同伴的性命。」"] }
];

const LEGACY_NPC_ID_MAP: Record<string, string> = {
  'NP001': 'NP50010',
  'NP002': 'NP50020',
  'NP003': 'NP50030',
  'NP004': 'NP50040',
  'NP005': 'NP50050',
  'NP006': 'NP50060',
  'NP007': 'NP50070',
  'NP008': 'NP50080',
  'NP009': 'NP50090',
  'NP010': 'NP50100',
  'NP011': 'NP50110',
  'NP012': 'NP50120',
  'NP013': 'NP50130',
  'NP014': 'NP50140',
  'NP015': 'NP50150',
  'NP020': 'NP50200',
  'NP021': 'NP50210',
  'NP022': 'NP50220',
  'NP023': 'NP50230',
  'guard_scout': 'NP50300'
};

/**
 * 將各類 NPC ID（數字、舊版 7 碼、英文字串）解析為標準 2+4+1 格式 (NPxxxxV)
 */
export function resolveCanonicalNpcId(idOrNumeric: string | number, variantIndex: number = 0): string {
  if (typeof idOrNumeric === 'number') {
    return `NP${String(idOrNumeric).padStart(4, '0')}${variantIndex}`;
  }
  const clean = idOrNumeric.trim();
  if (LEGACY_NPC_ID_MAP[clean]) {
    return LEGACY_NPC_ID_MAP[clean];
  }
  if (/^NP0\d{4}$/.test(clean)) {
    // Legacy 7-char padded format (NP + 0 + 4-digit base e.g. NP05001 -> NP50010)
    return `NP${clean.slice(3)}${variantIndex}`;
  }
  if (/^NP[1-9]\d{4}$/.test(clean)) {
    // Canonical 2+4+1 format (NP + 4-digit base + 1-digit variant e.g. NP50010)
    return clean;
  }
  const legacyMatch = clean.match(/^NP0?(\d{4})$/);
  if (legacyMatch) return `NP${legacyMatch[1]}${variantIndex}`;
  if (/^\d{4}$/.test(clean)) return `NP${clean}${variantIndex}`;
  const found = SEEDED_NPCS.find(n => n.name === clean || n.id === clean || n.legacyId === clean);
  if (found) return found.id;
  for (const facility of SEEDED_FACILITIES) {
    if (facility.npcs) {
      const nested = facility.npcs.find(n => n.name === clean || n.id === clean || n.legacyId === clean);
      if (nested) return nested.id;
    }
  }
  const regional = REGIONAL_TOWN_NPC_ROSTER.find(n => n.name === clean || n.id === clean || String(n.numericId) === clean);
  if (regional) return regional.id;
  return clean;
}

export function findRegionalTownNpc(idOrKey: string | number): TownNpcSeed | undefined {
  const canonical = resolveCanonicalNpcId(idOrKey);
  return REGIONAL_TOWN_NPC_ROSTER.find(
    (n) =>
      n.id === canonical ||
      n.id === idOrKey ||
      String(n.numericId) === String(idOrKey) ||
      n.name === idOrKey ||
      (n.title && `${n.title}‧${n.name}` === idOrKey)
  );
}

function toMasterNpcFromRegional(seed: TownNpcSeed): MasterNpc {
  return {
    id: seed.id,
    canonicalId: seed.id,
    numericId: seed.numericId,
    variantIndex: 0,
    name: seed.title ? `${seed.title}‧${seed.name}` : seed.name,
    role: seed.roleSummary,
    facilityId: seed.townId,
    defaultDialogue: seed.defaultDialogue,
    dialogues: seed.dialogues,
    ...(seed.hasFunction && seed.functionWindow
      ? {
          services: [
            {
              id: `regional_svc_${seed.id.toLowerCase()}`,
              label: seed.functionWindow,
              actionType: seed.serviceActionType ?? 'custom_action',
              requiredAct: seed.requiredAct
            }
          ]
        }
      : {})
  };
}

/**
 * 依據標準 2+4+1 ID、舊版 ID 或角色名稱查找 NPC 主檔實體
 */
export function findMasterNpc(idOrKey: string | number): MasterNpc | MasterNpcEntry | undefined {
  const canonical = resolveCanonicalNpcId(idOrKey);
  const fromSeeded = SEEDED_NPCS.find(n =>
    n.id === canonical ||
    n.id === idOrKey ||
    n.legacyId === idOrKey ||
    String(n.numericId) === String(idOrKey) ||
    n.name === idOrKey
  );
  if (fromSeeded) return fromSeeded;
  for (const facility of SEEDED_FACILITIES) {
    if (facility.npcs) {
      const nested = facility.npcs.find(n =>
        n.id === canonical ||
        n.id === idOrKey ||
        n.legacyId === idOrKey ||
        String(n.numericId) === String(idOrKey) ||
        n.name === idOrKey
      );
      if (nested) return nested;
    }
  }
  const regional = findRegionalTownNpc(idOrKey);
  if (regional) return toMasterNpcFromRegional(regional);
  return undefined;
}
