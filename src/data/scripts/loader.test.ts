import { describe, it, expect } from 'vitest';
import {
  parseTomlQuestScript,
  parseTomlIncidentScript,
  QuestScriptSchema,
  IncidentScriptSchema,
} from './loader';

describe('Project Item 2 - Slice 01 Gauntlet: TOML Script Parser & Schemas', () => {
  it('parses and validates a canonical quest dialogue script TOML', () => {
    const validQuestToml = `
[metadata]
quest_code = "Q10000"
title = "序章：甦醒與冒險者初誓"
category = "MAIN"

[[scenes]]
scene_id = "infirmary_wake"
title = "醫護所甦醒"

[[scenes.lines]]
speaker = "希魯魯"
text = "你終於醒了！傷口感覺如何？"

[[scenes.lines]]
speaker = "玩家"
text = "這裡是……？"

[[scenes.choices]]
choice_id = "ask_situation"
label = "「請問這是哪裡？」"
jump_to_scene = "explain_situation"
`;

    const result = parseTomlQuestScript(validQuestToml);
    expect(result.metadata.quest_code).toBe('Q10000');
    expect(result.scenes.length).toBe(1);
    expect(result.scenes[0].scene_id).toBe('infirmary_wake');
    expect(result.scenes[0].lines.length).toBe(2);
    expect(result.scenes[0].choices.length).toBe(1);
    expect(result.scenes[0].choices[0].jump_to_scene).toBe('explain_situation');
  });

  it('rejects invalid quest TOML missing required metadata', () => {
    const invalidQuestToml = `
[metadata]
title = "缺少 quest_code 的壞資料"

[[scenes]]
scene_id = "scene_01"
`;
    expect(() => parseTomlQuestScript(invalidQuestToml)).toThrow();
  });

  it('parses and validates a canonical incident script TOML with path mutations', () => {
    const validIncidentToml = `
[metadata]
incident_code = "E50001"
title = "狹道密林伏擊"
archetype = "AMBUSH"
target_region_code = "R01001"
base_trigger_weight = 15

[[choices]]
choice_id = "stand_and_fight"
label = "拔劍迎戰，守護車隊！"
required_check_type = "MIGHT"
required_check_value = 12
mutation_mode = "INSERT"

[choices.inserted_phase]
phase_name = "伏擊突破戰"
phase_type = "OBJECTIVE"
ticks_count = 2

[[choices]]
choice_id = "quick_escape"
label = "棄車撤退，保全性命"
mutation_mode = "REPLACE"
`;

    const result = parseTomlIncidentScript(validIncidentToml);
    expect(result.metadata.incident_code).toBe('E50001');
    expect(result.metadata.archetype).toBe('AMBUSH');
    expect(result.choices.length).toBe(2);
    expect(result.choices[0].mutation_mode).toBe('INSERT');
    expect(result.choices[0].inserted_phase?.ticks_count).toBe(2);
    expect(result.choices[1].mutation_mode).toBe('REPLACE');
  });

  it('rejects invalid incident TOML with invalid mutation mode', () => {
    const invalidIncidentToml = `
[metadata]
incident_code = "E50001"
title = "測試"
archetype = "AMBUSH"
target_region_code = "R01001"
base_trigger_weight = 10

[[choices]]
choice_id = "bad_choice"
label = "無效模式"
mutation_mode = "INVALID_MODE"
`;
    expect(() => parseTomlIncidentScript(invalidIncidentToml)).toThrow();
  });
});
