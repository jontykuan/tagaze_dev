/**
 * Random Incidents Master Seed Data
 * Conforms to .mnb/STANDARDS.md Section 10.2, GLOSSARY.md & .scratch/incidents/spec.md
 * Canonical Prefix + Numeric ID: IN00001 ~ IN99999
 */
import {
  MasterIncident,
  IncidentChoice,
  IncidentInjectedTokens,
  IncidentArchetype,
  IncidentDangerTier
} from '../domain/event/types';

// =============================================================
// 1. CANONICAL INCIDENTS SEED DATABASE (IN00001 ~ IN00020)
// =============================================================

export const CANONICAL_INCIDENTS: MasterIncident[] = [
  // -------------------------------------------------------------
  // [聖都安迦羅・暗渠地下水路 TW1005]
  // -------------------------------------------------------------
  {
    id: 'IN00001',
    canonicalId: 'IN00001',
    title: '[暗渠水蛭與溝鼠群]',
    archetype: 'AMBUSH',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '排查黑市暗道時腳下石板突然塌落，污水倒灌進涵洞。大群吸血水蛭混雜著赤紅眼睛的溝鼠自黑水翻湧而出，順著褲腿向上攀爬，刺骨腥臭堵死了唯一的去路。正面強行突破將遭水蛭附著噬咬，若擇路避退則需涉水穿尋其他乾燥管口。',
    applicableRegions: ['TW01005', 'region_sewers', 'region_outskirts'],
    applicableCommissionRanks: ['E', 'D'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      marks: { labor: 1.2, might: 1.5 },
      attachments: { bleed: 1.8 }
    },
    choices: [
      {
        id: 'choice_in00001_agg',
        title: '[積極: 突圍]',
        description: '正面迎戰魔物，突破水路。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '破水突圍',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO17001', name: '溝鼠', currentHp: 125, isPreemptive: true, isPursuing: false },
                { monsterCanonicalId: 'MO23001', name: '水蛭', currentHp: 135, isPreemptive: false, isPursuing: false }
              ],
              resources: [
                { itemCanonicalId: 'MT31001', name: '粗糙鼠皮', sellPrice: 25 }
              ],
              injectedAttachments: ['bleed']
            }
          }
        ],
        bonusReward: { silver: 120, exp: 60, reputation: 1 }
      },
      {
        id: 'choice_in00001_cau',
        title: '[保守: 繞行]',
        description: '脫離水道，尋找乾路迂迴。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '涉水迂迴',
            phaseType: 'move',
            ticks: 2,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00002',
    canonicalId: 'IN00002',
    title: '[黑市暗龕的夾層]',
    archetype: 'DISCOVERY',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '排污管道死角的青磚被撬動過，後面露出一個塗滿防水牛油的舊木龕。木蓋鎖頭雖已鏽蝕，但鎖孔旁隱隱有細銅絲連接著壁縫暗機關。夾層內透出金屬與皮革的氣息，強行拆解恐觸發毒針反噬。',
    applicableRegions: ['TW01005', 'region_sewers'],
    applicableCommissionRanks: ['E', 'D', 'C'],
    applicableCommissionTypes: ['gathering', 'exploration'],
    weightBias: {
      marks: { aware: 1.5, labor: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00002_agg',
        title: '[積極: 搜查]',
        description: '破開暗龕，搜取夾層物資。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '搜刮夾層',
            phaseType: 'mission',
            ticks: 1,
            tokens: {
              resources: [
                { itemCanonicalId: 'MT11001', name: '生鐵錠', sellPrice: 40 },
                { itemCanonicalId: 'MT31001', name: '粗糙皮革', sellPrice: 25 }
              ],
              injectedAttachments: ['poison']
            }
          }
        ],
        bonusReward: { silver: 150, exp: 50, reputation: 1 }
      },
      {
        id: 'choice_in00002_cau',
        title: '[保守: 略過]',
        description: '不觸動暗龕，逕直前行。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '穩健行進',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00003',
    canonicalId: 'IN00003',
    title: '[沉澱池受困的學徒]',
    archetype: 'rescue',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '化糞沉澱池深處傳來少年微弱的呼救聲。一名私自前來黑市取貨的商會學徒陷在黏稠爛泥裡，兩隻爛泥怪正緩慢收攏泥身將他往下拖拽，管頂石樑更有毒蝠尖叫盤旋。涉入泥池救援將陷入減速苦戰，若棄之不顧則可保全隊伍節奏徑直撤離。',
    applicableRegions: ['TW01005', 'region_sewers'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      marks: { mercy: 1.8, endur: 1.4 }
    },
    choices: [
      {
        id: 'choice_in00003_agg',
        title: '[積極: 援救]',
        description: '涉水迎戰爛泥怪，救出學徒。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '泥沼救援戰',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO53001', name: '爛泥怪', currentHp: 190, isPreemptive: false, isPursuing: false }
              ],
              protectedEntity: {
                id: 'prot_apprentice',
                name: '商會學徒',
                currentHp: 70,
                maxHp: 70,
                actionSpeedAg: 45,
                behaviorType: 'panicked',
                failureRewardPenalty: { silverPenalty: 200, reputationPenalty: 2 }
              },
              injectedAttachments: ['slow']
            }
          }
        ],
        bonusReward: { silver: 300, exp: 120, reputation: 3 }
      },
      {
        id: 'choice_in00003_cau',
        title: '[保守: 離開]',
        description: '不介入險情，直接離開。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '繞道脫離',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00004',
    canonicalId: 'IN00004',
    title: '[排污總管深處的甜腥味]',
    archetype: 'AMBUSH',
    displayTier: 'beast',
    trueTier: 'dragon',
    isDeceptiveTrap: true,
    clueLogText: '管壁上沒有任何鼠類活動痕跡，污水泛著刺鼻的甜杏仁味，四周乾淨得過分。',
    description: '深入未標記的深水排污總管時，四周安靜得令人毛骨悚然。管壁上毫無鼠類與苔蘚痕跡，污水泛著奇異甜杏仁味，水底一整片龐大黑影正隨著呼吸律動起伏。強探巢穴必招致變異巨蝠的致命撲殺，即便當機立斷後撤，揮發的酸腐毒氣仍會灼蝕護具。',
    applicableRegions: ['TW01005', 'region_sewers'],
    applicableCommissionRanks: ['C', 'B', 'A'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      attachments: { poison: 2.0 }
    },
    choices: [
      {
        id: 'choice_in00004_agg',
        title: '[積極: 深入]',
        description: '強入管線深處，清剿毒巢。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '毒蝠巢死鬥',
            phaseType: 'battle',
            ticks: 3,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO17002', name: '變異毒蝠母體', currentHp: 450, isPreemptive: true, isPursuing: true }
              ],
              injectedAttachments: ['poison', 'vulnerable']
            }
          }
        ],
        bonusReward: { silver: 800, exp: 400, reputation: 5 }
      },
      {
        id: 'choice_in00004_cau',
        title: '[保守: 撤退]',
        description: '全速撤出管道，脫離險境。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '斷尾疾奔',
            phaseType: 'move',
            ticks: 2,
            tokens: {
              injectedAttachments: ['decay']
            }
          }
        ]
      }
    ]
  },

  // -------------------------------------------------------------
  // [希歐司綠洲・外圍荒漠 TW1003]
  // -------------------------------------------------------------
  {
    id: 'IN00005',
    canonicalId: 'IN00005',
    title: '[沙丘碎石帶的黑蠍]',
    archetype: 'AMBUSH',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '熱浪蒸騰的碎石沙丘下，隊伍落下的陰影驚醒了伏臥在岩片下的黑蠍。烏黑油亮的尾刺自沙礫中猛然倒豎，尖端凝著濁黃毒液，直逼前鋒腳踝。正面截擊可斬獲毒針素材但面臨中毒風險，後撤避險則需耗時翻越陡峭碎石脊。',
    applicableRegions: ['TW01003', 'region_desert'],
    applicableCommissionRanks: ['E', 'D'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      marks: { aware: 1.4, endur: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00005_agg',
        title: '[積極: 迎擊]',
        description: '正面斬殺黑蠍，清理前路。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '碎石迎擊',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO26001', name: '黑蠍', currentHp: 160, isPreemptive: true, isPursuing: false }
              ],
              resources: [
                { itemCanonicalId: 'MT41002', name: '黑蠍毒針', sellPrice: 35 }
              ],
              injectedAttachments: ['poison']
            }
          }
        ],
        bonusReward: { silver: 160, exp: 70, reputation: 1 }
      },
      {
        id: 'choice_in00005_cau',
        title: '[保守: 避退]',
        description: '拉開距離，翻越沙丘離開。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '沙丘避險',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00006',
    canonicalId: 'IN00006',
    title: '[流沙半掩的商隊貨車]',
    archetype: 'DISCOVERY',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '喀喀里希湖西側鹽灘上，一輛滿載香料與貨箱的駱駝木車正緩慢沉入漏斗狀的流沙漩渦，木架在沙層擠壓下發出沉悶斷裂聲，四周沙面微顫。冒險攀爬車軸搶運物資面臨流沙深陷與減速代價，若置之不理則可安穩避開沙窩。',
    applicableRegions: ['TW01003', 'region_desert'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['gathering', 'exploration'],
    weightBias: {
      marks: { labor: 1.6 }
    },
    choices: [
      {
        id: 'choice_in00006_agg',
        title: '[積極: 搜取]',
        description: '踏入流沙邊緣，搶取貨物。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '流沙作業',
            phaseType: 'mission',
            ticks: 2,
            tokens: {
              resources: [
                { itemCanonicalId: 'MT21003', name: '綠洲香料', sellPrice: 150 }
              ],
              injectedAttachments: ['slow']
            }
          }
        ],
        bonusReward: { silver: 500, exp: 150, reputation: 2 }
      },
      {
        id: 'choice_in00006_cau',
        title: '[保守: 離開]',
        description: '避開流沙漩渦，直接離開。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '繞道脫離',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00007',
    canonicalId: 'IN00007',
    title: '[沙丘上的黃銅水壺]',
    archetype: 'DISCOVERY',
    displayTier: 'beast',
    trueTier: 'dragon',
    isDeceptiveTrap: true,
    clueLogText: '沙坑中央的水壺在陽光下反光，但四周乾淨得詭異，沒有一絲風吹過的紋理，腳下沙層深處傳來極沉悶的節奏震顫。',
    description: '乾枯沙盆正中斜插著一隻反光的黃銅水壺，壺嘴還滴著清水。然而四周平滑如鏡沒有任何風吹波紋，沙層深處每隔幾息便傳來極低沉的律動震顫。踏入盆地將直接驚醒霸主帝王蠍，即便察覺異常即刻後撤，地動引發的沙浪撕扯與外圍尾刺橫掃仍會重創後衛。',
    applicableRegions: ['TW01003', 'region_desert'],
    applicableCommissionRanks: ['C', 'B', 'A'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { aware: 1.8 }
    },
    choices: [
      {
        id: 'choice_in00007_agg',
        title: '[積極: 探查]',
        description: '步入沙盆中心，取水查探。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '帝王蠍伏擊',
            phaseType: 'battle',
            ticks: 3,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO26002', name: '帝王蠍', currentHp: 650, isPreemptive: true, isPursuing: true }
              ],
              injectedAttachments: ['paralysis', 'vulnerable']
            }
          }
        ],
        bonusReward: { silver: 1200, exp: 600, reputation: 6 }
      },
      {
        id: 'choice_in00007_cau',
        title: '[保守: 撤退]',
        description: '察覺異常，全隊即刻後撤。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '狂暴逃亡',
            phaseType: 'move',
            ticks: 2,
            tokens: {
              injectedAttachments: ['vulnerable', 'bleed']
            }
          }
        ]
      }
    ]
  },
  {
    id: 'IN00008',
    canonicalId: 'IN00008',
    title: '[喀喀里希湖畔的突發塵暴]',
    archetype: 'HAZARD',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '荒漠風口突然湧起數丈高的狂暴土牆，夾雜粗砂與滾燙氣浪呼嘯而來，視線瞬間被壓縮至身前兩步，呼吸乾燥如吞木炭。頂風強行突破將承受粗砂遮目與視野受損，若就地尋找背風巨岩固守避風則需空耗大量探索時程。',
    applicableRegions: ['TW01003', 'region_desert'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { endur: 1.5 }
    },
    choices: [
      {
        id: 'choice_in00008_agg',
        title: '[積極: 強渡]',
        description: '頂著風沙，強行推進。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '頂風跋涉',
            phaseType: 'move',
            ticks: 2,
            tokens: {
              injectedAttachments: ['darkness']
            }
          }
        ]
      },
      {
        id: 'choice_in00008_cau',
        title: '[保守: 避險]',
        description: '尋找岩石掩體，扎營暫避。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '防風避險',
            phaseType: 'mission',
            ticks: 3,
            tokens: {}
          }
        ]
      }
    ]
  },

  // -------------------------------------------------------------
  // [森之城寨祈魯雅・大密林 TW1004]
  // -------------------------------------------------------------
  {
    id: 'IN00009',
    canonicalId: 'IN00009',
    title: '[樹冠腐木中的赤針蜂]',
    archetype: 'AMBUSH',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '踩過中空腐朽的倒木時，震動震碎了底部的泥窩。成群赤紅如火、指頭長短的野蜂呼嘯著從樹幹裂口衝出，尾端螫針閃著黃濁毒水，直撲後排。正面迎擊可殲滅蜂群採集毒囊但必受麻痺螫傷，壓低身形疾步脫身則能保全狀態。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['E', 'D'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { aware: 1.3, might: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00009_agg',
        title: '[積極: 迎戰]',
        description: '就地迎擊，消滅赤針蜂群。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '蜂群合擊',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO22001', name: '赤針蜂', currentHp: 110, isPreemptive: true, isPursuing: false }
              ],
              resources: [
                { itemCanonicalId: 'MT41002', name: '赤針毒囊', sellPrice: 40 }
              ],
              injectedAttachments: ['paralysis']
            }
          }
        ],
        bonusReward: { silver: 180, exp: 80, reputation: 1 }
      },
      {
        id: 'choice_in00009_cau',
        title: '[保守: 避退]',
        description: '壓低身形，迅速脫離樹叢。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '伏地疾走',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00010',
    canonicalId: 'IN00010',
    title: '[巨根裂隙的巡林隊哨兵]',
    archetype: 'RESCUE',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '巨木深溝中傳來骨肉撕咬聲。一名半精靈巡林哨兵長弓折斷、腿部負傷受困在窄縫裡，兩頭巨狼與一頭頭狼正瘋狂刨土低吼，尖牙離哨兵僅隔半尺。突入狹窄裂隙迎擊狼群可保全傷員並獲圖紙謝禮，若不作救援迅速離開則能確保隊伍無損。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      marks: { mercy: 1.6, endur: 1.5 }
    },
    choices: [
      {
        id: 'choice_in00010_agg',
        title: '[積極: 援救]',
        description: '迎戰狼群，解救受困哨兵。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '狼群激戰',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO11006', name: '頭狼', currentHp: 240, isPreemptive: true, isPursuing: false },
                { monsterCanonicalId: 'MO11004', name: '森林狼', currentHp: 150, isPreemptive: false, isPursuing: false }
              ],
              protectedEntity: {
                id: 'prot_sentry',
                name: '巡林哨兵',
                currentHp: 90,
                maxHp: 90,
                actionSpeedAg: 50,
                behaviorType: 'defensive',
                failureRewardPenalty: { silverPenalty: 250, reputationPenalty: 2 }
              }
            }
          }
        ],
        bonusReward: { silver: 450, exp: 200, reputation: 3, blueprintCanonicalId: 'MT83003' }
      },
      {
        id: 'choice_in00010_cau',
        title: '[保守: 離開]',
        description: '不介入險情，繞道離開。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '繞道脫離',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00011',
    canonicalId: 'IN00011',
    title: '[千年巨木下的靈藥叢]',
    archetype: 'DISCOVERY',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '背光的巨木樹根瘤上生長著幾株泛著清香的靈藥，而盤曲的樹根正中央伏臥著一頭黑毛暴熊，呼嚕聲如悶雷滾動，利爪深陷泥土。強取靈藥勢必驚醒暴熊展開肉搏死戰並承擔重創，悄然繞行則可遠離猛獸領地。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['gathering', 'exploration'],
    weightBias: {
      marks: { aware: 1.5, foison: 1.4 }
    },
    choices: [
      {
        id: 'choice_in00011_agg',
        title: '[積極: 採集]',
        description: '主動出擊迎戰暴熊，採集靈草。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '巨熊怒吼',
            phaseType: 'battle',
            ticks: 3,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO11007', name: '暴熊', currentHp: 380, isPreemptive: false, isPursuing: false }
              ],
              resources: [
                { itemCanonicalId: 'MT21002', name: '高階清心草', sellPrice: 200 }
              ],
              injectedAttachments: ['bleed']
            }
          }
        ],
        bonusReward: { silver: 600, exp: 250, reputation: 3 }
      },
      {
        id: 'choice_in00011_cau',
        title: '[保守: 繞行]',
        description: '壓低腳步，繞過暴熊領地。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '靜音繞行',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00012',
    canonicalId: 'IN00012',
    title: '[古樹妖覺醒與地脈動盪]',
    archetype: 'HAZARD',
    displayTier: 'dragon',
    trueTier: 'dragon',
    description: '地底傳來古老巨木撕裂的駭人轟鳴，水缸粗細的漆黑古根狂暴穿破地表，帶刺食人藤如海浪般在林間蔓延，整座密林正在閉合鎖死。強行衝擊核心將直面天災級古樹妖，即便即刻斷後狂奔，蔓生藤條與地脈震盪仍會造成重度創傷與遲滯。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['B', 'A', 'S'],
    applicableCommissionTypes: ['subjugation', 'exploration'],
    weightBias: {
      marks: { endur: 2.0 }
    },
    choices: [
      {
        id: 'choice_in00012_agg',
        title: '[積極: 迎戰]',
        description: '正面斬擊古樹核心，死戰破障。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '地脈浩劫',
            phaseType: 'battle',
            ticks: 4,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO84001', name: '古樹妖核心', currentHp: 1200, isPreemptive: true, isPursuing: true }
              ],
              injectedAttachments: ['slow', 'vulnerable', 'poison']
            }
          }
        ],
        bonusReward: { silver: 2500, exp: 1200, reputation: 10 }
      },
      {
        id: 'choice_in00012_cau',
        title: '[保守: 撤退]',
        description: '全員斷後逃離，撤回安全區。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '浩劫逃生',
            phaseType: 'move',
            ticks: 3,
            tokens: {
              injectedAttachments: ['vulnerable', 'paralysis']
            }
          }
        ]
      }
    ]
  },

  // -------------------------------------------------------------
  // [特殊劇本：助手、競爭者與變體 IN00013 ~ IN00020]
  // -------------------------------------------------------------
  {
    id: 'IN00013',
    canonicalId: 'IN00013',
    title: '[皮皮幫受傷的信鴿]',
    archetype: 'DISCOVERY',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '通風井鐵網隙縫裡卡著一隻灰背信鴿，翅膀被鐵絲割傷滴著血，小腿上緊緊綁著一截帶有皮皮幫暗記的黃銅密筒。上前救護包紮可使信鴿短暫引路加快探索，若不作停留直接前行則無後續助力。',
    applicableRegions: ['TW01005', 'region_sewers'],
    applicableCommissionRanks: ['E', 'D', 'C'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { mercy: 1.5, labor: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00013_agg',
        title: '[積極: 救助]',
        description: '包紮信鴿傷勢，尋求引路。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '信鴿引路',
            phaseType: 'mission',
            ticks: 1,
            tokens: {
              helperTokens: [
                { id: 'pigeon_guide', name: '受救信鴿', assistanceType: 'work_speed', bonusValue: 20, durationTicks: 3 }
              ]
            }
          }
        ],
        bonusReward: { silver: 200, exp: 80, reputation: 2 }
      },
      {
        id: 'choice_in00013_cau',
        title: '[保守: 離開]',
        description: '不作停留，逕直前行。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '徑直前行',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00014',
    canonicalId: 'IN00014',
    title: '[巨木靈脈的微光仙子]',
    archetype: 'DISCOVERY',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '密林深處清泉周圍浮游著點點磷光，一隻巴掌大小的微光仙子正懸在枯竭泉眼上方，神情焦急地拍打著薄如蟬翼的雙翼。上前調動魔力滋養泉眼可得仙子祝福與視野庇護，若略過不顧則照常前進。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['gathering', 'exploration'],
    weightBias: {
      marks: { mercy: 1.7, aware: 1.4 }
    },
    choices: [
      {
        id: 'choice_in00014_agg',
        title: '[積極: 滋養]',
        description: '注入魔力滋養泉眼，獲得庇護。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '仙子引路跋涉',
            phaseType: 'move',
            ticks: 2,
            tokens: {
              helperTokens: [
                { id: 'fairy_guide', name: '微光仙子', assistanceType: 'scout_reveal', bonusValue: 1, durationTicks: 4 }
              ],
              injectedAttachments: ['focus']
            }
          }
        ],
        bonusReward: { silver: 300, exp: 160, reputation: 2 }
      },
      {
        id: 'choice_in00014_cau',
        title: '[保守: 離開]',
        description: '略過泉眼，照常前進。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '泉水休憩',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00015',
    canonicalId: 'IN00015',
    title: '[迷途的沼人草藥師]',
    archetype: 'RESCUE',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '乾涸河道淤泥中，一名背著採集竹簍的沼人老學者陷進爛泥，兩隻青鉗巨蟹正圍著竹簍亂咬，老學者動彈不得。拔刀解圍救出學者可獲隨行草藥調和治療，若不作涉足直接離開則省去戰鬥風險。',
    applicableRegions: ['TW01003', 'region_desert'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { mercy: 1.6, endur: 1.4 }
    },
    choices: [
      {
        id: 'choice_in00015_agg',
        title: '[積極: 援救]',
        description: '斬殺青鉗蟹，救護草藥師。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '解圍護衛',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO54001', name: '青鉗蟹', currentHp: 170, isPreemptive: false, isPursuing: false }
              ],
              protectedEntity: {
                id: 'prot_herbalist',
                name: '沼人草藥師',
                currentHp: 80,
                maxHp: 80,
                actionSpeedAg: 50,
                behaviorType: 'supportive',
                failureRewardPenalty: { silverPenalty: 150, reputationPenalty: 2 }
              },
              helperTokens: [
                { id: 'herbalist_tonic', name: '隨行草藥調和', assistanceType: 'support_heal', bonusValue: 20, durationTicks: 3 }
              ]
            }
          }
        ],
        bonusReward: { silver: 350, exp: 180, reputation: 3 }
      },
      {
        id: 'choice_in00015_cau',
        title: '[保守: 離開]',
        description: '不入泥潭，繞道離開。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '繞道脫離',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00016',
    canonicalId: 'IN00016',
    title: '[荒漠奪礦的野盜傭兵]',
    archetype: 'AMBUSH',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '隊伍剛在赤銅岩壁旁探出富礦，沙丘後便轉出三名蒙面持刀的野盜傭兵，一人直奔採礦鎬，另外兩人拔刀包抄隊伍退路。正面交戰擊潰掠奪者可奪回礦脈主導權，若退讓避開則需脫離該處採礦點。',
    applicableRegions: ['TW01003', 'region_desert'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['gathering', 'exploration'],
    weightBias: {
      marks: { might: 1.5, labor: 1.4 }
    },
    choices: [
      {
        id: 'choice_in00016_agg',
        title: '[積極: 迎戰]',
        description: '正面迎戰野盜，守護礦脈。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '礦脈保衛戰',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO81001', name: '盜賊', currentHp: 180, isPreemptive: true, isPursuing: false }
              ],
              competitorTokens: [
                { id: 'comp_mercenary', name: '野盜採掘手', interferenceType: 'resource_steal', currentHp: 120 }
              ]
            }
          }
        ],
        bonusReward: { silver: 400, exp: 200, reputation: 2 }
      },
      {
        id: 'choice_in00016_cau',
        title: '[保守: 退讓]',
        description: '退避交鋒，撤離該處礦點。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '退讓脫離',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00017',
    canonicalId: 'IN00017',
    title: '[暗渠清道夫的爭食比拼]',
    archetype: 'DISCOVERY',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '下城區排污總閘前，另一支冒險小隊正將一窩巨型溝鼠逼進死角搏殺，地上丟棄著未及清理的防水物資箱。切入閘門合力圍殺可截獲高階戰利品，若不作干涉直接離開則相安無事。',
    applicableRegions: ['TW01005', 'region_sewers'],
    applicableCommissionRanks: ['E', 'D', 'C'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      marks: { might: 1.3, labor: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00017_agg',
        title: '[積極: 搶攻]',
        description: '突入戰場中央，爭討首領。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '爭食競標',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO17001', name: '變異巨溝鼠', currentHp: 200, isPreemptive: false, isPursuing: false }
              ]
            }
          }
        ],
        bonusReward: { silver: 250, exp: 100, reputation: 1 }
      },
      {
        id: 'choice_in00017_cau',
        title: '[保守: 離開]',
        description: '不干涉戰局，逕直離開。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '徑直離開',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00018',
    canonicalId: 'IN00018',
    title: '[廢棄瓦斯管線爆裂]',
    archetype: 'HAZARD',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '黑市排氣管道中的鐵管鏽穿斷裂，刺鼻刺眼的易燃氣體洶湧噴出，通道被劇毒白霧填滿，任何火星都可能引發毀滅殉爆。冒險涉毒擰死閥門將受腐蝕毒傷但可獲獎賞，熄火摸黑繞行則免於爆燃但通道昏暗受阻。',
    applicableRegions: ['TW01005', 'region_sewers'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['exploration'],
    weightBias: {
      marks: { labor: 1.6, endur: 1.4 }
    },
    choices: [
      {
        id: 'choice_in00018_agg',
        title: '[積極: 搶修]',
        description: '強行突入毒霧，擰死閥門。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '閥門搶修',
            phaseType: 'mission',
            ticks: 2,
            tokens: {
              injectedAttachments: ['decay']
            }
          }
        ],
        bonusReward: { silver: 350, exp: 150, reputation: 2 }
      },
      {
        id: 'choice_in00018_cau',
        title: '[保守: 繞行]',
        description: '熄滅火源，摸黑繞道前進。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '盲目跋涉',
            phaseType: 'move',
            ticks: 2,
            tokens: {
              injectedAttachments: ['darkness']
            }
          }
        ]
      }
    ]
  },
  {
    id: 'IN00019',
    canonicalId: 'IN00019',
    title: '[食人藤纏繞的巡林木車]',
    archetype: 'RESCUE',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '古樹斜坡下一輛巡林糧車側翻，密密麻麻的帶刺食人藤正像蟒蛇般死死絞緊車身，車夫雙腿被藤蔓纏住發出悽厲慘叫。迎戰藤核強行救援需承受倒刺毒素但可保全糧車，若規避險情直接離開則人員安全脫險但放棄車輛物資。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { might: 1.5, mercy: 1.5 }
    },
    choices: [
      {
        id: 'choice_in00019_agg',
        title: '[積極: 援救]',
        description: '斬殺食人藤核，保全車伕與物資。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '藤蔓死鬥',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO32001', name: '食人藤核', currentHp: 260, isPreemptive: true, isPursuing: false }
              ],
              protectedEntity: {
                id: 'prot_supply_wagon',
                name: '巡林補給木車',
                currentHp: 120,
                maxHp: 120,
                actionSpeedAg: 30,
                behaviorType: 'defensive'
              },
              injectedAttachments: ['poison']
            }
          }
        ],
        bonusReward: { silver: 450, exp: 220, reputation: 3 }
      },
      {
        id: 'choice_in00019_cau',
        title: '[保守: 離開]',
        description: '避開危險藤蔓，直接撤出。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '避險離開',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00020',
    canonicalId: 'IN00020',
    title: '[喀喀里希的古代蜃景]',
    archetype: 'DISCOVERY',
    displayTier: 'beast',
    trueTier: 'dragon',
    isDeceptiveTrap: true,
    clueLogText: '湖面波紋與倒影不對稱，水邊水鳥皆面朝陸地僵立不動，空氣中沒有一絲水腥味，反而有股燒焦的以太灼熱。',
    description: '乾涸湖心憑空浮現古代祭壇的倒影，光暈散發著奇異的神聖微光。但水波與影子完全錯位，水鳥僵立不動，空氣中瀰漫著以太灼燒的焦臭。步入核心將引動狂暴以太幻象首領，即使立刻退避離開，以太激波衝擊仍會引發精神震顫與麻痺。',
    applicableRegions: ['TW01003', 'region_desert'],
    applicableCommissionRanks: ['C', 'B', 'A'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { aware: 2.0 }
    },
    choices: [
      {
        id: 'choice_in00020_agg',
        title: '[積極: 探查]',
        description: '踏入以太核心，探查祭壇。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '蜃景幻劫',
            phaseType: 'battle',
            ticks: 3,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO26002', name: '以太幻化首領', currentHp: 800, isPreemptive: true, isPursuing: true }
              ],
              injectedAttachments: ['paralysis', 'vulnerable']
            }
          }
        ],
        bonusReward: { silver: 1500, exp: 800, reputation: 8 }
      },
      {
        id: 'choice_in00020_cau',
        title: '[保守: 撤退]',
        description: '退出以太場域，退回湖畔。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '破障退避',
            phaseType: 'move',
            ticks: 2,
            tokens: {
              injectedAttachments: ['paralysis']
            }
          }
        ]
      }
    ]
  },
  // -------------------------------------------------------------
  // [擴充劇本：平原、地下蟻穴、密林荒漠禁地 IN00021 ~ IN00032]
  // -------------------------------------------------------------
  {
    id: 'IN00021',
    canonicalId: 'IN00021',
    title: '[麥田邊緣的紅眼兔群]',
    archetype: 'AMBUSH',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '穿過剛割完的麥茬地時，草垛下突然竄出一大群受驚的紅眼兔。這群野物紅著眼睛在泥埂上亂撞，尖爪直撲後排下盤。正面回防截殺可斬獲食材皮毛但陣型受衝，借田埂石壟避退則能整隊安穩脫險。',
    applicableRegions: ['TW01001', 'region_plains', 'region_outskirts'],
    applicableCommissionRanks: ['F', 'E'],
    applicableCommissionTypes: ['gathering', 'exploration'],
    weightBias: {
      marks: { aware: 1.2, foison: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00021_agg',
        title: '[積極: 迎擊]',
        description: '回身斬殺兔群，收穫皮肉。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '麥茬截擊',
            phaseType: 'battle',
            ticks: 1,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO11001', name: '狂暴野兔', currentHp: 80, isPreemptive: true, isPursuing: false }
              ],
              resources: [
                { itemCanonicalId: 'MT31007', name: '野兔毛皮', sellPrice: 20 },
                { itemCanonicalId: 'MT31008', name: '兔肉', sellPrice: 15 }
              ],
              injectedAttachments: ['slow']
            }
          }
        ],
        bonusReward: { silver: 60, exp: 30, reputation: 1 }
      },
      {
        id: 'choice_in00021_cau',
        title: '[保守: 避退]',
        description: '退守田埂石壟，驅散野物。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '石壟整裝',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00022',
    canonicalId: 'IN00022',
    title: '[泥濘路坎的破板車]',
    archetype: 'RESCUE',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '暴雨將土路泡成泥窪，老農運菜的雙輪車深陷泥坎車軸斷裂。兩隻肚子乾癟的野狗圍著車板狂吠撲咬，爪子直掏蜷縮在車底的老農。突前拔刀斬狗可解救老農獲贈乾糧但靴灌厚泥，若大聲呼喝驚退野狗則無損離開。',
    applicableRegions: ['TW01001', 'region_plains'],
    applicableCommissionRanks: ['F', 'E'],
    applicableCommissionTypes: ['exploration', 'transport'],
    weightBias: {
      marks: { mercy: 1.5, labor: 1.2 }
    },
    choices: [
      {
        id: 'choice_in00022_agg',
        title: '[積極: 援救]',
        description: '拔刀斬殺野狗，解救老農。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '泥坎解圍',
            phaseType: 'battle',
            ticks: 1,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO11002', name: '竊狗', currentHp: 90, isPreemptive: false, isPursuing: false }
              ],
              protectedEntity: {
                id: 'vegetable_farmer',
                name: '送菜老農',
                currentHp: 60,
                maxHp: 60,
                actionIntervalTicks: 2,
                actionType: 'coward_flee'
              },
              resources: [
                { itemCanonicalId: 'CS11001', name: '胡蘿蔔乾口糧', sellPrice: 30 }
              ],
              injectedAttachments: ['slow']
            }
          }
        ],
        bonusReward: { silver: 90, exp: 45, reputation: 1 }
      },
      {
        id: 'choice_in00022_cau',
        title: '[保守: 喝退]',
        description: '大聲呼喝驚退野狗，直接離開。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '路旁戒備',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00023',
    canonicalId: 'IN00023',
    title: '[退役斥候的篝火殘煙]',
    archetype: 'DISCOVERY',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '荒野分岔的老枯樹下飄著細煙，一名瘸腿老兵正用鐵條撥弄炭火烤硬麥餅。老兵看見隊伍佩戴的公會徽章，揚起下巴指了指身旁的石板。上前分食盤道可得老斥候指引前方捷徑，若點頭致意直接穿過則照常前行。',
    applicableRegions: ['TW01001', 'region_plains', 'region_outskirts'],
    applicableCommissionRanks: ['F', 'E', 'D'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { labor: 1.3, aware: 1.2 }
    },
    choices: [
      {
        id: 'choice_in00023_agg',
        title: '[積極: 交涉]',
        description: '上前分食乾糧，探聽前路。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '斥候引路',
            phaseType: 'move',
            ticks: 1,
            tokens: {
              helperTokens: [
                { id: 'veteran_scout', name: '退役斥候阿卡', assistanceType: 'scout_reveal', bonusValue: 1, durationTicks: 3 }
              ]
            }
          }
        ],
        bonusReward: { silver: 40, exp: 50, reputation: 1 }
      },
      {
        id: 'choice_in00023_cau',
        title: '[保守: 略過]',
        description: '點頭致意，照原路前行。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '平原常規推進',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00024',
    canonicalId: 'IN00024',
    title: '[驟雨沖垮的石板溝]',
    archetype: 'HAZARD',
    displayTier: 'insect',
    trueTier: 'insect',
    description: '午後暴雨將原本乾涸的引水渠沖成齊腰深的泥石急流，青石板橋徹底斷裂，爛泥枯枝將唯一的路口封得嚴嚴實實。結繩強渡急流可保全行進時間但受濁水滯步，沿溝上溯尋石埂繞道則乾燥穩健但耗時延長。',
    applicableRegions: ['TW01001', 'region_plains'],
    applicableCommissionRanks: ['F', 'E', 'D'],
    applicableCommissionTypes: ['exploration', 'transport'],
    weightBias: {
      marks: { endur: 1.4 }
    },
    choices: [
      {
        id: 'choice_in00024_agg',
        title: '[積極: 強渡]',
        description: '結繩涉水，強渡急流。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '結繩強渡',
            phaseType: 'move',
            ticks: 1,
            tokens: {
              injectedAttachments: ['slow']
            }
          }
        ]
      },
      {
        id: 'choice_in00024_cau',
        title: '[保守: 繞行]',
        description: '沿渠上溯，尋找窄口過水。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '上溯尋渡',
            phaseType: 'move',
            ticks: 2,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00025',
    canonicalId: 'IN00025',
    title: '[岩隙破壁的巨顎兵蟻]',
    archetype: 'AMBUSH',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '採掘震動震塌了坑道夾層，整面脆石壁轟然坍塌，兩隻工蟻與一隻巨顎兵蟻破壁而出，鐵鉗般的巨顎當頭咬向前鋒面門。挺盾迎戰可斬殺兵蟻繳獲大顎素材但前鋒承受挫傷流血，疾步回縮封堵破口則安全避開蟻害。',
    applicableRegions: ['TW01002', 'region_mines', 'TW01005'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['exploration', 'subjugation', 'gathering'],
    weightBias: {
      marks: { might: 1.5, labor: 1.2 },
      attachments: { bleed: 1.5 }
    },
    choices: [
      {
        id: 'choice_in00025_agg',
        title: '[積極: 迎戰]',
        description: '挺盾迎擊，斬殺巨顎兵蟻。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '破壁搏殺',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO21001', name: '兵蟻', currentHp: 280, isPreemptive: true, isPursuing: false },
                { monsterCanonicalId: 'MO22003', name: '工蟻', currentHp: 160, isPreemptive: false, isPursuing: false }
              ],
              resources: [
                { itemCanonicalId: 'MT41003', name: '巨蟻大顎', sellPrice: 60 }
              ],
              injectedAttachments: ['bleed']
            }
          }
        ],
        bonusReward: { silver: 240, exp: 160, reputation: 2 }
      },
      {
        id: 'choice_in00025_cau',
        title: '[保守: 固守]',
        description: '迅速後撤，封堵坍塌破口。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '封門阻隔',
            phaseType: 'move',
            ticks: 2,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00026',
    canonicalId: 'IN00026',
    title: '[鑿岩坑道的拾荒矮人]',
    archetype: 'DISCOVERY',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '廢棄採礦面裡一名滿身煤灰的矮人正瘋狂掄鎬偷掘錫礦，頂棚的盲眼蝙蝠被金屬撞擊聲激怒，尖叫著撲向兩撥人馬。正面拔刀制伏毒蝠驅散矮人可獨佔富礦但受黑霧遮目，若不作糾纏直接離開則相安無事。',
    applicableRegions: ['TW01002', 'region_mines'],
    applicableCommissionRanks: ['D', 'C', 'B'],
    applicableCommissionTypes: ['gathering', 'exploration'],
    weightBias: {
      marks: { greed: 1.4, labor: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00026_agg',
        title: '[積極: 驅逐]',
        description: '斬殺毒蝠並驅退矮人，獨佔礦脈。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '驅逐奪礦',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO17002', name: '毒蝠', currentHp: 110, isPreemptive: true, isPursuing: false }
              ],
              resources: [
                { itemCanonicalId: 'MT11001', name: '生鐵錠', sellPrice: 40 }
              ],
              injectedAttachments: ['darkness']
            }
          }
        ],
        bonusReward: { silver: 350, exp: 180, reputation: 2 }
      },
      {
        id: 'choice_in00026_cau',
        title: '[保守: 離開]',
        description: '不作爭搶，直接離開採礦面。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '徑直離開',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00027',
    canonicalId: 'IN00027',
    title: '[被繭化的採礦老工]',
    archetype: 'RESCUE',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '豎井絞盤旁的樑木下吊著一人多高的白色絲繭，老工在繭內微弱抽搐。兩隻黑斑地穴蜘蛛正順著絲線下滑，尖牙滴著消化黏液。射絲撲救可救下採礦老工獲取礦道指引但受濺射毒傷，若不作涉足直接撤離則保全自身。',
    applicableRegions: ['TW01002', 'region_mines'],
    applicableCommissionRanks: ['D', 'C', 'B', 'A'],
    applicableCommissionTypes: ['exploration', 'subjugation', 'rescue'],
    weightBias: {
      marks: { mercy: 1.6, aware: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00027_agg',
        title: '[積極: 援救]',
        description: '斬斷蛛絲接下老工，迎擊毒蛛。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '懸絲接人',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO26001', name: '巨蜘蛛', currentHp: 320, isPreemptive: true, isPursuing: false }
              ],
              protectedEntity: {
                id: 'old_miner',
                name: '採礦老工',
                currentHp: 50,
                maxHp: 50,
                actionIntervalTicks: 3,
                actionType: 'coward_flee'
              },
              helperTokens: [
                { id: 'miner_guide', name: '老工指路', assistanceType: 'scout_reveal', bonusValue: 2, durationTicks: 2 }
              ],
              injectedAttachments: ['poison']
            }
          }
        ],
        bonusReward: { silver: 400, exp: 220, reputation: 3 }
      },
      {
        id: 'choice_in00027_cau',
        title: '[保守: 離開]',
        description: '不入蛛巢，直接撤離豎井。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '避險撤離',
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00028',
    canonicalId: 'IN00028',
    title: '[晶石深處的白卵母巢]',
    archetype: 'AMBUSH',
    displayTier: 'beast',
    trueTier: 'dragon',
    isDeceptiveTrap: true,
    clueLogText: '壁面上泛著藍光的不是普通的螢石，而是被高濃度強酸反覆溶蝕後留下的結晶外殼；坑道地面每隔幾息便傳來磨盤轉動的節奏震動。',
    description: '晶石洞最底層堆滿半透明的白色巨卵，四周安靜得連水滴聲都沒有。壁上泛著酸蝕結晶微光，地底傳來磨盤般的沉重律動。強行深入育卵王座將直面狂暴蟻后與強酸澆淋，即使當機立斷炸坍通路撤離，後衛仍將承受飛石重擊與酸蝕傷害。',
    applicableRegions: ['TW01002', 'region_mines'],
    applicableCommissionRanks: ['C', 'B', 'A'],
    applicableCommissionTypes: ['exploration', 'gathering', 'subjugation'],
    weightBias: {
      marks: { greed: 1.8, aware: 1.5 }
    },
    choices: [
      {
        id: 'choice_in00028_agg',
        title: '[積極: 深入]',
        description: '強入晶石母巢，探勘深處。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '母巢死局',
            phaseType: 'battle',
            ticks: 3,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO22001', name: '狂暴蟻后', currentHp: 1200, isPreemptive: true, isPursuing: true },
                { monsterCanonicalId: 'MO21001', name: '近衛兵蟻', currentHp: 400, isPreemptive: true, isPursuing: true }
              ],
              injectedAttachments: ['decay', 'vulnerable']
            }
          }
        ],
        bonusReward: { silver: 2000, exp: 1000, reputation: 10 }
      },
      {
        id: 'choice_in00028_cau',
        title: '[保守: 撤退]',
        description: '引爆通路阻敵，狼狽撤出。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '炸坍通路',
            phaseType: 'move',
            ticks: 2,
            tokens: {
              injectedAttachments: ['decay']
            }
          }
        ]
      }
    ]
  },
  {
    id: 'IN00029',
    canonicalId: 'IN00029',
    title: '[枯枝吊囊的鬼面蛛]',
    archetype: 'AMBUSH',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '密林濃霧瀰漫，幾根比手指還粗的蛛絲無聲垂落。樹冠樹皮突然翻開，兩隻生著慘白人臉花紋的巨型毒蛛倒吊俯衝直撲後排。前衛回身橫盾截殺可奪取毒囊但後衛受麻痺毒毛波及，揮舞火把濃煙驅離則避開毒害但被迫繞行。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['C', 'B', 'A'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      marks: { might: 1.4, aware: 1.5 },
      attachments: { paralysis: 1.6 }
    },
    choices: [
      {
        id: 'choice_in00029_agg',
        title: '[積極: 迎戰]',
        description: '回身橫盾截殺，斬殺鬼面蛛。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '林冠反絞',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO26001', name: '鬼面巨蛛', currentHp: 380, isPreemptive: true, isPursuing: false }
              ],
              resources: [
                { itemCanonicalId: 'MT41002', name: '鬼面蛛毒囊', sellPrice: 80 }
              ],
              injectedAttachments: ['paralysis']
            }
          }
        ],
        bonusReward: { silver: 360, exp: 240, reputation: 3 }
      },
      {
        id: 'choice_in00029_cau',
        title: '[保守: 避退]',
        description: '以火把濃煙驅離，繞道脫身。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '避煙繞行',
            phaseType: 'move',
            ticks: 2,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00030',
    canonicalId: 'IN00030',
    title: '[地陷沙渦與翻騰沙蟲]',
    archetype: 'HAZARD',
    displayTier: 'dragon',
    trueTier: 'dragon',
    description: '腳下沙丘突發劇烈崩塌形成數十丈寬的流沙漏斗，一頭磨碾般粗壯的深淵巨沙蟲自地底翻江倒海衝出，巨口吞噬整座沙谷。在流沙中逆向迎戰必遭巨口吞噬，即便斬斷馱負死命逃向硬石崖，後衛仍將承受沙浪重擊與防禦崩解。',
    applicableRegions: ['TW01003', 'region_desert'],
    applicableCommissionRanks: ['B', 'A', 'S'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      marks: { might: 2.0, endur: 2.0 }
    },
    choices: [
      {
        id: 'choice_in00030_agg',
        title: '[積極: 迎戰]',
        description: '逆向衝擊沙蟲，死戰迎敵。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '天災沙葬',
            phaseType: 'battle',
            ticks: 3,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO22004', name: '深淵霸主沙蟲', currentHp: 2200, isPreemptive: true, isPursuing: true }
              ],
              injectedAttachments: ['vulnerable', 'slow']
            }
          }
        ],
        bonusReward: { silver: 3000, exp: 1500, reputation: 12 }
      },
      {
        id: 'choice_in00030_cau',
        title: '[保守: 撤退]',
        description: '全員輕裝狂奔，撤向硬石崖。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '狂沙死逃',
            phaseType: 'move',
            ticks: 2,
            tokens: {
              injectedAttachments: ['vulnerable']
            }
          }
        ]
      }
    ]
  },
  {
    id: 'IN00031',
    canonicalId: 'IN00031',
    title: '[霧中引路的孤角白鹿]',
    archetype: 'DISCOVERY',
    displayTier: 'insect',
    trueTier: 'beast',
    description: '密林迷霧遮天蔽日，指南針瘋狂打轉。迷茫間，幾丈外的樹影中無聲踱出一頭雪白公鹿，額生單角，靜靜回頭凝視眾人。兵器歸鞘跟隨白鹿可穿透迷霧獲得視野指引，若背靠巨石結陣等待霧散則穩健但耗時。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['D', 'C', 'B', 'A'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { mercy: 1.5, foison: 1.4 }
    },
    choices: [
      {
        id: 'choice_in00031_agg',
        title: '[積極: 跟隨]',
        description: '收斂兵器，跟隨白鹿穿越迷霧。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '白鹿引路',
            phaseType: 'move',
            ticks: 1,
            tokens: {
              helperTokens: [
                { id: 'white_stag', name: '孤角白鹿', assistanceType: 'scout_reveal', bonusValue: 2, durationTicks: 3 }
              ],
              injectedAttachments: ['focus']
            }
          }
        ],
        bonusReward: { silver: 180, exp: 140, reputation: 2 }
      },
      {
        id: 'choice_in00031_cau',
        title: '[保守: 固守]',
        description: '背靠巨石結陣，等待山風吹散霧氣。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '抱石候風',
            phaseType: 'move',
            ticks: 2,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'IN00032',
    canonicalId: 'IN00032',
    title: '[林間剪徑的黑矛獵隊]',
    archetype: 'AMBUSH',
    displayTier: 'beast',
    trueTier: 'beast',
    description: '兩根削尖的倒鉤黑木矛釘在眾人腳前半寸，三名面裹黑布的非法私獵者自樹頂跳下封堵狹窄山道，亮出矛尖索要過路稅。拔刀正面衝殺可制裁私獵者繳獲獵矛但前鋒受刺傷流血，若規避交鋒繞行密林暗道則多耗時程但無傷通過。',
    applicableRegions: ['TW01004', 'region_forest'],
    applicableCommissionRanks: ['C', 'B', 'A'],
    applicableCommissionTypes: ['exploration', 'transport', 'subjugation'],
    weightBias: {
      marks: { greed: 1.5, might: 1.3 }
    },
    choices: [
      {
        id: 'choice_in00032_agg',
        title: '[積極: 迎戰]',
        description: '拔刀正面衝殺，擊潰私獵者。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseName: '隘口破賊',
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [
                { monsterCanonicalId: 'MO64001', name: '非法獵手頭目', currentHp: 350, isPreemptive: true, isPursuing: false }
              ],
              competitorTokens: [
                { id: 'black_spear_poacher', name: '黑矛私獵手', interferenceType: 'aggro_draw', currentHp: 150 }
              ],
              resources: [
                { itemCanonicalId: 'MT11001', name: '精鐵獵矛頭', sellPrice: 50 }
              ],
              injectedAttachments: ['bleed']
            }
          }
        ],
        bonusReward: { silver: 450, exp: 260, reputation: 4 }
      },
      {
        id: 'choice_in00032_cau',
        title: '[保守: 繞行]',
        description: '規避正面衝突，繞行密林脫離。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseName: '迂迴脫離',
            phaseType: 'move',
            ticks: 2,
            tokens: {}
          }
        ]
      }
    ]
  }
];

