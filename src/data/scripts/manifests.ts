import { z } from 'zod';

export interface MasterQuestRelational {
  quest_code: string;
  title: string;
  category: 'MAIN' | 'SIDE' | string;
  prereq_quest_code?: string;
  reward_silver: number;
  reward_reputation: number;
  reward_exp: number;
  script_file_path: string;
}

export interface MasterIncidentRelational {
  incident_code: string;
  title: string;
  archetype: 'AMBUSH' | 'DISCOVERY' | 'TRAP' | 'DILEMMA' | string;
  base_trigger_weight: number;
  target_region_code: string;
  script_file_path: string;
}

export const QUESTS_SEED: MasterQuestRelational[] = [
  {
    quest_code: 'Q10000',
    title: '序章：甦醒與冒險者初誓',
    category: 'MAIN',
    reward_silver: 500,
    reward_reputation: 5,
    reward_exp: 300,
    script_file_path: 'quests/Q10000.toml',
  },
  {
    quest_code: 'Q10010',
    title: '第一章：沙漠綠洲調查',
    category: 'MAIN',
    prereq_quest_code: 'Q10000',
    reward_silver: 800,
    reward_reputation: 10,
    reward_exp: 600,
    script_file_path: 'quests/Q10010.toml',
  },
  {
    quest_code: 'Q10020',
    title: '第一章：迷霧密林剿滅',
    category: 'MAIN',
    prereq_quest_code: 'Q10000',
    reward_silver: 800,
    reward_reputation: 10,
    reward_exp: 600,
    script_file_path: 'quests/Q10020.toml',
  },
  {
    quest_code: 'Q10030',
    title: '第一章終章：雙線匯流與真相抉擇',
    category: 'MAIN',
    prereq_quest_code: 'Q10010',
    reward_silver: 1200,
    reward_reputation: 20,
    reward_exp: 1000,
    script_file_path: 'quests/Q10030.toml',
  },
  {
    quest_code: 'Q20001',
    title: '支線：暗巷奇刀與皮皮幫',
    category: 'SIDE',
    reward_silver: 300,
    reward_reputation: 3,
    reward_exp: 250,
    script_file_path: 'quests/Q20001.toml',
  },
  {
    quest_code: 'Q20002',
    title: '支線：聖所酒氣與穆姆的祕密',
    category: 'SIDE',
    reward_silver: 250,
    reward_reputation: 4,
    reward_exp: 200,
    script_file_path: 'quests/Q20002.toml',
  },
  {
    quest_code: 'Q20003',
    title: '支線：下城工匠情侶的委託',
    category: 'SIDE',
    reward_silver: 350,
    reward_reputation: 2,
    reward_exp: 220,
    script_file_path: 'quests/Q20003.toml',
  },
  {
    quest_code: 'Q20004',
    title: '支線：鐵匠佛卡的百鍛極限',
    category: 'SIDE',
    reward_silver: 400,
    reward_reputation: 5,
    reward_exp: 300,
    script_file_path: 'quests/Q20004.toml',
  },
  {
    quest_code: 'Q20005',
    title: '支線：老兵凱德拉的獵弓',
    category: 'SIDE',
    reward_silver: 300,
    reward_reputation: 3,
    reward_exp: 240,
    script_file_path: 'quests/Q20005.toml',
  },
];

export const INCIDENTS_SEED: MasterIncidentRelational[] = [
  {
    incident_code: 'E50001',
    title: '狹道密林伏擊',
    archetype: 'AMBUSH',
    base_trigger_weight: 15,
    target_region_code: 'R01001',
    script_file_path: 'incidents/E50001.toml',
  },
  {
    incident_code: 'E50002',
    title: '古舊行商遺骸',
    archetype: 'DISCOVERY',
    base_trigger_weight: 20,
    target_region_code: 'R01001',
    script_file_path: 'incidents/E50002.toml',
  },
  {
    incident_code: 'E50003',
    title: '隱蔽獵獸陷坑',
    archetype: 'TRAP',
    base_trigger_weight: 15,
    target_region_code: 'R01001',
    script_file_path: 'incidents/E50003.toml',
  },
  {
    incident_code: 'E50004',
    title: '迷途負傷冒險者',
    archetype: 'DILEMMA',
    base_trigger_weight: 10,
    target_region_code: 'R01001',
    script_file_path: 'incidents/E50004.toml',
  },
];
