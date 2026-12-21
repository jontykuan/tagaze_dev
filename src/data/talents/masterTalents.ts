import type { RaceType } from '../../domain/character/types';
import type { MasterTalent } from '../../domain/talent/types';

/**
 * 單一總表天賦庫 (Unified Master Talent Database)
 * 1. 每個天賦僅定義一次，透過 raceConfigs 宣告哪些種族擁有此天賦、該種族的解鎖條件與專屬融合配方。
 * 2. 碎片化設計：基礎天賦拆分為 I / II (及 III) 多階段，單一節點僅提供單一微幅效果，透過一階中階合成與二階高階合成逐步累進。
 * 3. 嚴格遵循零標記直出、純配點轉化基數純淨性、四階仙子媒介、容量白字計算等鐵律。
 */
export const MASTER_TALENTS: readonly MasterTalent[] = [
  {
    "id": "TL01001",
    "canonicalId": "TL01001",
    "legacyId": "t_str_1",
    "name": "力量 I",
    "description": "STR +1",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 3000
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 3000
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "physical_armor_broken": 25
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 3000
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 2000
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02001",
    "canonicalId": "TL02001",
    "legacyId": "t_str_2",
    "name": "力量 II",
    "description": "STR +2",
    "unlock": {
      "counters": {
        "monsters_defeated_physical": 50
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 2
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 50
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "elite_monsters_slain_melee": 15
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 45
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL03001",
    "canonicalId": "TL03001",
    "legacyId": "t_str_3",
    "name": "力量 III",
    "description": "STR +3",
    "unlock": {
      "counters": {
        "high_load_commissions_completed": 20
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 3
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "high_load_commissions_completed": 20
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_weapon_commissions_completed": 30
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "elite_monsters_slain_melee": 20
          }
        }
      }
    },
    "tier": 3
  },
  {
    "id": "TL01002",
    "canonicalId": "TL01002",
    "legacyId": "t_agi_1",
    "name": "敏捷 I",
    "description": "AGI +1",
    "unlock": {
      "counters": {
        "attacks_evaded": 30
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "attacks_evaded": 30
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "rugged_terrain_traversed": 20
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "attacks_evaded": 25
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "attacks_evaded": 20
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "attacks_evaded": 20
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02002",
    "canonicalId": "TL02002",
    "legacyId": "t_agi_2",
    "name": "敏捷 II",
    "description": "AGI +2",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 40
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 2
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 40
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "cliff_attacks_evaded": 25
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 20
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 25
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "attacks_evaded": 40
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL03002",
    "canonicalId": "TL03002",
    "legacyId": "t_agi_3",
    "name": "敏捷 III",
    "description": "AGI +3",
    "unlock": {
      "counters": {
        "dual_skills_in_tick": 30
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 3
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "dual_skills_in_tick": 30
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "dual_skills_in_tick": 25
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "dual_skills_in_tick": 25
          }
        }
      }
    },
    "tier": 3
  },
  {
    "id": "TL01003",
    "canonicalId": "TL01003",
    "legacyId": "t_vit_1",
    "name": "體質 I",
    "description": "VIT +1",
    "unlock": {
      "counters": {
        "physical_damage_taken": 3000
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 4000
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 3000
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 3000
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 3000
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02003",
    "canonicalId": "TL02003",
    "legacyId": "t_vit_2",
    "name": "體質 II",
    "description": "VIT +2",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 30
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 2
      }
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 30
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 25
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 25
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL03003",
    "canonicalId": "TL03003",
    "legacyId": "t_vit_3",
    "name": "體質 III",
    "description": "VIT +3",
    "unlock": {
      "counters": {
        "lethal_damage_endured": 20
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 3
      }
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "lethal_damage_endured": 20
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "lethal_damage_endured": 20
          }
        }
      }
    },
    "tier": 3
  },
  {
    "id": "TL01004",
    "canonicalId": "TL01004",
    "legacyId": "t_int_1",
    "name": "智力 I",
    "description": "INT +1",
    "unlock": {
      "counters": {
        "mp_consumed": 300
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "mp_consumed": 300
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "mp_consumed": 250
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "mp_consumed": 250
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "mp_consumed": 250
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02004",
    "canonicalId": "TL02004",
    "legacyId": "t_int_2",
    "name": "智力 II",
    "description": "INT +2",
    "unlock": {
      "counters": {
        "weakness_hits_dealt": 30
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 2
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "weakness_hits_dealt": 30
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 4000
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "weakness_hits_dealt": 25
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 4000
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL03004",
    "canonicalId": "TL03004",
    "legacyId": "t_int_3",
    "name": "智力 III",
    "description": "INT +3",
    "unlock": {
      "counters": {
        "lore_texts_read": 10
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 3
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "lore_texts_read": 10
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 35
          }
        }
      }
    },
    "tier": 3
  },
  {
    "id": "TL01005",
    "canonicalId": "TL01005",
    "legacyId": "t_dex_1",
    "name": "靈巧 I",
    "description": "DEX +1",
    "unlock": {
      "counters": {
        "ranged_weakpoint_hits": 30
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 1
      }
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "ranged_weakpoint_hits": 30
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "resource_tokens_harvested": 20
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "ranged_weakpoint_hits": 20
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02005",
    "canonicalId": "TL02005",
    "legacyId": "t_dex_2",
    "name": "靈巧 II",
    "description": "DEX +2",
    "unlock": {
      "counters": {
        "gale_ranged_strikes": 25
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 2
      }
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "gale_ranged_strikes": 25
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "ranged_weakpoint_hits": 25
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "repairs_completed": 15
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL03005",
    "canonicalId": "TL03005",
    "legacyId": "t_dex_3",
    "name": "靈巧 III",
    "description": "DEX +3",
    "unlock": {
      "counters": {
        "corpse_remnants_harvested": 40
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 3
      }
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 40
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "work_under_interference_count": 30
          }
        }
      }
    },
    "tier": 3
  },
  {
    "id": "TL01006",
    "canonicalId": "TL01006",
    "legacyId": "t_luk_1",
    "name": "幸運 I",
    "description": "LUK +1",
    "unlock": {
      "counters": {
        "resource_tokens_harvested": 20
      }
    },
    "modifiers": {
      "attributes": {
        "LUK": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "resource_tokens_harvested": 25
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "resource_tokens_harvested": 15
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "resource_tokens_harvested": 20
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02006",
    "canonicalId": "TL02006",
    "legacyId": "t_luk_2",
    "name": "幸運 II",
    "description": "LUK +2",
    "unlock": {
      "counters": {
        "attacks_evaded": 40
      }
    },
    "modifiers": {
      "attributes": {
        "LUK": 2
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "attacks_evaded": 50
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "attacks_evaded": 35
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "attacks_evaded": 40
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL43001",
    "canonicalId": "TL43001",
    "legacyId": "t_luk_3",
    "name": "幸運 III",
    "description": "LUK +3",
    "unlock": {
      "counters": {
        "lethal_damage_endured": 10
      }
    },
    "modifiers": {
      "attributes": {
        "LUK": 3
      }
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "lethal_damage_endured": 10
          }
        }
      }
    },
    "tier": 3
  },
  {
    "id": "TL01007",
    "canonicalId": "TL01007",
    "legacyId": "t_spr_1",
    "name": "精神 I",
    "description": "SPR +1",
    "unlock": {
      "counters": {
        "mental_debuffs_resisted": 15
      }
    },
    "modifiers": {
      "attributes": {
        "SPR": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "mental_debuffs_resisted": 20
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "mental_debuffs_resisted": 15
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "support_actions_executed": 20
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "mental_debuffs_resisted": 10
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "support_actions_executed": 20
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02007",
    "canonicalId": "TL02007",
    "legacyId": "t_spr_2",
    "name": "精神 II",
    "description": "SPR +2",
    "unlock": {
      "counters": {
        "low_hp_turns_battled": 20
      }
    },
    "modifiers": {
      "attributes": {
        "SPR": 2
      }
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "low_hp_turns_battled": 20
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "mercy_tokens_earned": 30
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "low_hp_turns_battled": 15
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "mercy_tokens_earned": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL03006",
    "canonicalId": "TL03006",
    "legacyId": "t_spr_3",
    "name": "精神 III",
    "description": "SPR +3",
    "unlock": {
      "counters": {
        "harsh_environment_work_completed": 25
      }
    },
    "modifiers": {
      "attributes": {
        "SPR": 3
      }
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "harsh_environment_work_completed": 25
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "harsh_environment_work_completed": 20
          }
        }
      }
    },
    "tier": 3
  },
  {
    "id": "TL01008",
    "canonicalId": "TL01008",
    "legacyId": "t_bargain_1",
    "name": "還價 I",
    "description": "向 NPC 商店買入價格 -1.5%",
    "unlock": {
      "counters": {
        "store_spending_silver": 3000
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.015
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "store_spending_silver": 3000
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "store_spending_silver": 4000
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "store_spending_silver": 2500
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "store_spending_silver": 2500
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02008",
    "canonicalId": "TL02008",
    "legacyId": "t_bargain_2",
    "name": "還價 II",
    "description": "向 NPC 商店買入價格 -3%",
    "unlock": {
      "counters": {
        "store_spending_silver": 15000
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.03
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "store_spending_silver": 15000
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "store_spending_silver": 12000
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01009",
    "canonicalId": "TL01009",
    "legacyId": "t_haggle_1",
    "name": "討價 I",
    "description": "向 NPC 商店賣出價格 +1.5%",
    "unlock": {
      "counters": {
        "items_sold_to_store": 50
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.015
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "items_sold_to_store": 50
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "items_sold_to_store": 40
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "items_sold_to_store": 40
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02009",
    "canonicalId": "TL02009",
    "legacyId": "t_haggle_2",
    "name": "討價 II",
    "description": "向 NPC 商店賣出價格 +3%",
    "unlock": {
      "counters": {
        "items_sold_to_store": 200
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.03
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "items_sold_to_store": 200
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "items_sold_to_store": 160
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01010",
    "canonicalId": "TL01010",
    "legacyId": "t_calculate_1",
    "name": "精算 I",
    "description": "拍賣行交易手續費 -1%",
    "unlock": {
      "counters": {
        "auction_successful_sales": 5
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.01
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "auction_successful_sales": 5
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "auction_successful_sales": 5
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02010",
    "canonicalId": "TL02010",
    "legacyId": "t_calculate_2",
    "name": "精算 II",
    "description": "拍賣行交易手續費 -2%",
    "unlock": {
      "counters": {
        "auction_successful_sales": 20
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.02
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "auction_successful_sales": 20
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "auction_successful_sales": 18
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01011",
    "canonicalId": "TL01011",
    "legacyId": "t_profit_smell",
    "name": "點金手",
    "description": "委託結算銀幣 +2%",
    "unlock": {
      "counters": {
        "max_silver_held": 10000
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.02
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "max_silver_held": 10000
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "max_silver_held": 8000
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "max_silver_held": 8000
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02011",
    "canonicalId": "TL02011",
    "legacyId": "t_profit_smell_2",
    "name": "點金手 II",
    "description": "委託結算銀幣 +3.5%",
    "unlock": {
      "counters": {
        "max_silver_held": 30000
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.035
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "max_silver_held": 30000
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "max_silver_held": 25000
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01012",
    "canonicalId": "TL01012",
    "legacyId": "t_friend_1",
    "name": "結緣 I",
    "description": "向 NPC 購買消耗品額外折讓 1%",
    "unlock": {
      "counters": {
        "accepted_friends_count": 5
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.01
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "accepted_friends_count": 5
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "accepted_friends_count": 5
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "accepted_friends_count": 5
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "accepted_friends_count": 5
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "accepted_friends_count": 4
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02012",
    "canonicalId": "TL02012",
    "legacyId": "t_friend_2",
    "name": "結緣 II",
    "description": "組隊委託時隊伍經驗值獲得 +2%",
    "unlock": {
      "counters": {
        "accepted_friends_count": 15
      }
    },
    "modifiers": {
      "tradeDiscountRate": 0.02
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "accepted_friends_count": 15
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "accepted_friends_count": 12
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01013",
    "canonicalId": "TL01013",
    "legacyId": "t_mail_1",
    "name": "封蠟 I",
    "description": "單日寄送銀幣上限提高 5%",
    "unlock": {
      "counters": {
        "sent_mails_count": 10
      }
    },
    "modifiers": {
      "dailyMailSilverLimitBonusRate": 0.05
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "sent_mails_count": 10
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "rally_letters_sent": 15
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "sent_mails_count": 10
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02013",
    "canonicalId": "TL02013",
    "legacyId": "t_mail_2",
    "name": "封蠟 II",
    "description": "單日寄送銀幣上限提高 10%",
    "unlock": {
      "counters": {
        "sent_mails_count": 30
      }
    },
    "modifiers": {
      "dailyMailSilverLimitBonusRate": 0.1
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "sent_mails_count": 30
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "sent_mails_count": 25
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01014",
    "canonicalId": "TL01014",
    "legacyId": "t_tavern_1",
    "name": "長談 I",
    "description": "大廳招募隊員提示更醒目",
    "unlock": {
      "counters": {
        "chat_messages_sent": 50
      }
    },
    "modifiers": {
      "cosmeticBadge": "[健談客]"
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "chat_messages_sent": 50
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "chat_messages_sent": 60
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "chat_messages_sent": 40
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "chat_messages_sent": 45
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL11001",
    "canonicalId": "TL11001",
    "legacyId": "t_cos_market_face",
    "name": "熟客",
    "description": "狀態卡獲得 [平民熟客] 前綴標籤",
    "unlock": {
      "counters": {
        "npc_dialogues_count": 100
      }
    },
    "modifiers": {
      "cosmeticBadge": "[平民熟客]"
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "npc_dialogues_count": 100
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL11002",
    "canonicalId": "TL11002",
    "legacyId": "t_cos_gold_smell",
    "name": "金犢",
    "description": "聊天發言時名稱前帶有 [金幣徽標]",
    "unlock": {
      "counters": {
        "auction_cashflow_silver": 50000
      }
    },
    "modifiers": {
      "cosmeticBadge": "[金幣徽標]"
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "auction_cashflow_silver": 50000
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL31001",
    "canonicalId": "TL31001",
    "legacyId": "t_floriography",
    "name": "花語",
    "description": "聊天發言或寄信時可配戴 [銀葉] 標籤",
    "unlock": {
      "counters": {
        "friend_mails_sent": 15
      }
    },
    "modifiers": {
      "cosmeticBadge": "[銀葉]"
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "friend_mails_sent": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL41001",
    "canonicalId": "TL41001",
    "legacyId": "t_four_leaf",
    "name": "四葉草",
    "description": "聊天發言或狀態卡可配戴 [四葉草] 標籤",
    "unlock": {
      "counters": {
        "resource_tokens_harvested": 40
      }
    },
    "modifiers": {
      "cosmeticBadge": "[四葉草]"
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "resource_tokens_harvested": 40
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL51001",
    "canonicalId": "TL51001",
    "legacyId": "t_slit_pupil",
    "name": "豎瞳",
    "description": "聊天發言或狀態卡可配戴 [豎瞳] 標籤",
    "unlock": {
      "counters": {
        "mental_debuffs_resisted": 30
      }
    },
    "modifiers": {
      "cosmeticBadge": "[豎瞳]"
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "mental_debuffs_resisted": 30
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL61001",
    "canonicalId": "TL61001",
    "legacyId": "t_fluffy_tail",
    "name": "絨尾",
    "description": "聊天發言或狀態卡可配戴 [絨尾] 標籤",
    "unlock": {
      "counters": {
        "party_commissions_completed": 15
      }
    },
    "modifiers": {
      "cosmeticBadge": "[絨尾]"
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "party_commissions_completed": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL11003",
    "canonicalId": "TL11003",
    "legacyId": "t_swarm_1",
    "name": "群聚 I",
    "description": "委託隊伍中每有 1 名隊友，自身 STR +1 (上限 +2)",
    "unlock": {
      "counters": {
        "party_commissions_completed": 10
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "party_commissions_completed": 10
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL12001",
    "canonicalId": "TL12001",
    "legacyId": "t_swarm_2",
    "name": "群聚 II",
    "description": "委託隊伍中每有 1 名隊友，自身 VIT +1 (上限 +2)",
    "unlock": {
      "counters": {
        "party_commissions_completed": 25
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "party_commissions_completed": 25
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01015",
    "canonicalId": "TL01015",
    "legacyId": "t_resonate_1",
    "name": "呼應 I",
    "description": "委託隊伍中每有 1 名隊友，自身 INT +1 (上限 +2)",
    "unlock": {
      "counters": {
        "party_support_actions": 20
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "party_support_actions": 20
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "party_support_actions": 18
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02014",
    "canonicalId": "TL02014",
    "legacyId": "t_resonate_2",
    "name": "呼應 II",
    "description": "委託隊伍中每有 1 名隊友，自身 SPR +1 (上限 +2)",
    "unlock": {
      "counters": {
        "party_support_actions": 45
      }
    },
    "modifiers": {
      "attributes": {
        "SPR": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "party_support_actions": 45
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "party_support_actions": 40
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01016",
    "canonicalId": "TL01016",
    "legacyId": "t_self_pres_1",
    "name": "替罪羊",
    "description": "隊伍中每有 1 名體力耗盡的隊友，自身 AG 占用值降低 2%",
    "unlock": {
      "counters": {
        "ally_defeated_witnessed": 3
      }
    },
    "modifiers": {
      "downedAllyAgReductionRate": 0.02
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "ally_defeated_witnessed": 3
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "ally_defeated_witnessed": 2
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "ally_defeated_witnessed": 3
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "ally_defeated_witnessed": 3
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02015",
    "canonicalId": "TL02015",
    "legacyId": "t_self_pres_2",
    "name": "替罪羊 II",
    "description": "隊伍中每有 1 名體力耗盡的隊友，自身 AG 占用值降低 3%",
    "unlock": {
      "counters": {
        "ally_defeated_witnessed": 8
      }
    },
    "modifiers": {
      "downedAllyAgReductionRate": 0.03
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "ally_defeated_witnessed": 8
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "ally_defeated_witnessed": 6
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "ally_defeated_witnessed": 8
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01017",
    "canonicalId": "TL01017",
    "legacyId": "t_retreat_1",
    "name": "審慎",
    "description": "作業時免除 1 個敵人造成的干擾",
    "unlock": {
      "counters": {
        "work_under_interference_count": 15
      }
    },
    "modifiers": {
      "workInterferenceImmunityCount": 1
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "work_under_interference_count": 15
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "work_under_interference_count": 12
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "work_under_interference_count": 10
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "work_under_interference_count": 12
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "work_under_interference_count": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL11004",
    "canonicalId": "TL11004",
    "legacyId": "t_regular_customer_1",
    "name": "熟客 I",
    "description": "旅店與酒館消費費用降低 8%",
    "unlock": {
      "counters": {
        "party_commissions_completed": 12
      }
    },
    "modifiers": {
      "innDiscountRate": 0.08,
      "tavernDiscountRate": 0.08
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "party_commissions_completed": 12
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL12002",
    "canonicalId": "TL12002",
    "legacyId": "t_regular_customer_2",
    "name": "熟客 II",
    "description": "旅店與酒館消費降低 12%，委託仲介手續費降低 6%",
    "unlock": {
      "counters": {
        "party_commissions_completed": 30
      }
    },
    "modifiers": {
      "innDiscountRate": 0.12,
      "tavernDiscountRate": 0.12,
      "brokerDiscountRate": 0.06
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "party_commissions_completed": 30
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01018",
    "canonicalId": "TL01018",
    "legacyId": "t_versatile_1",
    "name": "涉獵 I",
    "description": "手持任何武器時傷害成效 +1%",
    "unlock": {
      "counters": {
        "different_weapons_used": 3
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "different_weapons_used": 3
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "different_weapons_used": 3
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "different_weapons_used": 3
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "different_weapons_used": 3
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02016",
    "canonicalId": "TL02016",
    "legacyId": "t_versatile_2",
    "name": "涉獵 II",
    "description": "手持任何武器傷害成效 +2%，但暴擊率 -1%",
    "unlock": {
      "counters": {
        "different_weapons_used": 5
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 1
      },
      "penalty": "暴擊率 -1%"
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "different_weapons_used": 5
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "different_weapons_used": 5
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01019",
    "canonicalId": "TL01019",
    "legacyId": "t_wear_1",
    "name": "披戴 I",
    "description": "穿戴任何防具時防禦成效 +1%",
    "unlock": {
      "counters": {
        "full_armor_sets_worn": 5
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 1
      }
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "full_armor_sets_worn": 5
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "full_armor_sets_worn": 5
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02017",
    "canonicalId": "TL02017",
    "legacyId": "t_wear_2",
    "name": "披戴 II",
    "description": "穿戴任何防具時物理防禦成效 +2%",
    "unlock": {
      "counters": {
        "full_armor_sets_worn": 12
      }
    },
    "modifiers": {
      "physDamageReductionRate": 0.02
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "full_armor_sets_worn": 12
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "full_armor_sets_worn": 10
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01020",
    "canonicalId": "TL01020",
    "legacyId": "t_spare_parts_1",
    "name": "猴手",
    "description": "執行作業步工項時 AG 消耗 -5%",
    "unlock": {
      "counters": {
        "repairs_completed": 10
      }
    },
    "modifiers": {
      "agCostReduction": 0.05
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "repairs_completed": 10
          }
        }
      },
      "highlander": {
        "unlock": {
          "counters": {
            "repairs_completed": 15
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "repairs_completed": 8
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02018",
    "canonicalId": "TL02018",
    "legacyId": "t_spare_parts_2",
    "name": "猴手 II",
    "description": "執行作業步工項時 AG 消耗 -8%",
    "unlock": {
      "counters": {
        "repairs_completed": 25
      }
    },
    "modifiers": {
      "agCostReduction": 0.08
    },
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "repairs_completed": 25
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "repairs_completed": 20
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL21001",
    "canonicalId": "TL21001",
    "legacyId": "t_pack_load",
    "name": "行腳",
    "description": "角色負重上限固定 +30",
    "unlock": {
      "counters": {
        "heavy_pack_commissions_completed": 10
      }
    },
    "modifiers": {
      "carryWeightBonus": 30
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_pack_commissions_completed": 10
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL22001",
    "canonicalId": "TL22001",
    "legacyId": "t_pack_load_2",
    "name": "行腳 II",
    "description": "角色負重上限固定 +40，且負重處於 70%~100% 時不受 AG +3% 懲罰",
    "unlock": {
      "counters": {
        "heavy_pack_commissions_completed": 25
      }
    },
    "modifiers": {
      "carryWeightBonus": 40,
      "carryAgPenaltyImmunity": true
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_pack_commissions_completed": 25
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL21002",
    "canonicalId": "TL21002",
    "legacyId": "t_highland_hammer",
    "name": "高原之錘",
    "description": "鐵匠鋪的相關費用降低 3%",
    "unlock": {
      "counters": {
        "blacksmith_services_used": 12
      }
    },
    "modifiers": {
      "blacksmithDiscountRate": 0.03
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "blacksmith_services_used": 12
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL22002",
    "canonicalId": "TL22002",
    "legacyId": "t_highland_hammer_2",
    "name": "高原之錘 II",
    "description": "鐵匠鋪的相關費用降低 5%",
    "unlock": {
      "counters": {
        "blacksmith_services_used": 30
      }
    },
    "modifiers": {
      "blacksmithDiscountRate": 0.05
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "blacksmith_services_used": 30
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL21003",
    "canonicalId": "TL21003",
    "legacyId": "t_mountain_oath",
    "name": "山盟之誓",
    "description": "身為前鋒時，身後的隊友每有 1 人生命值低於 50%，自身物理防禦成效 +1%",
    "unlock": {
      "counters": {
        "vanguard_low_hp_ally_hits_taken": 15
      }
    },
    "modifiers": {
      "vanguardLowHpAllyPhysDefBonus": 0.01
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "vanguard_low_hp_ally_hits_taken": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL22003",
    "canonicalId": "TL22003",
    "legacyId": "t_mountain_oath_2",
    "name": "山盟之誓 II",
    "description": "身為前鋒時，身後的隊友每有 1 人生命值低於 50%，自身物理防禦成效 +2%",
    "unlock": {
      "counters": {
        "vanguard_low_hp_ally_hits_taken": 35
      }
    },
    "modifiers": {
      "vanguardLowHpAllyPhysDefBonus": 0.02
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "vanguard_low_hp_ally_hits_taken": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL21004",
    "canonicalId": "TL21004",
    "legacyId": "t_vit_to_spr",
    "name": "體技心",
    "description": "SPR 額外獲得等同於純配點 VIT（不含裝備與其他效果）的 5%",
    "unlock": {
      "counters": {
        "total_damage_taken_milestone": 8000
      }
    },
    "modifiers": {
      "sprFromVitRatio": 0.05
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "total_damage_taken_milestone": 8000
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL22004",
    "canonicalId": "TL22004",
    "legacyId": "t_vit_to_spr_2",
    "name": "體技心 II",
    "description": "SPR 額外獲得等同於純配點 VIT（不含裝備與其他效果）的 8%",
    "unlock": {
      "counters": {
        "total_damage_taken_milestone": 20000
      }
    },
    "modifiers": {
      "sprFromVitRatio": 0.08
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "total_damage_taken_milestone": 20000
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01021",
    "canonicalId": "TL01021",
    "legacyId": "t_melee_ag_save",
    "name": "發力",
    "description": "近戰技能 AG 消耗固定 -2",
    "unlock": {
      "counters": {
        "heavy_melee_skills_used": 50
      }
    },
    "modifiers": {
      "agCostReduction": 2
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_melee_skills_used": 50
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "heavy_melee_skills_used": 50
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02019",
    "canonicalId": "TL02019",
    "legacyId": "t_melee_ag_save_2",
    "name": "發力 II",
    "description": "近戰技能 AG 消耗固定 -4",
    "unlock": {
      "counters": {
        "heavy_melee_skills_used": 120
      }
    },
    "modifiers": {
      "agCostReduction": 4
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_melee_skills_used": 120
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "heavy_melee_skills_used": 110
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL21005",
    "canonicalId": "TL21005",
    "legacyId": "t_cold_resist",
    "name": "冬裔",
    "description": "處置暴風雪環境標記時技能 AG 消耗降低 8%",
    "unlock": {
      "counters": {
        "blizzard_commissions_cleared": 8
      }
    },
    "modifiers": {
      "environmentActionAgReductionRate": 0.08,
      "favoredEnvironmentKeys": [
        "env_blizzard"
      ]
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "blizzard_commissions_cleared": 8
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL22005",
    "canonicalId": "TL22005",
    "legacyId": "t_cold_resist_2",
    "name": "冬裔 II",
    "description": "免受極寒與暴風雪環境標記的凍傷與減速狀態",
    "unlock": {
      "counters": {
        "blizzard_commissions_cleared": 20
      }
    },
    "modifiers": {
      "coldImmunity": true,
      "favoredEnvironmentKeys": [
        "env_blizzard"
      ]
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "blizzard_commissions_cleared": 20
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL21006",
    "canonicalId": "TL21006",
    "legacyId": "t_env_phys_resist",
    "name": "披荊",
    "description": "落石與碎石險道等物理環境標記傷害固定減免 12 點",
    "unlock": {
      "counters": {
        "rockfall_damage_endured": 12
      }
    },
    "modifiers": {
      "environmentalPhysDamageReduction": 12,
      "favoredEnvironmentKeys": [
        "env_rockfall",
        "env_sharp_gravel"
      ]
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "rockfall_damage_endured": 12
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL22006",
    "canonicalId": "TL22006",
    "legacyId": "t_env_phys_resist_2",
    "name": "披荊 II",
    "description": "落石與碎石險道等物理環境標記傷害固定減免 20 點",
    "unlock": {
      "counters": {
        "rockfall_damage_endured": 28
      }
    },
    "modifiers": {
      "environmentalPhysDamageReduction": 20,
      "favoredEnvironmentKeys": [
        "env_rockfall",
        "env_sharp_gravel"
      ]
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "rockfall_damage_endured": 28
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL21007",
    "canonicalId": "TL21007",
    "legacyId": "t_solo_combat",
    "name": "精銳",
    "description": "物理防禦成效增加 (8 - 隊伍人數) * 2%",
    "unlock": {
      "counters": {
        "solo_commissions_cleared": 10
      }
    },
    "modifiers": {
      "soloScalingPhysDefPerMissingAlly": 0.02
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "solo_commissions_cleared": 10
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL01022",
    "canonicalId": "TL01022",
    "legacyId": "t_simple_meal",
    "name": "黑麵包",
    "description": "隨身消耗品觸發所需的 AG 降低 5%",
    "unlock": {
      "counters": {
        "auto_consumables_triggered": 12
      }
    },
    "modifiers": {
      "autoConsumableAgReductionRate": 0.05
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 12
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 10
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 12
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02020",
    "canonicalId": "TL02020",
    "legacyId": "t_simple_meal_2",
    "name": "黑麵包 II",
    "description": "隨身消耗品觸發所需的 AG 降低 10%",
    "unlock": {
      "counters": {
        "auto_consumables_triggered": 30
      }
    },
    "modifiers": {
      "autoConsumableAgReductionRate": 0.1
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 30
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 25
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01023",
    "canonicalId": "TL01023",
    "legacyId": "t_runic_lore",
    "name": "祕聞",
    "description": "處置未探知標記時，偵查步 AG 消耗 -2",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 18
      }
    },
    "modifiers": {
      "agCostReduction": 2
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 18
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 15
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 15
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02021",
    "canonicalId": "TL02021",
    "legacyId": "t_runic_lore_2",
    "name": "祕聞 II",
    "description": "處置未探知標記時，偵查步 AG 消耗 -3，命中率 +4%",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 40
      }
    },
    "modifiers": {
      "agCostReduction": 3,
      "hitRateBonusRate": 0.04
    },
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 40
          }
        }
      },
      "half_elf": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 35
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 30
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01024",
    "canonicalId": "TL01024",
    "legacyId": "t_herbalism",
    "name": "草本學",
    "description": "隨身消耗品觸發時，HP 恢復量 +6%",
    "unlock": {
      "counters": {
        "auto_consumables_triggered": 15
      }
    },
    "modifiers": {
      "autoConsumablePotencyBonusRate": 0.06
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 15
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02022",
    "canonicalId": "TL02022",
    "legacyId": "t_herbalism_2",
    "name": "草本學 II",
    "description": "隨身消耗品觸發時，HP 與 MP 恢復量 +10%",
    "unlock": {
      "counters": {
        "auto_consumables_triggered": 35
      }
    },
    "modifiers": {
      "autoConsumablePotencyBonusRate": 0.1
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 35
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "auto_consumables_triggered": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01025",
    "canonicalId": "TL01025",
    "legacyId": "t_taxidermy",
    "name": "標本師",
    "description": "作業步處理殘骸時，素材額外掉落率 +6%",
    "unlock": {
      "counters": {
        "corpse_remnants_harvested": 15
      }
    },
    "modifiers": {
      "workLastActionDropBonusRate": 0.06
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 15
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 15
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02023",
    "canonicalId": "TL02023",
    "legacyId": "t_taxidermy_2",
    "name": "標本師 II",
    "description": "作業步處理殘骸時，素材額外掉落率 +10%，作業 AG 消耗 -4%",
    "unlock": {
      "counters": {
        "corpse_remnants_harvested": 35
      }
    },
    "modifiers": {
      "agCostReduction": 0.04,
      "workLastActionDropBonusRate": 0.1
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 35
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL31002",
    "canonicalId": "TL31002",
    "legacyId": "t_woodcraft",
    "name": "林間步",
    "description": "處置濃霧、荊棘路障等自然環境標記時，技能 AG 消耗降低 6%",
    "unlock": {
      "counters": {
        "environment_tokens_resolved": 15
      }
    },
    "modifiers": {
      "environmentActionAgReductionRate": 0.06,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_bramble_barrier",
        "env_breeze"
      ]
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL32001",
    "canonicalId": "TL32001",
    "legacyId": "t_woodcraft_2",
    "name": "林間步 II",
    "description": "處置濃霧、荊棘路障時技能 AG 消耗降低 10%",
    "unlock": {
      "counters": {
        "environment_tokens_resolved": 35
      }
    },
    "modifiers": {
      "environmentActionAgReductionRate": 0.1,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_bramble_barrier",
        "env_breeze"
      ]
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL01026",
    "canonicalId": "TL01026",
    "legacyId": "t_bloodletting",
    "name": "放血術",
    "description": "造成斬擊傷害時，傷害成效 +2%",
    "unlock": {
      "counters": {
        "weakness_hits_dealt": 20
      }
    },
    "modifiers": {
      "slashDamageBonusRate": 0.02
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "weakness_hits_dealt": 20
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "weakness_hits_dealt": 18
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "weakness_hits_dealt": 20
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL02024",
    "canonicalId": "TL02024",
    "legacyId": "t_bloodletting_2",
    "name": "放血術 II",
    "description": "造成斬擊與貫穿傷害時，傷害成效 +3%",
    "unlock": {
      "counters": {
        "weakness_hits_dealt": 45
      }
    },
    "modifiers": {
      "slashDamageBonusRate": 0.03,
      "pierceDamageBonusRate": 0.03
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "weakness_hits_dealt": 45
          }
        }
      },
      "halfling": {
        "unlock": {
          "counters": {
            "weakness_hits_dealt": 40
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "weakness_hits_dealt": 40
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL31003",
    "canonicalId": "TL31003",
    "legacyId": "t_hedgerow",
    "name": "綠籬",
    "description": "執行支援步時，技能 MP 消耗降低 4%",
    "unlock": {
      "counters": {
        "support_actions_executed": 25
      }
    },
    "modifiers": {
      "supportMpReductionRate": 0.04
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "support_actions_executed": 25
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL32002",
    "canonicalId": "TL32002",
    "legacyId": "t_hedgerow_2",
    "name": "綠籬 II",
    "description": "執行支援步時，支援成效 +6%，技能 MP 消耗降低 6%",
    "unlock": {
      "counters": {
        "support_actions_executed": 50
      }
    },
    "modifiers": {
      "supportMpReductionRate": 0.06,
      "supportPotencyBonusRate": 0.06
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "support_actions_executed": 50
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL31004",
    "canonicalId": "TL31004",
    "legacyId": "t_spiritual_sense_1",
    "name": "靈覺 I",
    "description": "SPR +1，支援步恢復成效 +3%",
    "unlock": {
      "counters": {
        "support_actions_executed": 15
      }
    },
    "modifiers": {
      "attributes": {
        "SPR": 1
      },
      "supportPotencyBonusRate": 0.03
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "support_actions_executed": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL32003",
    "canonicalId": "TL32003",
    "legacyId": "t_spiritual_sense_2",
    "name": "靈覺 II",
    "description": "SPR +2，支援步恢復成效 +8%",
    "unlock": {
      "counters": {
        "support_actions_executed": 35
      }
    },
    "modifiers": {
      "attributes": {
        "SPR": 2
      },
      "supportPotencyBonusRate": 0.08
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "support_actions_executed": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL31005",
    "canonicalId": "TL31005",
    "legacyId": "t_telekinesis_1",
    "name": "念動 I",
    "description": "DEX +1，遠程技能 AG 消耗固定 -2",
    "unlock": {
      "counters": {
        "mp_consumed": 150
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 1
      },
      "agCostReduction": 2
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "mp_consumed": 150
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL32004",
    "canonicalId": "TL32004",
    "legacyId": "t_telekinesis_2",
    "name": "念動 II",
    "description": "DEX +2，遠程技能 AG 消耗固定 -3，命中率 +4%",
    "unlock": {
      "counters": {
        "mp_consumed": 350
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 2
      },
      "agCostReduction": 3,
      "hitRateBonusRate": 0.04
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "mp_consumed": 350
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL31006",
    "canonicalId": "TL31006",
    "legacyId": "t_farsight_1",
    "name": "遠矚 I",
    "description": "DEX +1，遠程命中率 +2%",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 15
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 1
      },
      "hitRateBonusRate": 0.02
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL32005",
    "canonicalId": "TL32005",
    "legacyId": "t_farsight_2",
    "name": "遠矚 II",
    "description": "DEX +2，遠程命中率 +4%，暴擊率 +3%",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 35
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 2
      },
      "hitRateBonusRate": 0.04,
      "critRateBonusRate": 0.03
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL31007",
    "canonicalId": "TL31007",
    "legacyId": "t_woodland_stride_1",
    "name": "幽林步 I",
    "description": "AGI +1，閃避率 +1.5%",
    "unlock": {
      "counters": {
        "attacks_evaded": 20
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 1
      },
      "evasionBonusRate": 0.015
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "attacks_evaded": 20
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL32006",
    "canonicalId": "TL32006",
    "legacyId": "t_woodland_stride_2",
    "name": "幽林步 II",
    "description": "AGI +2，閃避率 +3%，處置自然環境標記 AG 消耗 -4%",
    "unlock": {
      "counters": {
        "attacks_evaded": 40
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 2
      },
      "evasionBonusRate": 0.03,
      "environmentActionAgReductionRate": 0.04,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_bramble_barrier",
        "env_breeze"
      ]
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "attacks_evaded": 40
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL31008",
    "canonicalId": "TL31008",
    "legacyId": "t_focus_mind_1",
    "name": "凝神 I",
    "description": "INT +1，魔法命中率 +2%",
    "unlock": {
      "counters": {
        "mp_consumed": 180
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 1
      },
      "hitRateBonusRate": 0.02
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "mp_consumed": 180
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL32007",
    "canonicalId": "TL32007",
    "legacyId": "t_focus_mind_2",
    "name": "凝神 II",
    "description": "INT +2，魔法命中率 +4%，魔法暴擊率 +2%",
    "unlock": {
      "counters": {
        "mp_consumed": 400
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 2
      },
      "hitRateBonusRate": 0.04,
      "critRateBonusRate": 0.02
    },
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "mp_consumed": 400
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL41002",
    "canonicalId": "TL41002",
    "legacyId": "t_sleight",
    "name": "巧手",
    "description": "雙持武器時，副手傷害衰減額外減免 3%",
    "unlock": {
      "counters": {
        "dual_skills_in_tick": 15
      }
    },
    "modifiers": {
      "dualWieldDecayReductionRate": 0.03
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "dual_skills_in_tick": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL42001",
    "canonicalId": "TL42001",
    "legacyId": "t_sleight_2",
    "name": "巧手 II",
    "description": "雙持武器時，副手傷害衰減額外減免 5%",
    "unlock": {
      "counters": {
        "dual_skills_in_tick": 35
      }
    },
    "modifiers": {
      "dualWieldDecayReductionRate": 0.05
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "dual_skills_in_tick": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL41003",
    "canonicalId": "TL41003",
    "legacyId": "t_tripwire",
    "name": "絆索",
    "description": "執行偵查步時技能 AG 消耗 -4%",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 15
      }
    },
    "modifiers": {
      "agCostReduction": 0.04
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL42002",
    "canonicalId": "TL42002",
    "legacyId": "t_tripwire_2",
    "name": "絆索 II",
    "description": "執行偵查步時技能 AG 消耗 -6%，命中率 +4%",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 35
      }
    },
    "modifiers": {
      "agCostReduction": 0.06,
      "hitRateBonusRate": 0.04
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL41004",
    "canonicalId": "TL41004",
    "legacyId": "t_prestidigitation",
    "name": "戲法",
    "description": "INT 額外獲得等同於純配點 DEX（不含裝備與其他效果）的 5%",
    "unlock": {
      "counters": {
        "mp_consumed": 150
      }
    },
    "modifiers": {
      "intFromDexRatio": 0.05
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "mp_consumed": 150
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL42003",
    "canonicalId": "TL42003",
    "legacyId": "t_prestidigitation_2",
    "name": "戲法 II",
    "description": "INT 額外獲得等同於純配點 DEX（不含裝備與其他效果）的 8%",
    "unlock": {
      "counters": {
        "mp_consumed": 350
      }
    },
    "modifiers": {
      "intFromDexRatio": 0.08
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "mp_consumed": 350
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL41005",
    "canonicalId": "TL41005",
    "legacyId": "t_courier",
    "name": "傳令",
    "description": "擔任輔助或後衛時，支援步技能 AG 消耗固定 -2",
    "unlock": {
      "counters": {
        "support_actions_executed": 18
      }
    },
    "modifiers": {
      "agCostReduction": 2
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "support_actions_executed": 18
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL42004",
    "canonicalId": "TL42004",
    "legacyId": "t_courier_2",
    "name": "傳令 II",
    "description": "擔任輔助或後衛時，支援步與作業步技能 AG 消耗固定 -3",
    "unlock": {
      "counters": {
        "support_actions_executed": 40
      }
    },
    "modifiers": {
      "agCostReduction": 3
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "support_actions_executed": 40
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL41006",
    "canonicalId": "TL41006",
    "legacyId": "t_windfall_1",
    "name": "偏財 I",
    "description": "LUK +1，暴擊率 +1.5%",
    "unlock": {
      "counters": {
        "attacks_evaded": 15
      }
    },
    "modifiers": {
      "attributes": {
        "LUK": 1
      },
      "critRateBonusRate": 0.015
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "attacks_evaded": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL42005",
    "canonicalId": "TL42005",
    "legacyId": "t_windfall_2",
    "name": "偏財 II",
    "description": "LUK +2，暴擊率 +3%，閃避率 +1%",
    "unlock": {
      "counters": {
        "attacks_evaded": 35
      }
    },
    "modifiers": {
      "attributes": {
        "LUK": 2
      },
      "critRateBonusRate": 0.03,
      "evasionBonusRate": 0.01
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "attacks_evaded": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL41007",
    "canonicalId": "TL41007",
    "legacyId": "t_lucky_strike",
    "name": "走運",
    "description": "自身判定暴擊或閃避後，下一次技能 AG 消耗固定 -2",
    "unlock": {
      "counters": {
        "attacks_evaded": 25
      }
    },
    "modifiers": {
      "agCostReduction": 2
    },
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "attacks_evaded": 25
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL51002",
    "canonicalId": "TL51002",
    "legacyId": "t_scales",
    "name": "細鱗",
    "description": "受到暴擊時，承受的暴擊額外傷害降低 10%",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 15
      }
    },
    "modifiers": {
      "critDamageTakenReductionRate": 0.1
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL52001",
    "canonicalId": "TL52001",
    "legacyId": "t_scales_2",
    "name": "細鱗 II",
    "description": "受到暴擊時，承受的暴擊額外傷害降低 18%",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 35
      }
    },
    "modifiers": {
      "critDamageTakenReductionRate": 0.18
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL51003",
    "canonicalId": "TL51003",
    "legacyId": "t_cold_blooded",
    "name": "冷血",
    "description": "生命值高於 70% 時，技能 MP 消耗降低 5%",
    "unlock": {
      "counters": {
        "low_hp_turns_battled": 12
      }
    },
    "modifiers": {
      "supportMpReductionRate": 0.05
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "low_hp_turns_battled": 12
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL52002",
    "canonicalId": "TL52002",
    "legacyId": "t_cold_blooded_2",
    "name": "冷血 II",
    "description": "生命值高於 70% 時技能 MP 消耗 -8%；生命值低於 30% 時閃避率 +4%",
    "unlock": {
      "counters": {
        "low_hp_turns_battled": 28
      }
    },
    "modifiers": {
      "supportMpReductionRate": 0.08,
      "evasionBonusRate": 0.04
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "low_hp_turns_battled": 28
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL51004",
    "canonicalId": "TL51004",
    "legacyId": "t_mire_dweller",
    "name": "棲泥",
    "description": "處置沼澤與毒霧環境標記時 AG 消耗 -8%",
    "unlock": {
      "counters": {
        "environment_tokens_resolved": 12
      }
    },
    "modifiers": {
      "environmentActionAgReductionRate": 0.08,
      "favoredEnvironmentKeys": [
        "env_muddy_swamp",
        "env_poison_gas"
      ]
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 12
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL52003",
    "canonicalId": "TL52003",
    "legacyId": "t_mire_dweller_2",
    "name": "棲泥 II",
    "description": "免受沼澤與毒霧環境標記的遲緩與作業失敗懲罰；處置這兩類標記時 AG 消耗 -12%",
    "unlock": {
      "counters": {
        "environment_tokens_resolved": 28
      }
    },
    "modifiers": {
      "environmentActionAgReductionRate": 0.12,
      "favoredEnvironmentKeys": [
        "env_muddy_swamp",
        "env_poison_gas"
      ]
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 28
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL51005",
    "canonicalId": "TL51005",
    "legacyId": "t_venom_lore",
    "name": "毒理",
    "description": "造成魔法傷害或執行應對步時，使目標下一次行動造成的傷害降低 2%",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 2000
      }
    },
    "modifiers": {
      "targetDamageReductionOnMagicHitRate": 0.02
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 2000
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL52004",
    "canonicalId": "TL52004",
    "legacyId": "t_venom_lore_2",
    "name": "毒理 II",
    "description": "造成魔法傷害或執行應對步時，使目標下一次行動造成的傷害降低 4%",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 5000
      }
    },
    "modifiers": {
      "targetDamageReductionOnMagicHitRate": 0.04
    },
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 5000
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61002",
    "canonicalId": "TL61002",
    "legacyId": "t_spirit_bear_1",
    "name": "熊靈 I",
    "description": "VIT +1，承受鈍擊傷害減免 2%",
    "unlock": {
      "counters": {
        "physical_damage_taken": 2500
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 1
      },
      "physDamageReductionRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 2500
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62001",
    "canonicalId": "TL62001",
    "legacyId": "t_spirit_bear_2",
    "name": "熊靈 II",
    "description": "STR +1, VIT +1，承受鈍擊傷害減免 3%",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 25
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 1,
        "VIT": 1
      },
      "physDamageReductionRate": 0.03
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 25
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61003",
    "canonicalId": "TL61003",
    "legacyId": "t_spirit_wolf_1",
    "name": "狼靈 I",
    "description": "AGI +1，近戰命中率 +2%",
    "unlock": {
      "counters": {
        "monsters_defeated_physical": 20
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 1
      },
      "hitRateBonusRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 20
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62002",
    "canonicalId": "TL62002",
    "legacyId": "t_spirit_wolf_2",
    "name": "狼靈 II",
    "description": "STR +1, AGI +1，攻擊已受傷敵人時暴擊率 +2%",
    "unlock": {
      "counters": {
        "monsters_defeated_physical": 45
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 1,
        "AGI": 1
      },
      "critRateBonusRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 45
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61004",
    "canonicalId": "TL61004",
    "legacyId": "t_spirit_hawk_1",
    "name": "鷹靈 I",
    "description": "DEX +1，遠程與魔法命中率 +2%",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 15
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 1
      },
      "hitRateBonusRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62003",
    "canonicalId": "TL62003",
    "legacyId": "t_spirit_hawk_2",
    "name": "鷹靈 II",
    "description": "DEX +2，命中率 +5%",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 35
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 2
      },
      "hitRateBonusRate": 0.05
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61005",
    "canonicalId": "TL61005",
    "legacyId": "t_spirit_owl_1",
    "name": "梟靈 I",
    "description": "INT +1，技能 MP 消耗降低 3%",
    "unlock": {
      "counters": {
        "mp_consumed": 150
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 1
      },
      "supportMpReductionRate": 0.03
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "mp_consumed": 150
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62004",
    "canonicalId": "TL62004",
    "legacyId": "t_spirit_owl_2",
    "name": "梟靈 II",
    "description": "INT +2, SPR +1，技能 MP 消耗降低 5%",
    "unlock": {
      "counters": {
        "mp_consumed": 350
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 2,
        "SPR": 1
      },
      "supportMpReductionRate": 0.05
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "mp_consumed": 350
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61006",
    "canonicalId": "TL61006",
    "legacyId": "t_spirit_stag_1",
    "name": "鹿靈 I",
    "description": "SPR +1，執行支援步時支援成效 +4%",
    "unlock": {
      "counters": {
        "support_actions_executed": 15
      }
    },
    "modifiers": {
      "attributes": {
        "SPR": 1
      },
      "supportPotencyBonusRate": 0.04
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "support_actions_executed": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62005",
    "canonicalId": "TL62005",
    "legacyId": "t_spirit_stag_2",
    "name": "鹿靈 II",
    "description": "SPR +2，支援步恢復成效 +5%",
    "unlock": {
      "counters": {
        "support_actions_executed": 35
      }
    },
    "modifiers": {
      "attributes": {
        "SPR": 2
      },
      "supportPotencyBonusRate": 0.05
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "support_actions_executed": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61007",
    "canonicalId": "TL61007",
    "legacyId": "t_spirit_fox_1",
    "name": "狐靈 I",
    "description": "INT +1, LUK +1，魔法傷害成效 +2%",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 1500
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 1,
        "LUK": 1
      },
      "magicDamageBonusRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 1500
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62006",
    "canonicalId": "TL62006",
    "legacyId": "t_spirit_fox_2",
    "name": "狐靈 II",
    "description": "INT +2, LUK +1，魔法傷害成效 +4%",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 3500
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 2,
        "LUK": 1
      },
      "magicDamageBonusRate": 0.04
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 3500
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61008",
    "canonicalId": "TL61008",
    "legacyId": "t_spirit_rabbit_1",
    "name": "兔靈 I",
    "description": "LUK +1，閃避率 +1.5%",
    "unlock": {
      "counters": {
        "attacks_evaded": 15
      }
    },
    "modifiers": {
      "attributes": {
        "LUK": 1
      },
      "evasionBonusRate": 0.015
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "attacks_evaded": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62007",
    "canonicalId": "TL62007",
    "legacyId": "t_spirit_rabbit_2",
    "name": "兔靈 II",
    "description": "AGI +1, LUK +2，閃避率 +3%",
    "unlock": {
      "counters": {
        "attacks_evaded": 35
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 1,
        "LUK": 2
      },
      "evasionBonusRate": 0.03
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "attacks_evaded": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61009",
    "canonicalId": "TL61009",
    "legacyId": "t_channeling_1",
    "name": "通靈 I",
    "description": "INT +1，魔法傷害成效 +2%",
    "unlock": {
      "counters": {
        "mp_consumed": 200
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 1
      },
      "magicDamageBonusRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "mp_consumed": 200
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62008",
    "canonicalId": "TL62008",
    "legacyId": "t_channeling_2",
    "name": "通靈 II",
    "description": "INT +1, SPR +1，魔法傷害成效 +4%",
    "unlock": {
      "counters": {
        "mp_consumed": 450
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 1,
        "SPR": 1
      },
      "magicDamageBonusRate": 0.04
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "mp_consumed": 450
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61010",
    "canonicalId": "TL61010",
    "legacyId": "t_blood_pact_1",
    "name": "血契 I",
    "description": "VIT +1，生命值低於 30% 時承受物理傷害降低 4%",
    "unlock": {
      "counters": {
        "low_hp_turns_battled": 12
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 1
      },
      "physDamageReductionRate": 0.04
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "low_hp_turns_battled": 12
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62009",
    "canonicalId": "TL62009",
    "legacyId": "t_blood_pact_2",
    "name": "血契 II",
    "description": "STR +1, INT +1，生命值低於 30% 時魔法傷害成效 +6%",
    "unlock": {
      "counters": {
        "low_hp_turns_battled": 25
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 1,
        "INT": 1
      },
      "magicDamageBonusRate": 0.06
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "low_hp_turns_battled": 25
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61011",
    "canonicalId": "TL61011",
    "legacyId": "t_bone_oracle_1",
    "name": "骨卜 I",
    "description": "偵查步與應對步法術 AG 消耗固定 -2",
    "unlock": {
      "counters": {
        "corpse_remnants_harvested": 12
      }
    },
    "modifiers": {
      "agCostReduction": 2
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 12
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62010",
    "canonicalId": "TL62010",
    "legacyId": "t_bone_oracle_2",
    "name": "骨卜 II",
    "description": "偵查步與應對步法術 AG 消耗固定 -3，魔法命中率 +4%",
    "unlock": {
      "counters": {
        "corpse_remnants_harvested": 28
      }
    },
    "modifiers": {
      "agCostReduction": 3,
      "hitRateBonusRate": 0.04
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 28
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61012",
    "canonicalId": "TL61012",
    "legacyId": "t_chant_1",
    "name": "咒歌 I",
    "description": "執行支援步時技能 MP 消耗降低 4%",
    "unlock": {
      "counters": {
        "party_support_actions": 15
      }
    },
    "modifiers": {
      "supportMpReductionRate": 0.04
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "party_support_actions": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62011",
    "canonicalId": "TL62011",
    "legacyId": "t_chant_2",
    "name": "咒歌 II",
    "description": "執行支援步時，使目標下一次行動傷害成效 +3%",
    "unlock": {
      "counters": {
        "party_support_actions": 35
      }
    },
    "modifiers": {
      "allyNextActionDamageBuffRate": 0.03
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "party_support_actions": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61013",
    "canonicalId": "TL61013",
    "legacyId": "t_spirit_call_1",
    "name": "喚靈 I",
    "description": "應對步造成魔法傷害時，傷害成效 +4%",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 1800
      }
    },
    "modifiers": {
      "magicDamageBonusRate": 0.04
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 1800
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62012",
    "canonicalId": "TL62012",
    "legacyId": "t_spirit_call_2",
    "name": "喚靈 II",
    "description": "應對步魔法傷害成效 +8%",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 4000
      }
    },
    "modifiers": {
      "magicDamageBonusRate": 0.08
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 4000
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61014",
    "canonicalId": "TL61014",
    "legacyId": "t_spirit_sight",
    "name": "靈視",
    "description": "處置濃霧與黑暗環境標記時，技能 AG 消耗降低 8%",
    "unlock": {
      "counters": {
        "environment_tokens_resolved": 15
      }
    },
    "modifiers": {
      "environmentActionAgReductionRate": 0.08,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_darkness"
      ]
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL61015",
    "canonicalId": "TL61015",
    "legacyId": "t_scent_1",
    "name": "嗅跡 I",
    "description": "場上存在濃霧、沙暴環境標記時，免除 5% 命中懲罰",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 15
      }
    },
    "modifiers": {
      "hitRateBonusRate": 0.05,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_sandstorm"
      ]
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62013",
    "canonicalId": "TL62013",
    "legacyId": "t_scent_2",
    "name": "嗅跡 II",
    "description": "場上存在濃霧、沙暴、黑暗環境標記時免除命中懲罰，偵查步 AG 消耗 -5%",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 35
      }
    },
    "modifiers": {
      "hitRateBonusRate": 0.1,
      "agCostReduction": 0.05,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_sandstorm",
        "env_darkness"
      ]
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 35
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61016",
    "canonicalId": "TL61016",
    "legacyId": "t_claw_1",
    "name": "利爪 I",
    "description": "斬擊傷害成效 +2%",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 2500
      }
    },
    "modifiers": {
      "slashDamageBonusRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 2500
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62014",
    "canonicalId": "TL62014",
    "legacyId": "t_claw_2",
    "name": "利爪 II",
    "description": "斬擊與貫穿傷害成效 +3%",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 6000
      }
    },
    "modifiers": {
      "slashDamageBonusRate": 0.03,
      "pierceDamageBonusRate": 0.03
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 6000
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61017",
    "canonicalId": "TL61017",
    "legacyId": "t_endearing_1",
    "name": "討喜 I",
    "description": "承受來自隊友的支援步恢復量 +5%",
    "unlock": {
      "counters": {
        "party_commissions_completed": 8
      }
    },
    "modifiers": {
      "receivedSupportHealBonusRate": 0.05
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "party_commissions_completed": 8
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL62015",
    "canonicalId": "TL62015",
    "legacyId": "t_endearing_2",
    "name": "討喜 II",
    "description": "承受來自隊友的支援步恢復量 +8%，向 NPC 商店買入價格 -2%",
    "unlock": {
      "counters": {
        "party_commissions_completed": 20
      }
    },
    "modifiers": {
      "receivedSupportHealBonusRate": 0.08,
      "tradeDiscountRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "party_commissions_completed": 20
          }
        }
      }
    },
    "tier": 2
  },
  {
    "id": "TL61018",
    "canonicalId": "TL61018",
    "legacyId": "t_fawn",
    "name": "撒嬌",
    "description": "自身生命值低於 50% 時，受隊友支援步治療量額外 +5%，閃避率 +2%",
    "unlock": {
      "counters": {
        "low_hp_turns_battled": 15
      }
    },
    "modifiers": {
      "receivedSupportHealBonusRate": 0.05,
      "evasionBonusRate": 0.02
    },
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "low_hp_turns_battled": 15
          }
        }
      }
    },
    "tier": 1
  },
  {
    "id": "TL04001",
    "canonicalId": "TL04001",
    "legacyId": "t_synth_merchant_peddler",
    "name": "行商",
    "description": "向 NPC 買入價格 -2.5%、賣出價格 +2.5%",
    "unlock": {},
    "modifiers": {
      "tradeDiscountRate": 0.025
    },
    "synthesizedFrom": [
      "TL01008",
      "TL01009"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL01008",
          "TL01009"
        ]
      },
      "halfling": {
        "synthesizedFrom": [
          "TL01008",
          "TL01009"
        ]
      },
      "swamp_kin": {
        "synthesizedFrom": [
          "TL01008",
          "TL01009"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL04002",
    "canonicalId": "TL04002",
    "legacyId": "t_synth_shopkeeper",
    "name": "兌幣商",
    "description": "買入 -4%、賣出 +4%、手續費 -1.5%",
    "unlock": {},
    "modifiers": {
      "tradeDiscountRate": 0.04
    },
    "synthesizedFrom": [
      "TL04001",
      "TL01010",
      "TL01012"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL04001",
          "TL01010",
          "TL01012"
        ]
      },
      "swamp_kin": {
        "synthesizedFrom": [
          "TL04001",
          "TL01010",
          "TL02008"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL04003",
    "canonicalId": "TL04003",
    "legacyId": "t_synth_plutocrat",
    "name": "金權",
    "description": "買入 -6%、賣出 +6%、手續費 -2.5%、委託結算銀幣 +6%，外觀 [金主]",
    "unlock": {},
    "modifiers": {
      "tradeDiscountRate": 0.06,
      "cosmeticBadge": "[金主]",
      "penalty": "物理傷害 -4%"
    },
    "synthesizedFrom": [
      "TL04002",
      "TL01011",
      "TL02004"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL04002",
          "TL01011",
          "TL02004"
        ]
      },
      "swamp_kin": {
        "synthesizedFrom": [
          "TL04002",
          "TL01011",
          "TL02004"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL14001",
    "canonicalId": "TL14001",
    "legacyId": "t_synth_line_pillar",
    "name": "方陣",
    "description": "每多 1 隊友 STR +1、VIT +1，先攻承傷固定 -4 點",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 1,
        "VIT": 1
      }
    },
    "synthesizedFrom": [
      "TL11003",
      "TL01001"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL11003",
          "TL01001"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL04004",
    "canonicalId": "TL04004",
    "legacyId": "t_synth_iron_ally",
    "name": "盾牆",
    "description": "每多 1 隊友防禦成效 +1.5%，保護對象承受傷害 -6%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "VIT": 2
      }
    },
    "synthesizedFrom": [
      "TL12001",
      "TL01019"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL12001",
          "TL01019"
        ]
      },
      "highlander": {
        "synthesizedFrom": [
          "TL21003",
          "TL01019"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL14002",
    "canonicalId": "TL14002",
    "legacyId": "t_synth_vanguard_commander",
    "name": "百夫長",
    "description": "滿員時 STR/VIT/AGI +2、先攻承傷降 10 點，外觀 [盾陣士]",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 2,
        "VIT": 2,
        "AGI": 2
      },
      "cosmeticBadge": "[盾陣士]",
      "penalty": "隊友少於 3 人時全屬性 -1"
    },
    "synthesizedFrom": [
      "TL14001",
      "TL04004",
      "TL02002"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL14001",
          "TL04004",
          "TL02002"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL04005",
    "canonicalId": "TL04005",
    "legacyId": "t_synth_loach",
    "name": "九命貓",
    "description": "在委託任務中體力耗盡時，下一個 Tick 恢復至 HP 1，單次委託只能發生 1 次",
    "unlock": {},
    "modifiers": {
      "reviveAtOneHpOncePerMission": true
    },
    "synthesizedFrom": [
      "TL01016",
      "TL01017"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL01016",
          "TL01017"
        ]
      },
      "halfling": {
        "synthesizedFrom": [
          "TL01016",
          "TL01017"
        ]
      },
      "beast_kin": {
        "synthesizedFrom": [
          "TL01016",
          "TL01017"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL14003",
    "canonicalId": "TL14003",
    "legacyId": "t_synth_last_survivor",
    "name": "最後一人",
    "description": "全隊僅剩自身時 STR/AGI/VIT +3、迴避 +10%，外觀 [獨行倖存]",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 3,
        "AGI": 3,
        "VIT": 3
      },
      "cosmeticBadge": "[獨行倖存]",
      "penalty": "正常組隊時受癒 -8%"
    },
    "synthesizedFrom": [
      "TL04005",
      "TL01002",
      "TL01001"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL04005",
          "TL01002",
          "TL01001"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL14004",
    "canonicalId": "TL14004",
    "legacyId": "t_synth_18_weapons",
    "name": "角鬥士",
    "description": "全武器傷害成效 +3%，熟練度累積速度 +10%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 1,
        "AGI": 1,
        "DEX": 1
      }
    },
    "synthesizedFrom": [
      "TL01018",
      "TL02016"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL01018",
          "TL02016"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL14005",
    "canonicalId": "TL14005",
    "legacyId": "t_synth_jack_of_trades",
    "name": "通才",
    "description": "全武器防具成效 +4%、作業 AG 消耗 -10%，外觀 [萬事通]",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 1,
        "AGI": 1,
        "INT": 1,
        "VIT": 1
      },
      "agCostReduction": 0.1,
      "cosmeticBadge": "[萬事通]",
      "penalty": "武器暴擊傷害降低 12%"
    },
    "synthesizedFrom": [
      "TL14004",
      "TL01020",
      "TL01004"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL14004",
          "TL01020",
          "TL01004"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL14006",
    "canonicalId": "TL14006",
    "legacyId": "t_synth_light_blade",
    "name": "短兵",
    "description": "斬擊與貫穿傷害成效 +4%，但鈍擊傷害成效降低 6%",
    "unlock": {},
    "modifiers": {
      "slashDamageBonusRate": 0.04,
      "pierceDamageBonusRate": 0.04,
      "bluntDamageBonusRate": -0.06,
      "penalty": "鈍擊傷害成效降低 6%"
    },
    "synthesizedFrom": [
      "TL01005",
      "TL01018"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL01005",
          "TL01018"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL14007",
    "canonicalId": "TL14007",
    "legacyId": "t_synth_duelist",
    "name": "決鬥者",
    "description": "斬擊與貫穿傷害成效 +8%，命中率 +4%，但鈍擊傷害成效降低 12%、魔法傷害成效降低 6%",
    "unlock": {},
    "modifiers": {
      "slashDamageBonusRate": 0.08,
      "pierceDamageBonusRate": 0.08,
      "hitRateBonusRate": 0.04,
      "bluntDamageBonusRate": -0.12,
      "magicDamageBonusRate": -0.06,
      "penalty": "鈍擊傷害成效降低 12%，魔法傷害成效降低 6%"
    },
    "synthesizedFrom": [
      "TL14006",
      "TL02002",
      "TL02005"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL14006",
          "TL02002",
          "TL02005"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL14008",
    "canonicalId": "TL14008",
    "legacyId": "t_synth_brokerage",
    "name": "人情鏈",
    "description": "全城鎮 NPC 交易、鐵匠鋪、旅店與仲介費用降低 6%，委託結算銀幣 +4%",
    "unlock": {},
    "modifiers": {
      "tradeDiscountRate": 0.06,
      "blacksmithDiscountRate": 0.06,
      "innDiscountRate": 0.06,
      "tavernDiscountRate": 0.06,
      "brokerDiscountRate": 0.06,
      "dailyMailSilverLimitBonusRate": 0.04
    },
    "synthesizedFrom": [
      "TL12002",
      "TL01012"
    ],
    "raceConfigs": {
      "human": {
        "synthesizedFrom": [
          "TL12002",
          "TL01012"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL24001",
    "canonicalId": "TL24001",
    "legacyId": "t_synth_heavy_frame",
    "name": "身體修練",
    "description": "VIT +2, STR +2，承受物理傷害減免 4%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "VIT": 2,
        "STR": 2
      },
      "physDamageReductionRate": 0.04,
      "penalty": "閃避率 -4%"
    },
    "synthesizedFrom": [
      "TL02003",
      "TL02001",
      "TL01019"
    ],
    "raceConfigs": {
      "highlander": {
        "synthesizedFrom": [
          "TL02003",
          "TL02001",
          "TL01019"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL24002",
    "canonicalId": "TL24002",
    "legacyId": "t_synth_mountain_ranger",
    "name": "獵兵",
    "description": "AGI +2, DEX +2，遠程及游擊技能 AG 占用固定 -3",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "AGI": 2,
        "DEX": 2
      },
      "agCostReduction": 3,
      "penalty": "穿戴重甲時防禦成效 -4%"
    },
    "synthesizedFrom": [
      "TL02002",
      "TL02005",
      "TL01018"
    ],
    "raceConfigs": {
      "highlander": {
        "synthesizedFrom": [
          "TL02002",
          "TL02005",
          "TL01018"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL24003",
    "canonicalId": "TL24003",
    "legacyId": "t_synth_vital_caster",
    "name": "內觀法",
    "description": "INT 額外獲得等同於純配點 VIT（不含裝備與其他效果）的 12%，且 SPR +2",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "SPR": 2
      },
      "intFromVitRatio": 0.12,
      "penalty": "物理傷害成效 -4%"
    },
    "synthesizedFrom": [
      "TL21004",
      "TL02007"
    ],
    "raceConfigs": {
      "highlander": {
        "synthesizedFrom": [
          "TL21004",
          "TL02007"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL24004",
    "canonicalId": "TL24004",
    "legacyId": "t_synth_armor_breaker",
    "name": "破釜者",
    "description": "STR +2，鈍擊與斬擊傷害成效 +6%，鐵匠鋪費用降低 8%，但貫穿傷害成效降低 6%、閃避率降低 3%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 2
      },
      "bluntDamageBonusRate": 0.06,
      "slashDamageBonusRate": 0.06,
      "pierceDamageBonusRate": -0.06,
      "evasionBonusRate": -0.03,
      "blacksmithDiscountRate": 0.08,
      "penalty": "貫穿傷害成效降低 6%，閃避率降低 3%"
    },
    "synthesizedFrom": [
      "TL02001",
      "TL21002"
    ],
    "raceConfigs": {
      "highlander": {
        "synthesizedFrom": [
          "TL02001",
          "TL21002"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL24005",
    "canonicalId": "TL24005",
    "legacyId": "t_synth_bone_crusher",
    "name": "碎骨者",
    "description": "STR +3, VIT +2，鈍擊與斬擊傷害成效 +12%，但貫穿傷害成效降低 12%、魔法傷害成效降低 10%、閃避率降低 6%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 3,
        "VIT": 2
      },
      "bluntDamageBonusRate": 0.12,
      "slashDamageBonusRate": 0.12,
      "pierceDamageBonusRate": -0.12,
      "magicDamageBonusRate": -0.1,
      "evasionBonusRate": -0.06,
      "penalty": "貫穿傷害成效降低 12%，魔法傷害成效降低 10%，閃避率降低 6%"
    },
    "synthesizedFrom": [
      "TL24004",
      "TL03001",
      "TL21002"
    ],
    "raceConfigs": {
      "highlander": {
        "synthesizedFrom": [
          "TL24004",
          "TL03001",
          "TL21002"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL24006",
    "canonicalId": "TL24006",
    "legacyId": "t_synth_frontline_shield",
    "name": "當關",
    "description": "VIT +3，山盟之誓每名低血量隊友物防加成提升至 +2.5% 並使全隊獲得 2% 物理減傷",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "VIT": 3
      },
      "vanguardLowHpAllyPhysDefBonus": 0.025,
      "physDamageReductionRate": 0.02,
      "penalty": "移動階段 AG 消耗 +4%"
    },
    "synthesizedFrom": [
      "TL02003",
      "TL21003"
    ],
    "raceConfigs": {
      "highlander": {
        "synthesizedFrom": [
          "TL02003",
          "TL21003"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL24007",
    "canonicalId": "TL24007",
    "legacyId": "t_synth_iron_bulwark",
    "name": "堅壁",
    "description": "VIT +4，全隊物理傷害減免 4%，前鋒承傷固定減免 12 點，但移動階段 AG 消耗 +8%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "VIT": 4
      },
      "physDamageReductionRate": 0.04,
      "environmentalPhysDamageReduction": 12,
      "penalty": "移動階段 AG 消耗 +8%"
    },
    "synthesizedFrom": [
      "TL24006",
      "TL03003",
      "TL04004"
    ],
    "raceConfigs": {
      "highlander": {
        "synthesizedFrom": [
          "TL24006",
          "TL03003",
          "TL04004"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL24008",
    "canonicalId": "TL24008",
    "legacyId": "t_synth_heavy_march",
    "name": "駝獸",
    "description": "角色負重上限 +70，移動工項 AG 消耗 -6%，完全免疫負重 AG 懲罰",
    "unlock": {},
    "modifiers": {
      "carryWeightBonus": 70,
      "carryAgPenaltyImmunity": true,
      "agCostReduction": 0.06,
      "penalty": "暴擊率 -2%"
    },
    "synthesizedFrom": [
      "TL21001",
      "TL01002"
    ],
    "raceConfigs": {
      "highlander": {
        "synthesizedFrom": [
          "TL21001",
          "TL01002"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL04006",
    "canonicalId": "TL04006",
    "legacyId": "t_synth_apothecary",
    "name": "藥劑師",
    "description": "INT +1，隨身消耗品恢復量 +10% 且觸發 AG 降低 8%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "INT": 1
      },
      "autoConsumablePotencyBonusRate": 0.1,
      "autoConsumableAgReductionRate": 0.08
    },
    "synthesizedFrom": [
      "TL01024",
      "TL02022"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL01024",
          "TL02022"
        ]
      },
      "swamp_kin": {
        "synthesizedFrom": [
          "TL01024",
          "TL02022"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34001",
    "canonicalId": "TL34001",
    "legacyId": "t_synth_nature_attunement",
    "name": "共鳴",
    "description": "SPR +2, INT +1，支援步恢復成效 +8%，魔法技能 AG 消耗固定 -2",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "SPR": 2,
        "INT": 1
      },
      "supportPotencyBonusRate": 0.08,
      "agCostReduction": 2
    },
    "synthesizedFrom": [
      "TL31004",
      "TL02007"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL31004",
          "TL02007"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34002",
    "canonicalId": "TL34002",
    "legacyId": "t_synth_atavism",
    "name": "長生種",
    "description": "INT +3, SPR +3，魔法傷害成效 +6%，處置濃霧、荊棘路障等自然環境標記時技能 AG 消耗降低 12%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "INT": 3,
        "SPR": 3
      },
      "magicDamageBonusRate": 0.06,
      "environmentActionAgReductionRate": 0.12,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_bramble_barrier",
        "env_breeze"
      ],
      "penalty": "角色負重上限降低 10%"
    },
    "synthesizedFrom": [
      "TL34001",
      "TL31002",
      "TL02004"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL34001",
          "TL31002",
          "TL02004"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34003",
    "canonicalId": "TL34003",
    "legacyId": "t_synth_mistletoe",
    "name": "槲寄生",
    "description": "SPR +2，支援步技能 AG 消耗降低 8%，支援成效 +12%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "SPR": 2
      },
      "agCostReduction": 0.08,
      "penalty": "鈍擊傷害成效降低 10%",
      "supportPotencyBonusRate": 0.12
    },
    "synthesizedFrom": [
      "TL31003",
      "TL01024",
      "TL01007"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL31003",
          "TL01024",
          "TL01007"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34004",
    "canonicalId": "TL34004",
    "legacyId": "t_synth_chimerism",
    "name": "入世",
    "description": "AGI +1, DEX +1, INT +1，組隊委託時全階段行動 AG 占用降低 5%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "AGI": 1,
        "DEX": 1,
        "INT": 1
      },
      "agCostReduction": 0.05,
      "penalty": "魔法傷害成效降低 6%"
    },
    "synthesizedFrom": [
      "TL01018",
      "TL01015",
      "TL02002"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL01018",
          "TL01015",
          "TL02002"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34005",
    "canonicalId": "TL34005",
    "legacyId": "t_synth_arcane_finesse",
    "name": "導引",
    "description": "DEX +1, INT +1，DEX 額外獲得等同於純配點 INT（不含裝備與其他效果）的 8%，貫穿與魔法傷害成效各 +3%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "DEX": 1,
        "INT": 1
      },
      "dexFromIntRatio": 0.08,
      "pierceDamageBonusRate": 0.03,
      "magicDamageBonusRate": 0.03
    },
    "synthesizedFrom": [
      "TL31005",
      "TL02005"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL31005",
          "TL02005"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34006",
    "canonicalId": "TL34006",
    "legacyId": "t_synth_ranger",
    "name": "巡林客",
    "description": "DEX +2, AGI +1，貫穿傷害成效 +5%，處置自然環境與偵查揭開情報 AG 消耗降低 8%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "DEX": 2,
        "AGI": 1
      },
      "pierceDamageBonusRate": 0.05,
      "environmentActionAgReductionRate": 0.08,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_bramble_barrier",
        "env_breeze"
      ],
      "penalty": "穿戴重甲時閃避率降低 8%"
    },
    "synthesizedFrom": [
      "TL02005",
      "TL01026",
      "TL31002"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL02005",
          "TL01026",
          "TL31002"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34007",
    "canonicalId": "TL34007",
    "legacyId": "t_synth_phantom_archer",
    "name": "幻影射手",
    "description": "DEX +2, INT +2，DEX 額外獲得等同於純配點 INT（不含裝備與其他效果）的 12%，貫穿與魔法傷害成效各 +6%，處置自然環境 AG 降低 10%，但近戰技能傷害成效降低 10%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "DEX": 2,
        "INT": 2
      },
      "dexFromIntRatio": 0.12,
      "pierceDamageBonusRate": 0.06,
      "magicDamageBonusRate": 0.06,
      "environmentActionAgReductionRate": 0.1,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_bramble_barrier",
        "env_breeze"
      ],
      "penalty": "近戰技能傷害成效降低 10%"
    },
    "synthesizedFrom": [
      "TL34005",
      "TL34006",
      "TL02004"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL34005",
          "TL34006",
          "TL02004"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34008",
    "canonicalId": "TL34008",
    "legacyId": "t_synth_panacea",
    "name": "萬靈藥",
    "description": "INT +2, DEX +1，隨身消耗品恢復量 +15% 且觸發所需的 AG 降低 15%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "INT": 2,
        "DEX": 1
      },
      "autoConsumablePotencyBonusRate": 0.15,
      "autoConsumableAgReductionRate": 0.15,
      "penalty": "應對步技能 AG 消耗 +4%"
    },
    "synthesizedFrom": [
      "TL04006",
      "TL01025",
      "TL02004"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL04006",
          "TL01025",
          "TL02004"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL34009",
    "canonicalId": "TL34009",
    "legacyId": "t_synth_anatomist",
    "name": "解剖學",
    "description": "DEX +2, INT +1，斬擊與貫穿傷害成效 +4%，暴擊率 +6%，作業步殘骸素材掉落 +15%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "DEX": 2,
        "INT": 1
      },
      "slashDamageBonusRate": 0.04,
      "pierceDamageBonusRate": 0.04,
      "penalty": "受到的物理傷害增加 8%",
      "critRateBonusRate": 0.06,
      "workLastActionDropBonusRate": 0.15
    },
    "synthesizedFrom": [
      "TL01025",
      "TL01026",
      "TL01023"
    ],
    "raceConfigs": {
      "half_elf": {
        "synthesizedFrom": [
          "TL01025",
          "TL01026",
          "TL01023"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL44001",
    "canonicalId": "TL44001",
    "legacyId": "t_synth_rune_blade",
    "name": "附魔劍",
    "description": "DEX +1, INT +1，INT 額外獲得純配點 DEX（不含裝備與其他效果）的 8%，魔法傷害 +3%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "DEX": 1,
        "INT": 1
      },
      "intFromDexRatio": 0.08,
      "magicDamageBonusRate": 0.03
    },
    "synthesizedFrom": [
      "TL41004",
      "TL42003"
    ],
    "raceConfigs": {
      "halfling": {
        "synthesizedFrom": [
          "TL41004",
          "TL42003"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL44002",
    "canonicalId": "TL44002",
    "legacyId": "t_synth_spellblade",
    "name": "魔劍士",
    "description": "DEX +1, INT +2，INT 額外獲得等同於純配點 DEX（不含裝備與其他效果）的 12%，斬擊、貫穿與魔法傷害成效各 +4%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "DEX": 1,
        "INT": 2
      },
      "intFromDexRatio": 0.12,
      "slashDamageBonusRate": 0.04,
      "pierceDamageBonusRate": 0.04,
      "magicDamageBonusRate": 0.04,
      "penalty": "鈍擊傷害成效降低 10%"
    },
    "synthesizedFrom": [
      "TL44001",
      "TL02004",
      "TL01018"
    ],
    "raceConfigs": {
      "halfling": {
        "synthesizedFrom": [
          "TL44001",
          "TL02004",
          "TL01018"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL44003",
    "canonicalId": "TL44003",
    "legacyId": "t_synth_juggler",
    "name": "雜耍師",
    "description": "AGI +1, DEX +2，支援步與作業步 AG 消耗降低 8%，隨身消耗品觸發 AG 降低 12%，道具成效 +15%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "AGI": 1,
        "DEX": 2
      },
      "agCostReduction": 0.08,
      "autoConsumableAgReductionRate": 0.12,
      "penalty": "近戰物理傷害成效降低 8%",
      "autoConsumablePotencyBonusRate": 0.15
    },
    "synthesizedFrom": [
      "TL41005",
      "TL01020",
      "TL01022"
    ],
    "raceConfigs": {
      "halfling": {
        "synthesizedFrom": [
          "TL41005",
          "TL01020",
          "TL01022"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL44004",
    "canonicalId": "TL44004",
    "legacyId": "t_synth_outlander",
    "name": "外鄉人",
    "description": "DEX +1, LUK +2，免除黑暗環境標記命中懲罰，作業時免除 2 個敵人干擾，偵查步 AG 消耗降低 8%，閃避率 +6%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "DEX": 1,
        "LUK": 2
      },
      "workInterferenceImmunityCount": 2,
      "agCostReduction": 0.08,
      "favoredEnvironmentKeys": [
        "env_darkness"
      ],
      "penalty": "擔任前鋒時物理防禦成效降低 8%",
      "evasionBonusRate": 0.06
    },
    "synthesizedFrom": [
      "TL41003",
      "TL01017",
      "TL01023"
    ],
    "raceConfigs": {
      "halfling": {
        "synthesizedFrom": [
          "TL41003",
          "TL01017",
          "TL01023"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL44005",
    "canonicalId": "TL44005",
    "legacyId": "t_synth_sling",
    "name": "投石索",
    "description": "DEX +2, LUK +1，遠程武器攻擊時傷害成效 +6%，貫穿與鈍擊傷害成效 +4%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "DEX": 2,
        "LUK": 1
      },
      "rangedDamageBonusRate": 0.06,
      "pierceDamageBonusRate": 0.04,
      "bluntDamageBonusRate": 0.04,
      "penalty": "近戰技能傷害成效降低 8%"
    },
    "synthesizedFrom": [
      "TL02005",
      "TL01026",
      "TL01006"
    ],
    "raceConfigs": {
      "halfling": {
        "synthesizedFrom": [
          "TL02005",
          "TL01026",
          "TL01006"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL44006",
    "canonicalId": "TL44006",
    "legacyId": "t_synth_fools_luck",
    "name": "傻福",
    "description": "AGI +2, LUK +2，閃避率 +4%，且隊伍中每有 1 名體力耗盡的隊友，自身閃避率額外 +3%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "AGI": 2,
        "LUK": 2
      },
      "evasionBonusRate": 0.04,
      "downedAllyEvasionBonusRate": 0.03,
      "penalty": "角色負重上限降低 8%"
    },
    "synthesizedFrom": [
      "TL02006",
      "TL02002",
      "TL01016"
    ],
    "raceConfigs": {
      "halfling": {
        "synthesizedFrom": [
          "TL02006",
          "TL02002",
          "TL01016"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL44007",
    "canonicalId": "TL44007",
    "legacyId": "t_synth_fortune_favored",
    "name": "天眷者",
    "description": "LUK +3, AGI +2，暴擊率 +5%，閃避率 +5%，但角色負重上限降低 10%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "LUK": 3,
        "AGI": 2
      },
      "critRateBonusRate": 0.05,
      "evasionBonusRate": 0.05,
      "penalty": "角色負重上限降低 10%"
    },
    "synthesizedFrom": [
      "TL44006",
      "TL42005",
      "TL43001"
    ],
    "raceConfigs": {
      "halfling": {
        "synthesizedFrom": [
          "TL44006",
          "TL42005",
          "TL43001"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54001",
    "canonicalId": "TL54001",
    "legacyId": "t_synth_marsh_lurker",
    "name": "潛蛟",
    "description": "SPR +2，處置沼澤與毒霧環境標記時 AG 消耗 -10%，受到物理傷害減免 5%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "SPR": 2
      },
      "environmentActionAgReductionRate": 0.1,
      "favoredEnvironmentKeys": [
        "env_muddy_swamp",
        "env_poison_gas"
      ],
      "physDamageReductionRate": 0.05
    },
    "synthesizedFrom": [
      "TL51004",
      "TL52003"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL51004",
          "TL52003"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54002",
    "canonicalId": "TL54002",
    "legacyId": "t_synth_crouching_dragon",
    "name": "臥龍",
    "description": "SPR +3, INT +1，單次行動占用 AG 達 25 以上時傷害與支援成效 +12%；場上存在沼澤或毒霧環境標記時受到物理傷害減免 8%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "SPR": 3,
        "INT": 1
      },
      "heavyAgActionPotencyBonusRate": 0.12,
      "favoredEnvironmentKeys": [
        "env_muddy_swamp",
        "env_poison_gas"
      ],
      "penalty": "占用 AG 低於 15 的快速技能成效降低 8%",
      "physDamageReductionRate": 0.08
    },
    "synthesizedFrom": [
      "TL54001",
      "TL52002",
      "TL03006"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL54001",
          "TL52002",
          "TL03006"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54003",
    "canonicalId": "TL54003",
    "legacyId": "t_synth_wyrmblood",
    "name": "逆鱗",
    "description": "VIT +2, STR +2，承受暴擊傷害降低 25%，且每次承受敵方攻擊後，下一次應對步傷害成效 +8%（上限 +16%）",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "VIT": 2,
        "STR": 2
      },
      "critDamageTakenReductionRate": 0.25,
      "retaliationCounterBonusRate": 0.08,
      "penalty": "支援步技能 AG 消耗 +8%"
    },
    "synthesizedFrom": [
      "TL51002",
      "TL02003",
      "TL02001"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL51002",
          "TL02003",
          "TL02001"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54004",
    "canonicalId": "TL54004",
    "legacyId": "t_synth_draconic_reversion",
    "name": "化蛟",
    "description": "VIT +3, SPR +2，SPR 額外獲得純配點 VIT（不含裝備與其他效果）的 8%，承受暴擊傷害降低 30%，但閃避率降低 6%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "VIT": 3,
        "SPR": 2
      },
      "sprFromVitRatio": 0.08,
      "critDamageTakenReductionRate": 0.3,
      "penalty": "閃避率降低 6%"
    },
    "synthesizedFrom": [
      "TL54003",
      "TL52001",
      "TL03003"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL54003",
          "TL52001",
          "TL03003"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54005",
    "canonicalId": "TL54005",
    "legacyId": "t_synth_witch_doctor",
    "name": "巫醫",
    "description": "SPR +2, INT +2，造成魔法傷害時使目標傷害降低 6%，並為自身恢復相當於此次技能耗魔 10% 的 HP，支援成效 +8%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "SPR": 2,
        "INT": 2
      },
      "targetDamageReductionOnMagicHitRate": 0.06,
      "mpSpentSelfHealRatio": 0.1,
      "penalty": "近戰物理傷害成效降低 10%",
      "supportPotencyBonusRate": 0.08
    },
    "synthesizedFrom": [
      "TL51005",
      "TL01024",
      "TL02007"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL51005",
          "TL01024",
          "TL02007"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54006",
    "canonicalId": "TL54006",
    "legacyId": "t_synth_bog_witch",
    "name": "沼巫",
    "description": "VIT +1, INT +1，INT 額外獲得純配點 VIT（不含裝備與其他效果）的 6%，魔法傷害成效 +3%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "VIT": 1,
        "INT": 1
      },
      "intFromVitRatio": 0.06,
      "magicDamageBonusRate": 0.03
    },
    "synthesizedFrom": [
      "TL51005",
      "TL51003",
      "TL01004"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL51005",
          "TL51003",
          "TL01004"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54007",
    "canonicalId": "TL54007",
    "legacyId": "t_synth_arch_witch",
    "name": "大巫",
    "description": "INT +2, SPR +2，INT 額外獲得純配點 VIT（不含裝備與其他效果）的 12%，造成魔法傷害時使目標傷害降低 6%，但近戰技能傷害成效降低 10%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "INT": 2,
        "SPR": 2
      },
      "intFromVitRatio": 0.12,
      "targetDamageReductionOnMagicHitRate": 0.06,
      "penalty": "近戰技能傷害成效降低 10%"
    },
    "synthesizedFrom": [
      "TL54006",
      "TL54005",
      "TL02004"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL54006",
          "TL54005",
          "TL02004"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54008",
    "canonicalId": "TL54008",
    "legacyId": "t_synth_black_market",
    "name": "黑市商",
    "description": "LUK +2，委託結算額外獲得 8% 銀幣，黑市買入費用降低 6%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "LUK": 2
      },
      "tradeDiscountRate": 0.06,
      "dailyMailSilverLimitBonusRate": 0.08
    },
    "synthesizedFrom": [
      "TL04002",
      "TL51002",
      "TL02006"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL04002",
          "TL51002",
          "TL02006"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL54009",
    "canonicalId": "TL54009",
    "legacyId": "t_synth_dragon_hoard",
    "name": "守財奴",
    "description": "VIT +1, SPR +2, LUK +1，依據當前持有銀幣數量 N / 100000，物理與魔法防禦成效最高提升 +10%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "VIT": 1,
        "SPR": 2,
        "LUK": 1
      },
      "silverDefenseScalingDenominator": 100000,
      "silverDefenseMaxBonusRate": 0.1,
      "penalty": "單日寄送銀幣上限降低 15%"
    },
    "synthesizedFrom": [
      "TL04002",
      "TL51002",
      "TL01011"
    ],
    "raceConfigs": {
      "swamp_kin": {
        "synthesizedFrom": [
          "TL04002",
          "TL51002",
          "TL01011"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64001",
    "canonicalId": "TL64001",
    "legacyId": "t_synth_medium",
    "name": "靈視之智",
    "description": "INT +2, SPR +1，INT 額外獲得純配點 SPR（不含裝備與其他效果）的 10%，魔法傷害成效 +3%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "INT": 2,
        "SPR": 1
      },
      "intFromSprRatio": 0.1,
      "magicDamageBonusRate": 0.03
    },
    "synthesizedFrom": [
      "TL61009",
      "TL61005"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL61009",
          "TL61005"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64002",
    "canonicalId": "TL64002",
    "legacyId": "t_synth_wild_shaman",
    "name": "巫語者",
    "description": "INT +3, SPR +2，魔法傷害成效 +7%，應對步法術 AG 消耗固定 -4；場上存在濃霧或黑暗環境標記時魔法傷害額外 +4%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "INT": 3,
        "SPR": 2
      },
      "magicDamageBonusRate": 0.07,
      "agCostReduction": 4,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_darkness"
      ],
      "penalty": "物理防禦成效降低 6%"
    },
    "synthesizedFrom": [
      "TL64001",
      "TL62006",
      "TL62012"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL64001",
          "TL62006",
          "TL62012"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64003",
    "canonicalId": "TL64003",
    "legacyId": "t_synth_blood_shaman",
    "name": "蠱手",
    "description": "INT 額外獲得純配點 STR（不含裝備與其他效果）的 4%，近戰傷害降低 8%，魔法傷害增加 4%",
    "unlock": {},
    "modifiers": {
      "intFromStrRatio": 0.04,
      "magicDamageBonusRate": 0.04,
      "penalty": "近戰傷害降低 8%"
    },
    "synthesizedFrom": [
      "TL61010",
      "TL62009",
      "TL61002"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL61010",
          "TL62009",
          "TL61002"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64004",
    "canonicalId": "TL64004",
    "legacyId": "t_synth_blood_oracle",
    "name": "巫身",
    "description": "INT 額外獲得等同於純配點 STR（不含裝備與其他效果）的 8%，魔法傷害成效 +8%，裝備武器基礎白值扣減 30%",
    "unlock": {},
    "modifiers": {
      "intFromStrRatio": 0.08,
      "magicDamageBonusRate": 0.08,
      "penalty": "裝備武器基礎白值扣減 30%",
      "weaponBasePenaltyRate": 0.3
    },
    "synthesizedFrom": [
      "TL64003",
      "TL62004",
      "TL62008"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL64003",
          "TL62004",
          "TL62008"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64005",
    "canonicalId": "TL64005",
    "legacyId": "t_synth_totem_bearer",
    "name": "圖騰柱",
    "description": "SPR +2，支援步 AG 消耗 -5%，支援步恢復成效 +6%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "SPR": 2
      },
      "agCostReduction": 0.05,
      "supportPotencyBonusRate": 0.06
    },
    "synthesizedFrom": [
      "TL61006",
      "TL61012",
      "TL61011"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL61006",
          "TL61012",
          "TL61011"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64006",
    "canonicalId": "TL64006",
    "legacyId": "t_synth_ancestral_priest",
    "name": "先祖祭司",
    "description": "SPR +3, INT +1，支援步恢復成效 +15%，執行支援步時使目標下一次行動傷害成效 +8%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "SPR": 3,
        "INT": 1
      },
      "supportPotencyBonusRate": 0.15,
      "allyNextActionDamageBuffRate": 0.08,
      "penalty": "近戰物理傷害成效降低 8%"
    },
    "synthesizedFrom": [
      "TL64005",
      "TL62005",
      "TL62011"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL64005",
          "TL62005",
          "TL62011"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64007",
    "canonicalId": "TL64007",
    "legacyId": "t_synth_twin_spirits",
    "name": "野性之魂",
    "description": "STR +2, AGI +1, VIT +1，近戰物理傷害成效 +3%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 2,
        "AGI": 1,
        "VIT": 1
      },
      "slashDamageBonusRate": 0.03,
      "bluntDamageBonusRate": 0.03
    },
    "synthesizedFrom": [
      "TL62001",
      "TL62002"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL62001",
          "TL62002"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64008",
    "canonicalId": "TL64008",
    "legacyId": "t_synth_totem_spirit",
    "name": "萬物之靈",
    "description": "全基本素質 (STR, AGI, VIT, INT, DEX, LUK, SPR) 各 +2，全階段行動 AG 消耗降低 4%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 2,
        "AGI": 2,
        "VIT": 2,
        "INT": 2,
        "DEX": 2,
        "LUK": 2,
        "SPR": 2
      },
      "agCostReduction": 0.04,
      "penalty": "隨身消耗品觸發所需的 AG 增加 10%"
    },
    "synthesizedFrom": [
      "TL64007",
      "TL62003",
      "TL61005"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL64007",
          "TL62003",
          "TL61005"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64009",
    "canonicalId": "TL64009",
    "legacyId": "t_synth_night_stalker",
    "name": "夜獵者",
    "description": "AGI +2，免除濃霧、沙暴、黑暗環境標記命中懲罰，斬擊與貫穿傷害 +4%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "AGI": 2
      },
      "slashDamageBonusRate": 0.04,
      "pierceDamageBonusRate": 0.04,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_sandstorm",
        "env_darkness"
      ]
    },
    "synthesizedFrom": [
      "TL62013",
      "TL61016"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL62013",
          "TL61016"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64010",
    "canonicalId": "TL64010",
    "legacyId": "t_synth_alpha_wolf",
    "name": "沙漠之民",
    "description": "STR +2, AGI +2，暴擊率 +4%，對生命值低於 50% 的敵人傷害成效 +8%，在濃霧、沙暴、黑暗環境下應對步 AG 消耗 -6%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 2,
        "AGI": 2
      },
      "critRateBonusRate": 0.04,
      "lowHpTargetDamageBonusRate": 0.08,
      "agCostReduction": 0.06,
      "favoredEnvironmentKeys": [
        "env_fog",
        "env_sandstorm",
        "env_darkness"
      ],
      "penalty": "作業步技能 AG 消耗 +8%"
    },
    "synthesizedFrom": [
      "TL64009",
      "TL62002",
      "TL62014"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL64009",
          "TL62002",
          "TL62014"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64011",
    "canonicalId": "TL64011",
    "legacyId": "t_synth_berserker",
    "name": "狂戰士",
    "description": "STR +3, VIT +1，每損失 10% 生命值近戰傷害成效 +3%（上限 +18%）",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "STR": 3,
        "VIT": 1
      },
      "missingHpDamageScalingRate": 0.03,
      "penalty": "閃避率降低 6%"
    },
    "synthesizedFrom": [
      "TL62001",
      "TL02001",
      "TL01021"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL62001",
          "TL02001",
          "TL01021"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64012",
    "canonicalId": "TL64012",
    "legacyId": "t_synth_party_pet",
    "name": "團寵",
    "description": "AGI +1, LUK +2，承受隊友支援恢復量 +8%，閃避率 +4%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "AGI": 1,
        "LUK": 2
      },
      "receivedSupportHealBonusRate": 0.08,
      "evasionBonusRate": 0.04
    },
    "synthesizedFrom": [
      "TL62007",
      "TL61017"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL62007",
          "TL61017"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL64013",
    "canonicalId": "TL64013",
    "legacyId": "t_synth_mascot",
    "name": "寵兒",
    "description": "AGI +2, LUK +3，承受隊友支援恢復量 +20%，向 NPC 商店買入價格 -4%，閃避率 +8%",
    "unlock": {},
    "modifiers": {
      "attributes": {
        "AGI": 2,
        "LUK": 3
      },
      "receivedSupportHealBonusRate": 0.2,
      "tradeDiscountRate": 0.04,
      "evasionBonusRate": 0.08,
      "penalty": "物理傷害成效降低 10%"
    },
    "synthesizedFrom": [
      "TL64012",
      "TL62015",
      "TL61018"
    ],
    "raceConfigs": {
      "beast_kin": {
        "synthesizedFrom": [
          "TL64012",
          "TL62015",
          "TL61018"
        ]
      }
    },
    "tier": "fusion"
  },
  {
    "id": "TL01027",
    "canonicalId": "TL01027",
    "legacyId": "t_channeling_pass",
    "name": "降靈術",
    "description": "降靈通行證（常駐解放，不佔天賦槽），解鎖降靈術之動物靈融合與侍奉；二階／三階主靈仍須先解鎖至少 1 個非通行證一階／二階天賦。",
    "unlock": {
      "counters": {
        "mp_consumed": 300
      }
    },
    "modifiers": {},
    "tier": 1,
    "isPassivePass": true,
    "races": [
      "beast_kin",
      "swamp_kin"
    ],
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "mp_consumed": 300
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "mp_consumed": 300
          }
        }
      }
    }
  },
  {
    "id": "TL41008",
    "canonicalId": "TL41008",
    "legacyId": "t_halfling_thousand_faces",
    "name": "千面",
    "description": "侏儒千面通行證（常駐解放，不佔天賦槽），解鎖千面五向轉化專精；二階千面專精仍須先解鎖至少 1 個非通行證一階天賦。",
    "unlock": {
      "counters": {
        "attacks_evaded": 30
      }
    },
    "modifiers": {},
    "tier": 1,
    "isPassivePass": true,
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "attacks_evaded": 30
          }
        }
      }
    }
  },
  {
    "id": "TL11005",
    "canonicalId": "TL11005",
    "legacyId": "t_hum_effort_str",
    "name": "力量修練",
    "description": "人類努力家修練（常駐解放，不佔天賦槽），STR 升級所需 EXP 降低 15%。",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 2500
      }
    },
    "modifiers": {
      "expCostReductionRate": {
        "STR": 0.15
      }
    },
    "tier": 1,
    "isPassivePass": true,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 2500
          }
        }
      }
    }
  },
  {
    "id": "TL11006",
    "canonicalId": "TL11006",
    "legacyId": "t_hum_effort_agi",
    "name": "敏捷修練",
    "description": "人類努力家修練（常駐解放，不佔天賦槽），AGI 升級所需 EXP 降低 15%。",
    "unlock": {
      "counters": {
        "attacks_evaded": 25
      }
    },
    "modifiers": {
      "expCostReductionRate": {
        "AGI": 0.15
      }
    },
    "tier": 1,
    "isPassivePass": true,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "attacks_evaded": 25
          }
        }
      }
    }
  },
  {
    "id": "TL11007",
    "canonicalId": "TL11007",
    "legacyId": "t_hum_effort_vit",
    "name": "體質修練",
    "description": "人類努力家修練（常駐解放，不佔天賦槽），VIT 升級所需 EXP 降低 15%。",
    "unlock": {
      "counters": {
        "physical_damage_taken": 3000
      }
    },
    "modifiers": {
      "expCostReductionRate": {
        "VIT": 0.15
      }
    },
    "tier": 1,
    "isPassivePass": true,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 3000
          }
        }
      }
    }
  },
  {
    "id": "TL11008",
    "canonicalId": "TL11008",
    "legacyId": "t_hum_effort_int",
    "name": "智力修練",
    "description": "人類努力家修練（常駐解放，不佔天賦槽），INT 升級所需 EXP 降低 15%。",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 2500
      }
    },
    "modifiers": {
      "expCostReductionRate": {
        "INT": 0.15
      }
    },
    "tier": 1,
    "isPassivePass": true,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 2500
          }
        }
      }
    }
  },
  {
    "id": "TL11009",
    "canonicalId": "TL11009",
    "legacyId": "t_hum_effort_dex",
    "name": "靈巧修練",
    "description": "人類努力家修練（常駐解放，不佔天賦槽），DEX 升級所需 EXP 降低 15%。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 25
      }
    },
    "modifiers": {
      "expCostReductionRate": {
        "DEX": 0.15
      }
    },
    "tier": 1,
    "isPassivePass": true,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 25
          }
        }
      }
    }
  },
  {
    "id": "TL11010",
    "canonicalId": "TL11010",
    "legacyId": "t_hum_effort_luk",
    "name": "幸運修練",
    "description": "人類努力家修練（常駐解放，不佔天賦槽），LUK 升級所需 EXP 降低 15%。",
    "unlock": {
      "counters": {
        "critical_hits_dealt": 25
      }
    },
    "modifiers": {
      "expCostReductionRate": {
        "LUK": 0.15
      }
    },
    "tier": 1,
    "isPassivePass": true,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "critical_hits_dealt": 25
          }
        }
      }
    }
  },
  {
    "id": "TL11011",
    "canonicalId": "TL11011",
    "legacyId": "t_hum_effort_spr",
    "name": "精神修練",
    "description": "人類努力家修練（常駐解放，不佔天賦槽），SPR 升級所需 EXP 降低 15%。",
    "unlock": {
      "counters": {
        "mp_consumed": 300
      }
    },
    "modifiers": {
      "expCostReductionRate": {
        "SPR": 0.15
      }
    },
    "tier": 1,
    "isPassivePass": true,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "mp_consumed": 300
          }
        }
      }
    }
  },
  {
    "id": "TL12003",
    "canonicalId": "TL12003",
    "legacyId": "t_connection_chain",
    "name": "人情鏈",
    "description": "NPC 任務額外報酬 +10%，向 NPC 商店買入價格 -5%。",
    "unlock": {
      "counters": {
        "high_load_commissions_completed": 10
      }
    },
    "modifiers": {
      "npcRewardBonusRate": 0.1,
      "tradeDiscountRate": 0.05
    },
    "tier": 2,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "high_load_commissions_completed": 10
          }
        }
      }
    }
  },
  {
    "id": "TL12004",
    "canonicalId": "TL12004",
    "legacyId": "t_merchant_tongue",
    "name": "商賈之舌",
    "description": "賣出素材價格 +10%，系統各項機制費用降低 8%。",
    "unlock": {
      "counters": {
        "regular_items_bought": 25
      }
    },
    "modifiers": {
      "sellingPriceBonusRate": 0.1,
      "tradeDiscountRate": 0.08
    },
    "tier": 2,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "regular_items_bought": 25
          }
        }
      }
    }
  },
  {
    "id": "TL11012",
    "canonicalId": "TL11012",
    "legacyId": "t_serendipity_1",
    "name": "奇遇引路",
    "description": "冒險途中隨機事件觸發機率提高 15%。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 30
      }
    },
    "modifiers": {
      "randomEventRateBonus": 0.15
    },
    "tier": 1,
    "race": "human",
    "raceConfigs": {
      "human": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 30
          }
        }
      }
    }
  },
  {
    "id": "TL21008",
    "canonicalId": "TL21008",
    "legacyId": "t_hl_power_beauty",
    "name": "力之美",
    "description": "AGI 額外獲得等同於純配點 STR（不含裝備與其他效果）的 8%。與體技心互斥。",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 4500
      }
    },
    "modifiers": {
      "agiFromStrRatio": 0.08
    },
    "tier": 1,
    "exclusiveGroup": "highlander_conversion",
    "race": "highlander",
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 4500
          }
        }
      }
    }
  },
  {
    "id": "TL21009",
    "canonicalId": "TL21009",
    "legacyId": "t_hl_body_technique_mind",
    "name": "體技心",
    "description": "INT 額外獲得等同於純配點 VIT（不含裝備與其他效果）的 8%。與力之美互斥。",
    "unlock": {
      "counters": {
        "physical_damage_taken": 4500
      }
    },
    "modifiers": {
      "intFromVitRatio": 0.08
    },
    "tier": 1,
    "exclusiveGroup": "highlander_conversion",
    "race": "highlander",
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 4500
          }
        }
      }
    }
  },
  {
    "id": "TL01028",
    "canonicalId": "TL01028",
    "legacyId": "t_high_ag_burst_1",
    "name": "逆境爆發",
    "description": "當前行動量佔用達 70% 以上時，技能 AG 消耗減少 15%。",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 20
      }
    },
    "modifiers": {
      "highAgCostReductionRate": 0.15
    },
    "tier": 1,
    "races": [
      "highlander",
      "beast_kin"
    ],
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 20
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 15
          }
        }
      }
    }
  },
  {
    "id": "TL02025",
    "canonicalId": "TL02025",
    "legacyId": "t_high_ag_burst_2",
    "name": "逆境爆發 II",
    "description": "當前行動量佔用達 70% 以上時，技能 AG 消耗減少 25%。",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 40
      }
    },
    "modifiers": {
      "highAgCostReductionRate": 0.25
    },
    "tier": 2,
    "races": [
      "highlander",
      "beast_kin"
    ],
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 40
          }
        }
      },
      "beast_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 35
          }
        }
      }
    }
  },
  {
    "id": "TL21010",
    "canonicalId": "TL21010",
    "legacyId": "t_low_hp_grit_1",
    "name": "堅毅瀕死",
    "description": "當生命值低於 30% 時，技能 AG 消耗減少 20%。",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 15
      }
    },
    "modifiers": {
      "lowHpAgCostReductionRate": 0.2
    },
    "tier": 1,
    "race": "highlander",
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 15
          }
        }
      }
    }
  },
  {
    "id": "TL01029",
    "canonicalId": "TL01029",
    "legacyId": "t_equipment_train_1",
    "name": "防具修練",
    "description": "裝備防具提供的物理防禦 DEF 折算加成 +6%。",
    "unlock": {
      "counters": {
        "physical_damage_taken": 3500
      }
    },
    "modifiers": {
      "equipmentTrainingPhysDefBonus": 0.06
    },
    "tier": 1,
    "races": [
      "highlander",
      "swamp_kin"
    ],
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 3500
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 3500
          }
        }
      }
    }
  },
  {
    "id": "TL02026",
    "canonicalId": "TL02026",
    "legacyId": "t_equipment_train_2",
    "name": "防具修練 II",
    "description": "裝備防具提供的物理防禦 DEF 折算加成 +12%。",
    "unlock": {
      "counters": {
        "physical_damage_taken": 7000
      }
    },
    "modifiers": {
      "equipmentTrainingPhysDefBonus": 0.12
    },
    "tier": 2,
    "races": [
      "highlander",
      "swamp_kin"
    ],
    "raceConfigs": {
      "highlander": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 7000
          }
        }
      },
      "swamp_kin": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 7000
          }
        }
      }
    }
  },
  {
    "id": "TL31009",
    "canonicalId": "TL31009",
    "legacyId": "t_half_elf_body_research",
    "name": "身體研究",
    "description": "VIT 額外獲得等同於純配點 INT（不含裝備與其他效果）的 10%。與元素親和互斥。",
    "unlock": {
      "counters": {
        "mp_consumed": 400
      }
    },
    "modifiers": {
      "vitFromIntRatio": 0.1
    },
    "tier": 1,
    "exclusiveGroup": "half_elf_specialization",
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "mp_consumed": 400
          }
        }
      }
    }
  },
  {
    "id": "TL32008",
    "canonicalId": "TL32008",
    "legacyId": "t_body_res_str",
    "name": "體格補正-力",
    "description": "STR +2。需先理解身體構造。",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 1500
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 2
      }
    },
    "tier": 2,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 1500
          }
        }
      }
    }
  },
  {
    "id": "TL32009",
    "canonicalId": "TL32009",
    "legacyId": "t_body_res_agi",
    "name": "體格補正-敏",
    "description": "AGI +2。需先理解身體構造。",
    "unlock": {
      "counters": {
        "attacks_evaded": 20
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 2
      }
    },
    "tier": 2,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "attacks_evaded": 20
          }
        }
      }
    }
  },
  {
    "id": "TL32010",
    "canonicalId": "TL32010",
    "legacyId": "t_body_res_vit",
    "name": "體格補正-體",
    "description": "VIT +2。需先理解身體構造。",
    "unlock": {
      "counters": {
        "physical_damage_taken": 2000
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 2
      }
    },
    "tier": 2,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 2000
          }
        }
      }
    }
  },
  {
    "id": "TL32011",
    "canonicalId": "TL32011",
    "legacyId": "t_body_res_dex",
    "name": "體格補正-巧",
    "description": "DEX +2。需先理解身體構造。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 20
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 2
      }
    },
    "tier": 2,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 20
          }
        }
      }
    }
  },
  {
    "id": "TL31010",
    "canonicalId": "TL31010",
    "legacyId": "t_half_elf_elemental_affinity",
    "name": "元素親和",
    "description": "感知自然元素流動，魔法傷害成效 +5%。與身體研究互斥。",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 3500
      }
    },
    "modifiers": {
      "magicDamageBonusRate": 0.05
    },
    "tier": 1,
    "exclusiveGroup": "half_elf_specialization",
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 3500
          }
        }
      }
    }
  },
  {
    "id": "TL32012",
    "canonicalId": "TL32012",
    "legacyId": "t_elem_phys_enchant",
    "name": "元素附魔-刃",
    "description": "物理攻擊附加 8% 元素傷害。",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 2500
      }
    },
    "modifiers": {
      "elementalPhysicalBonusRate": 0.08
    },
    "tier": 2,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 2500
          }
        }
      }
    }
  },
  {
    "id": "TL32013",
    "canonicalId": "TL32013",
    "legacyId": "t_elem_magic_resonance",
    "name": "元素共鳴-法",
    "description": "純魔法元素增傷 +12%。",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 5000
      }
    },
    "modifiers": {
      "elementalMagicBonusRate": 0.12
    },
    "tier": 2,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 5000
          }
        }
      }
    }
  },
  {
    "id": "TL31011",
    "canonicalId": "TL31011",
    "legacyId": "t_keen_hearing",
    "name": "聽風",
    "description": "敏捷 +1，迴避率 +4%。",
    "unlock": {
      "counters": {
        "attacks_evaded": 20
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 1
      },
      "evasionBonusRate": 0.04
    },
    "tier": 1,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "attacks_evaded": 20
          }
        }
      }
    }
  },
  {
    "id": "TL31012",
    "canonicalId": "TL31012",
    "legacyId": "t_keen_eyesight",
    "name": "遠望",
    "description": "靈巧 +1，命中率 +4%。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 20
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 1
      },
      "hitRateBonusRate": 0.04
    },
    "tier": 1,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 20
          }
        }
      }
    }
  },
  {
    "id": "TL31013",
    "canonicalId": "TL31013",
    "legacyId": "t_keen_predict",
    "name": "預判",
    "description": "迴避率 +5%，受到暴擊率降低 5%。",
    "unlock": {
      "counters": {
        "attacks_evaded": 35
      }
    },
    "modifiers": {
      "evasionBonusRate": 0.05,
      "critDamageTakenReductionRate": 0.05
    },
    "tier": 1,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "attacks_evaded": 35
          }
        }
      }
    }
  },
  {
    "id": "TL31014",
    "canonicalId": "TL31014",
    "legacyId": "t_lip_reading",
    "name": "唇語術",
    "description": "詠唱補正 +5%，按比例折抵法術技能 AG 消耗。",
    "unlock": {
      "counters": {
        "mp_consumed": 250
      }
    },
    "modifiers": {
      "castSpeedBonusRate": 0.05
    },
    "tier": 1,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "mp_consumed": 250
          }
        }
      }
    }
  },
  {
    "id": "TL32014",
    "canonicalId": "TL32014",
    "legacyId": "t_ventriloquism",
    "name": "腹語術",
    "description": "詠唱補正 +10%，進一步折抵法術技能 AG 消耗。",
    "unlock": {
      "counters": {
        "mp_consumed": 600
      }
    },
    "modifiers": {
      "castSpeedBonusRate": 0.1
    },
    "tier": 2,
    "race": "half_elf",
    "raceConfigs": {
      "half_elf": {
        "unlock": {
          "counters": {
            "mp_consumed": 600
          }
        }
      }
    }
  },
  {
    "id": "TL42006",
    "canonicalId": "TL42006",
    "legacyId": "t_facet_desperation",
    "name": "千面-孤注",
    "description": "STR 額外獲得等同於純配點 LUK（不含裝備與其他效果）的 10%。千面流派互斥。",
    "unlock": {
      "counters": {
        "critical_hits_dealt": 20
      }
    },
    "modifiers": {
      "strFromLukRatio": 0.1
    },
    "tier": 2,
    "exclusiveGroup": "halfling_facets",
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "critical_hits_dealt": 20
          }
        }
      }
    }
  },
  {
    "id": "TL42007",
    "canonicalId": "TL42007",
    "legacyId": "t_facet_shortcut",
    "name": "千面-捷徑",
    "description": "AGI 額外獲得等同於純配點 LUK（不含裝備與其他效果）的 10%。千面流派互斥。",
    "unlock": {
      "counters": {
        "attacks_evaded": 25
      }
    },
    "modifiers": {
      "agiFromLukRatio": 0.1
    },
    "tier": 2,
    "exclusiveGroup": "halfling_facets",
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "attacks_evaded": 25
          }
        }
      }
    }
  },
  {
    "id": "TL42008",
    "canonicalId": "TL42008",
    "legacyId": "t_facet_coincidence",
    "name": "千面-巧合",
    "description": "DEX 額外獲得等同於純配點 LUK（不含裝備與其他效果）的 10%。千面流派互斥。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 25
      }
    },
    "modifiers": {
      "dexFromLukRatio": 0.1
    },
    "tier": 2,
    "exclusiveGroup": "halfling_facets",
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 25
          }
        }
      }
    }
  },
  {
    "id": "TL42009",
    "canonicalId": "TL42009",
    "legacyId": "t_facet_longevity",
    "name": "千面-福壽",
    "description": "VIT 額外獲得等同於純配點 LUK（不含裝備與其他效果）的 10%（此 VIT 不影響天賦容量槽）。千面流派互斥。",
    "unlock": {
      "counters": {
        "physical_damage_taken": 2500
      }
    },
    "modifiers": {
      "vitFromLukRatio": 0.1
    },
    "tier": 2,
    "exclusiveGroup": "halfling_facets",
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 2500
          }
        }
      }
    }
  },
  {
    "id": "TL42010",
    "canonicalId": "TL42010",
    "legacyId": "t_facet_muse",
    "name": "千面-謬思",
    "description": "INT 額外獲得等同於純配點 LUK（不含裝備與其他效果）的 10%。千面流派互斥。",
    "unlock": {
      "counters": {
        "mp_consumed": 250
      }
    },
    "modifiers": {
      "intFromLukRatio": 0.1
    },
    "tier": 2,
    "exclusiveGroup": "halfling_facets",
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "mp_consumed": 250
          }
        }
      }
    }
  },
  {
    "id": "TL41009",
    "canonicalId": "TL41009",
    "legacyId": "t_trap_disarm_1",
    "name": "拆解機關",
    "description": "解除地城陷阱與機關成功率提高 15%。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 20
      }
    },
    "modifiers": {
      "trapSuccessBonusRate": 0.15
    },
    "tier": 1,
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 20
          }
        }
      }
    }
  },
  {
    "id": "TL41010",
    "canonicalId": "TL41010",
    "legacyId": "t_trap_salvage_1",
    "name": "機關回收",
    "description": "成功處置陷阱時額外掉落機關零件素材機率 +20%。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 30
      }
    },
    "modifiers": {
      "trapMaterialDropBonusRate": 0.2
    },
    "tier": 1,
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 30
          }
        }
      }
    }
  },
  {
    "id": "TL41011",
    "canonicalId": "TL41011",
    "legacyId": "t_trap_ap_1",
    "name": "機關巧取",
    "description": "成功處置陷阱機關時回補 15 點 AG。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 35
      }
    },
    "modifiers": {
      "trapAgRecovery": 15
    },
    "tier": 1,
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 35
          }
        }
      }
    }
  },
  {
    "id": "TL41012",
    "canonicalId": "TL41012",
    "legacyId": "t_pouch_save_1",
    "name": "錦囊 I",
    "description": "使用隨身道具時有 6% 機率不消耗。",
    "unlock": {
      "counters": {
        "regular_items_bought": 15
      }
    },
    "modifiers": {
      "itemPreserveChance": 0.06
    },
    "tier": 1,
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "regular_items_bought": 15
          }
        }
      }
    }
  },
  {
    "id": "TL42011",
    "canonicalId": "TL42011",
    "legacyId": "t_pouch_save_2",
    "name": "錦囊 II",
    "description": "使用隨身道具時有 12% 機率不消耗。",
    "unlock": {
      "counters": {
        "regular_items_bought": 35
      }
    },
    "modifiers": {
      "itemPreserveChance": 0.12
    },
    "tier": 2,
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "unlock": {
          "counters": {
            "regular_items_bought": 35
          }
        }
      }
    }
  },
  {
    "id": "TL44008",
    "canonicalId": "TL44008",
    "legacyId": "t_synth_lucky_star",
    "name": "福星",
    "description": "全隊共享氣運，暴擊率 +5%，探索素材掉落率 +6%。",
    "unlock": {},
    "modifiers": {
      "critRateBonusRate": 0.05,
      "natureGatheringBonusRate": 0.06
    },
    "tier": "fusion",
    "synthesizedFrom": [
      "TL41001",
      "TL02006"
    ],
    "race": "halfling",
    "raceConfigs": {
      "halfling": {
        "synthesizedFrom": [
          "TL41001",
          "TL02006"
        ]
      }
    }
  },
  {
    "id": "TL51006",
    "canonicalId": "TL51006",
    "legacyId": "t_rear_support_1",
    "name": "殿軍策應",
    "description": "支援步作為隊伍最後行動時，支援成效提升 15%。",
    "unlock": {
      "counters": {
        "support_actions_executed": 25
      }
    },
    "modifiers": {
      "supportLastActionBonusRate": 0.15
    },
    "tier": 1,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "support_actions_executed": 25
          }
        }
      }
    }
  },
  {
    "id": "TL52005",
    "canonicalId": "TL52005",
    "legacyId": "t_rear_support_2",
    "name": "殿軍策應 II",
    "description": "支援步作為隊伍最後行動時，支援成效提升 25%。",
    "unlock": {
      "counters": {
        "support_actions_executed": 50
      }
    },
    "modifiers": {
      "supportLastActionBonusRate": 0.25
    },
    "tier": 2,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "support_actions_executed": 50
          }
        }
      }
    }
  },
  {
    "id": "TL51007",
    "canonicalId": "TL51007",
    "legacyId": "t_counter_exploit_1",
    "name": "趁虛而入",
    "description": "應對步攻擊本輪已受擊之敵人時，命中率補正 +15%。",
    "unlock": {
      "counters": {
        "monsters_defeated_physical": 25
      }
    },
    "modifiers": {
      "counterHitMarkedBonusRate": 0.15
    },
    "tier": 1,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 25
          }
        }
      }
    }
  },
  {
    "id": "TL52006",
    "canonicalId": "TL52006",
    "legacyId": "t_counter_exploit_2",
    "name": "趁虛而入 II",
    "description": "應對步攻擊本輪已受擊之敵人時，命中率補正 +25%。",
    "unlock": {
      "counters": {
        "monsters_defeated_physical": 50
      }
    },
    "modifiers": {
      "counterHitMarkedBonusRate": 0.25
    },
    "tier": 2,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 50
          }
        }
      }
    }
  },
  {
    "id": "TL51008",
    "canonicalId": "TL51008",
    "legacyId": "t_work_harvest_1",
    "name": "壓軸收割",
    "description": "作業步作為隊伍最後行動時，素材額外掉落率 +15%。",
    "unlock": {
      "counters": {
        "corpse_remnants_harvested": 20
      }
    },
    "modifiers": {
      "workLastActionDropBonusRate": 0.15
    },
    "tier": 1,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 20
          }
        }
      }
    }
  },
  {
    "id": "TL52007",
    "canonicalId": "TL52007",
    "legacyId": "t_work_harvest_2",
    "name": "壓軸收割 II",
    "description": "作業步作為隊伍最後行動時，素材額外掉落率 +25%。",
    "unlock": {
      "counters": {
        "corpse_remnants_harvested": 45
      }
    },
    "modifiers": {
      "workLastActionDropBonusRate": 0.25
    },
    "tier": 2,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "corpse_remnants_harvested": 45
          }
        }
      }
    }
  },
  {
    "id": "TL51009",
    "canonicalId": "TL51009",
    "legacyId": "t_status_symbiosis_1",
    "name": "毒瘡共生",
    "description": "自身帶有負面狀態時，每回合回補 HP/MP 3%，行動量上限 +5。",
    "unlock": {
      "counters": {
        "environment_tokens_resolved": 15
      }
    },
    "modifiers": {
      "statusAilmentRegenBonusRate": 0.03
    },
    "tier": 1,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 15
          }
        }
      }
    }
  },
  {
    "id": "TL52008",
    "canonicalId": "TL52008",
    "legacyId": "t_status_symbiosis_2",
    "name": "毒瘡共生 II",
    "description": "自身帶有負面狀態時，每回合回補 HP/MP 6%，行動量上限 +10。",
    "unlock": {
      "counters": {
        "environment_tokens_resolved": 35
      }
    },
    "modifiers": {
      "statusAilmentRegenBonusRate": 0.06
    },
    "tier": 2,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 35
          }
        }
      }
    }
  },
  {
    "id": "TL51010",
    "canonicalId": "TL51010",
    "legacyId": "t_status_reflect_1",
    "name": "鏡鱗反傷",
    "description": "承受敵方負面狀態時，有 20% 機率將該狀態反射給施加者。",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 25
      }
    },
    "modifiers": {
      "statusAilmentReflectRate": 0.2
    },
    "tier": 1,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 25
          }
        }
      }
    }
  },
  {
    "id": "TL51011",
    "canonicalId": "TL51011",
    "legacyId": "t_spirit_tortoise",
    "name": "烏龜",
    "description": "物理防禦 DEF 折算成效 +8%。",
    "unlock": {
      "counters": {
        "physical_damage_taken": 3000
      }
    },
    "modifiers": {
      "equipmentTrainingPhysDefBonus": 0.08
    },
    "tier": 1,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 3000
          }
        }
      }
    }
  },
  {
    "id": "TL52009",
    "canonicalId": "TL52009",
    "legacyId": "t_spirit_crocodile",
    "name": "巨鱷",
    "description": "近戰物理傷害成效 +10%。",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 4000
      }
    },
    "modifiers": {
      "slashDamageBonusRate": 0.05,
      "bluntDamageBonusRate": 0.05
    },
    "tier": 2,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 4000
          }
        }
      }
    }
  },
  {
    "id": "TL53001",
    "canonicalId": "TL53001",
    "legacyId": "t_spirit_ancient_dragon",
    "name": "古龍",
    "description": "以物理防禦力 DEF 的 15% 加算物理傷害。",
    "unlock": {
      "counters": {
        "physical_damage_dealt": 8000
      }
    },
    "modifiers": {
      "defToPhysDamageRatio": 0.15
    },
    "tier": 3,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "physical_damage_dealt": 8000
          }
        }
      }
    }
  },
  {
    "id": "TL51012",
    "canonicalId": "TL51012",
    "legacyId": "t_spirit_poison_frog",
    "name": "毒蛙",
    "description": "毒屬性抗性 +100%，一般近戰攻擊附加毒屬性。",
    "unlock": {
      "counters": {
        "environment_tokens_resolved": 20
      }
    },
    "modifiers": {
      "coldImmunity": true
    },
    "tier": 1,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "environment_tokens_resolved": 20
          }
        }
      }
    }
  },
  {
    "id": "TL51013",
    "canonicalId": "TL51013",
    "legacyId": "t_spirit_lizard",
    "name": "蜥蜴",
    "description": "AGI +2，補足沼地泥行敏捷短板。",
    "unlock": {
      "counters": {
        "attacks_evaded": 20
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 2
      }
    },
    "tier": 1,
    "race": "swamp_kin",
    "raceConfigs": {
      "swamp_kin": {
        "unlock": {
          "counters": {
            "attacks_evaded": 20
          }
        }
      }
    }
  },
  {
    "id": "TL61019",
    "canonicalId": "TL61019",
    "legacyId": "t_spirit_falcon",
    "name": "獵鷹",
    "description": "DEX +1，命中率 +3%。猛禽主靈，與群狼、巨獸、靈狐互斥。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 15
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 1
      },
      "hitRateBonusRate": 0.03
    },
    "tier": 1,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 15
          }
        }
      }
    }
  },
  {
    "id": "TL62016",
    "canonicalId": "TL62016",
    "legacyId": "t_spirit_peregrine",
    "name": "蒼隼",
    "description": "DEX +2，命中率 +6%，暴擊率 +3%。猛禽主靈，與群狼、巨獸、靈狐互斥。",
    "unlock": {
      "counters": {
        "blank_tokens_scouted": 35
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 2
      },
      "hitRateBonusRate": 0.06,
      "critRateBonusRate": 0.03
    },
    "tier": 2,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "blank_tokens_scouted": 35
          }
        }
      }
    }
  },
  {
    "id": "TL63001",
    "canonicalId": "TL63001",
    "legacyId": "t_spirit_thunderbird",
    "name": "雷鳥",
    "description": "DEX +3, AGI +1，命中率 +10%，暴擊率 +6%，技能 AG 消耗 -1。猛禽主靈，與群狼、巨獸、靈狐互斥。",
    "unlock": {
      "counters": {
        "critical_hits_dealt": 40
      }
    },
    "modifiers": {
      "attributes": {
        "DEX": 3,
        "AGI": 1
      },
      "hitRateBonusRate": 0.1,
      "critRateBonusRate": 0.06,
      "agCostReduction": 1
    },
    "tier": 3,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "critical_hits_dealt": 40
          }
        }
      }
    }
  },
  {
    "id": "TL61020",
    "canonicalId": "TL61020",
    "legacyId": "t_spirit_hound",
    "name": "猛犬",
    "description": "AGI +1，近戰物理傷害 +3%。群狼主靈，與猛禽、巨獸、靈狐互斥。",
    "unlock": {
      "counters": {
        "monsters_defeated_physical": 20
      }
    },
    "modifiers": {
      "attributes": {
        "AGI": 1
      },
      "slashDamageBonusRate": 0.03
    },
    "tier": 1,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 20
          }
        }
      }
    }
  },
  {
    "id": "TL62017",
    "canonicalId": "TL62017",
    "legacyId": "t_spirit_wolf_pack",
    "name": "群狼",
    "description": "STR +1, AGI +1，近戰物理傷害 +6%，命中率 +3%。群狼主靈，與猛禽、巨獸、靈狐互斥。",
    "unlock": {
      "counters": {
        "monsters_defeated_physical": 45
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 1,
        "AGI": 1
      },
      "slashDamageBonusRate": 0.06,
      "hitRateBonusRate": 0.03
    },
    "tier": 2,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 45
          }
        }
      }
    }
  },
  {
    "id": "TL63002",
    "canonicalId": "TL63002",
    "legacyId": "t_spirit_fenrir",
    "name": "芬恩",
    "description": "STR +2, AGI +2，近戰物理傷害 +10%，對生命值低於 50% 的敵人傷害 +8%。群狼主靈，與猛禽、巨獸、靈狐互斥。",
    "unlock": {
      "counters": {
        "elite_monsters_slain_melee": 25
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 2,
        "AGI": 2
      },
      "slashDamageBonusRate": 0.1,
      "lowHpTargetDamageBonusRate": 0.08
    },
    "tier": 3,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "elite_monsters_slain_melee": 25
          }
        }
      }
    }
  },
  {
    "id": "TL61021",
    "canonicalId": "TL61021",
    "legacyId": "t_spirit_rhino",
    "name": "犀牛",
    "description": "VIT +1，受到物理傷害減免 3%。巨獸主靈，與猛禽、群狼、靈狐互斥。",
    "unlock": {
      "counters": {
        "physical_damage_taken": 2500
      }
    },
    "modifiers": {
      "attributes": {
        "VIT": 1
      },
      "physDamageReductionRate": 0.03
    },
    "tier": 1,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "physical_damage_taken": 2500
          }
        }
      }
    }
  },
  {
    "id": "TL62018",
    "canonicalId": "TL62018",
    "legacyId": "t_spirit_elephant",
    "name": "巨象",
    "description": "STR +1, VIT +2，受到物理傷害減免 6%。巨獸主靈，與猛禽、群狼、靈狐互斥。",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 25
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 1,
        "VIT": 2
      },
      "physDamageReductionRate": 0.06
    },
    "tier": 2,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 25
          }
        }
      }
    }
  },
  {
    "id": "TL63003",
    "canonicalId": "TL63003",
    "legacyId": "t_spirit_behemoth",
    "name": "貝希",
    "description": "STR +2, VIT +3，受到物理傷害減免 10%，負重上限 +20。巨獸主靈，與猛禽、群狼、靈狐互斥。",
    "unlock": {
      "counters": {
        "heavy_hits_survived": 50
      }
    },
    "modifiers": {
      "attributes": {
        "STR": 2,
        "VIT": 3
      },
      "physDamageReductionRate": 0.1,
      "carryWeightBonus": 20
    },
    "tier": 3,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "heavy_hits_survived": 50
          }
        }
      }
    }
  },
  {
    "id": "TL61022",
    "canonicalId": "TL61022",
    "legacyId": "t_spirit_red_fox",
    "name": "紅狐",
    "description": "INT +1, LUK +1，魔法傷害成效 +3%。靈狐主靈，與猛禽、群狼、巨獸互斥。",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 1500
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 1,
        "LUK": 1
      },
      "magicDamageBonusRate": 0.03
    },
    "tier": 1,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 1500
          }
        }
      }
    }
  },
  {
    "id": "TL62019",
    "canonicalId": "TL62019",
    "legacyId": "t_spirit_snow_fox",
    "name": "雪狐",
    "description": "INT +2, LUK +1，魔法傷害成效 +6%。靈狐主靈，與猛禽、群狼、巨獸互斥。",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 3500
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 2,
        "LUK": 1
      },
      "magicDamageBonusRate": 0.06
    },
    "tier": 2,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 3500
          }
        }
      }
    }
  },
  {
    "id": "TL63004",
    "canonicalId": "TL63004",
    "legacyId": "t_spirit_tamamo",
    "name": "玉藻",
    "description": "INT +3, LUK +2，魔法傷害成效 +10%，受到魔法傷害減免 6%。靈狐主靈，與猛禽、群狼、巨獸互斥。",
    "unlock": {
      "counters": {
        "magic_damage_dealt": 7000
      }
    },
    "modifiers": {
      "attributes": {
        "INT": 3,
        "LUK": 2
      },
      "magicDamageBonusRate": 0.1,
      "targetDamageReductionOnMagicHitRate": 0.06
    },
    "tier": 3,
    "exclusiveGroup": "beast_kin_spirit",
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "magic_damage_dealt": 7000
          }
        }
      }
    }
  },
  {
    "id": "TL61023",
    "canonicalId": "TL61023",
    "legacyId": "t_kill_ag_1",
    "name": "獵殺回補",
    "description": "擊殺目標時回補 15 點 AG，並附加 1 回合命中提升狀態。",
    "unlock": {
      "counters": {
        "monsters_defeated_physical": 30
      }
    },
    "modifiers": {
      "killAgRecovery": 15,
      "killHitRateBuff": true
    },
    "tier": 1,
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "monsters_defeated_physical": 30
          }
        }
      }
    }
  },
  {
    "id": "TL61024",
    "canonicalId": "TL61024",
    "legacyId": "t_light_stride_1",
    "name": "輕靈步伐",
    "description": "負重低於上限 40% 時，DEX +3。",
    "unlock": {
      "counters": {
        "attacks_evaded": 25
      }
    },
    "modifiers": {
      "lowWeightDexBonus": 3
    },
    "tier": 1,
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "attacks_evaded": 25
          }
        }
      }
    }
  },
  {
    "id": "TL61025",
    "canonicalId": "TL61025",
    "legacyId": "t_beast_dodge_1",
    "name": "獸影閃避",
    "description": "以 AGI 的 15% 增加魔法閃避率。",
    "unlock": {
      "counters": {
        "attacks_evaded": 40
      }
    },
    "modifiers": {
      "magicEvasionFromAgiRatio": 0.15
    },
    "tier": 1,
    "race": "beast_kin",
    "raceConfigs": {
      "beast_kin": {
        "unlock": {
          "counters": {
            "attacks_evaded": 40
          }
        }
      }
    }
  },
  {
    "id": "TL01098",
    "canonicalId": "TL01098",
    "legacyId": "t_tactics_1",
    "name": "戰術心智 I",
    "description": "常駐解放（不佔天賦槽），主動技能槽上限 +1。",
    "unlock": {
      "counters": {
        "skills_triggered": 20
      }
    },
    "modifiers": {
      "extraSkillSlots": 1
    },
    "tier": 1,
    "isPassivePass": true,
    "races": [
      "human",
      "highlander",
      "half_elf",
      "halfling",
      "swamp_kin",
      "beast_kin"
    ]
  },
  {
    "id": "TL02098",
    "canonicalId": "TL02098",
    "legacyId": "t_tactics_2",
    "name": "戰術心智 II",
    "description": "常駐解放（不佔天賦槽），需先解鎖戰術心智 I，主動技能槽上限再 +1。",
    "unlock": {
      "counters": {
        "skills_triggered": 60
      }
    },
    "modifiers": {
      "extraSkillSlots": 1
    },
    "tier": 2,
    "isPassivePass": true,
    "races": [
      "human",
      "highlander",
      "half_elf",
      "halfling",
      "swamp_kin",
      "beast_kin"
    ]
  }
];

export const TALENTS_BY_ID: ReadonlyMap<string, MasterTalent> = (() => {
  const map = new Map<string, MasterTalent>();
  for (const t of MASTER_TALENTS) {
    map.set(t.id, t);
    if (t.canonicalId) map.set(t.canonicalId, t);
    if (t.legacyId) map.set(t.legacyId, t);
  }
  return map;
})();

export function getTalentsByRace(race: RaceType | string): readonly MasterTalent[] {
  const key = race as RaceType;
  return MASTER_TALENTS
    .filter(t => t.race === key || t.races?.includes(key) || Boolean(t.raceConfigs?.[key]))
    .map(t => {
      const cfg = t.raceConfigs?.[key];
      return {
        ...t,
        race: key,
        unlock: cfg?.unlock ?? t.unlock,
        synthesizedFrom: cfg?.synthesizedFrom ?? t.synthesizedFrom
      };
    });
}