// -------------------------------------------------------------
// 2. LEGACY PROTOTYPE INCIDENTS (PRESERVED FOR BACKWARD COMPATIBILITY)
// -------------------------------------------------------------
export const LEGACY_PROTOTYPE_INCIDENTS: MasterIncident[] = [
  {
    id: 'inc_extra_vein',
    canonicalId: 'IN00002',
    title: '[裂隙礦脈]',
    archetype: 'resource',
    description: '岩壁裂隙中探明裂隙礦脈。',
    applicableRegions: ['region_outskirts', 'region_sewers', 'TW01005'],
    applicableCommissionTypes: ['gathering', 'exploration'],
    weightBias: {
      marks: { labor: 1.5, foison: 2.0 }
    },
    choices: [
      {
        id: 'choice_vein_mine',
        title: '[開採]',
        description: '挖掘裂隙礦脈。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseType: 'mission',
            ticks: 2,
            tokens: {
              resources: [{ itemKey: 'MT11001', name: '鐵礦石', sellPrice: 20 }]
            }
          },
          {
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ],
        newPrimaryGoal: {
          description: '開採礦石',
          demandKey: 'MT11001',
          requiredCount: 2,
          rewardSilver: 200,
          rewardExp: 100
        }
      },
      {
        id: 'choice_vein_bypass',
        title: '[忽略]',
        description: '略過礦脈繼續按原路前進。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'inc_beast_pack',
    canonicalId: 'IN00005',
    title: '[魔物截道]',
    archetype: 'monster',
    description: '前方路口遭遇狂暴野獸群截斷通道。',
    applicableRegions: ['region_outskirts', 'region_desert', 'TW01003'],
    applicableCommissionTypes: ['subjugation', 'gathering', 'exploration'],
    weightBias: {
      marks: { endur: 1.8, might: 1.5 },
      attachments: { bleed: 1.5, poison: 1.5 }
    },
    choices: [
      {
        id: 'choice_beast_fight',
        title: '[迎擊]',
        description: '拔出武器擊退野獸。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseType: 'battle',
            ticks: 2,
            tokens: {
              monsters: [{ monsterId: 'boar', name: '狂暴野豬', currentHp: 60, isPreemptive: true }]
            }
          },
          {
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ],
        newPrimaryGoal: {
          description: '擊退截道野獸',
          demandKey: 'boar',
          requiredCount: 2,
          rewardSilver: 300,
          rewardExp: 150
        }
      },
      {
        id: 'choice_beast_bypass',
        title: '[避戰繞行]',
        description: '尋找小徑繞開野獸。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseType: 'move',
            ticks: 2,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'inc_wounded_scout',
    canonicalId: 'IN00010',
    title: '[負傷的斥候]',
    archetype: 'RESCUE',
    description: '灌木叢中發現一名重傷昏迷的斥候。',
    applicableRegions: ['region_outskirts', 'region_forest', 'TW01004'],
    applicableCommissionTypes: ['exploration', 'gathering'],
    weightBias: {
      marks: { mercy: 2.0, aware: 1.5 }
    },
    choices: [
      {
        id: 'choice_scout_heal',
        title: '[急救並護送]',
        description: '使用藥品進行急救並護送回營地。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseType: 'mission',
            ticks: 2,
            tokens: {}
          },
          {
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ],
        newPrimaryGoal: {
          description: '護送斥候生還',
          demandKey: 'npc_scout_rescued',
          requiredCount: 1,
          rewardSilver: 400,
          rewardExp: 200
        }
      },
      {
        id: 'choice_scout_leave',
        title: '[簡易包紮離去]',
        description: '留下少量繃帶後繼續執行委託。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseType: 'move',
            ticks: 1,
            tokens: {}
          }
        ]
      }
    ]
  },
  {
    id: 'inc_toxic_bog',
    canonicalId: 'IN00008',
    title: '[毒瘴泥沼]',
    archetype: 'environment',
    description: '前方必經之路化為毒瘴瀰漫的泥濘沼澤。',
    applicableRegions: ['region_sewers', 'region_forest', 'TW01005'],
    applicableCommissionTypes: ['exploration', 'subjugation'],
    weightBias: {
      marks: { endur: 1.5 },
      attachments: { poison: 2.0 }
    },
    choices: [
      {
        id: 'choice_bog_wade',
        title: '[涉水強渡]',
        description: '頂著毒瘴強行通過沼澤。',
        stance: 'AGGRESSIVE',
        replacementPhases: [
          {
            phaseType: 'move',
            ticks: 1,
            tokens: {
              environments: [
                {
                  id: 'env_toxic_bog',
                  name: '毒瘴泥沼',
                  effectType: 'attachment',
                  effectValue: 1,
                  injectedAttachments: ['poison']
                }
              ]
            }
          }
        ]
      },
      {
        id: 'choice_bog_detour',
        title: '[大範圍繞道]',
        description: '多耗費時間尋找高地乾燥路徑。',
        stance: 'CAUTIOUS',
        replacementPhases: [
          {
            phaseType: 'move',
            ticks: 3,
            tokens: {}
          }
        ]
      }
    ]
  }
];

// =============================================================
// 3. MASTER AGGREGATE SEED EXPORT
// =============================================================
export const SEEDED_INCIDENTS: MasterIncident[] = [
  ...LEGACY_PROTOTYPE_INCIDENTS,
  ...CANONICAL_INCIDENTS
];
