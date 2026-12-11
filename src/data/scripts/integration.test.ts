import { describe, it, expect } from 'vitest';
import * as path from 'path';
import {
  loadQuestScriptSync,
  loadIncidentScriptSync,
} from './loader';
import { QUESTS_SEED, INCIDENTS_SEED } from './manifests';

describe('Project Item 2 - Slice 02 Gauntlet: TOML Script Pipeline Integration', () => {
  it('loads and validates canonical Q10000.toml from disk with 6 canonical stages', () => {
    const quest = loadQuestScriptSync('quests/Q10000.toml');
    expect(quest.metadata.quest_code).toBe('Q10000');
    expect(quest.metadata.title).toBe('序章：甦醒與冒險者初誓');
    expect(quest.scenes.length).toBe(6);

    const sceneIds = quest.scenes.map((s) => s.scene_id);
    expect(sceneIds).toEqual(['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10000_03', 'act_10000_04', 'act_10000_05']);

    // Act 00: Awakening in infirmary
    const act00 = quest.scenes[0];
    expect(act00.title).toBe('第零節：甦醒');
    expect(act00.lines.some((l) => l.speaker === '希魯魯')).toBe(true);
    expect(act00.lines.some((l) => l.speaker === '貝加')).toBe(true);
    expect(act00.choices[0].jump_to_scene).toBe('act_10000_01');

    // Act 01: Guild call
    const act01 = quest.scenes[1];
    expect(act01.lines.some((l) => l.speaker === '巴尼')).toBe(true);
    expect(act01.choices[0].jump_to_scene).toBe('act_10000_02');

    // Act 02: Guildmaster Totoro
    const act02 = quest.scenes[2];
    expect(act02.lines.some((l) => l.speaker === '多多羅')).toBe(true);
    expect(act02.choices[0].jump_to_scene).toBe('act_10000_03');

    // Act 03: Blacksmith Foca & gear
    const act03 = quest.scenes[3];
    expect(act03.lines.some((l) => l.speaker === '佛卡')).toBe(true);
    expect(act03.choices[0].jump_to_scene).toBe('act_10000_04');

    // Act 04: Training ground Instructor Lemei & skill awakening
    const act04 = quest.scenes[4];
    expect(act04.lines.some((l) => l.speaker === '樂美')).toBe(true);
    expect(act04.choices.some((c) => c.action_value === 'SK10101')).toBe(true);
    expect(act04.choices.some((c) => c.action_value === 'SK10401')).toBe(true);

    // Act 05: Alchemy shop Teyna & forum unlock
    const act05 = quest.scenes[5];
    expect(act05.lines.some((l) => l.speaker === '泰納')).toBe(true);
  });

  it('loads and validates all static seed incidents from disk', () => {
    for (const incidentSeed of INCIDENTS_SEED) {
      const incident = loadIncidentScriptSync(incidentSeed.script_file_path);
      expect(incident.metadata.incident_code).toBe(incidentSeed.incident_code);
      expect(incident.metadata.archetype).toBe(incidentSeed.archetype);
      expect(incident.choices.length).toBeGreaterThanOrEqual(2);
      for (const choice of incident.choices) {
        expect(['INSERT', 'REPLACE', 'NONE']).toContain(choice.mutation_mode);
        if (choice.mutation_mode === 'INSERT') {
          expect(choice.inserted_phase).toBeDefined();
          expect(choice.inserted_phase?.ticks_count).toBeGreaterThan(0);
        }
      }
    }
  });

  it('verifies manifest reference integrity against existing script files', () => {
    // Q10000 is seeded on disk
    expect(() => loadQuestScriptSync(QUESTS_SEED[0].script_file_path)).not.toThrow();
  });
});
