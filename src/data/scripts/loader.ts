import { parse } from 'smol-toml';
import { z } from 'zod';
import * as fs from 'fs';
import * as path from 'path';

export const QuestLineSchema = z.object({
  speaker: z.string(),
  text: z.string(),
});

export const QuestChoiceSchema = z.object({
  choice_id: z.string(),
  label: z.string(),
  jump_to_scene: z.string().optional(),
  action_value: z.string().optional(),
  required_condition: z.string().optional(),
});

export const QuestSceneSchema = z.object({
  scene_id: z.string(),
  title: z.string().optional(),
  summary: z.string().optional(),
  lines: z.array(QuestLineSchema).default([]),
  choices: z.array(QuestChoiceSchema).default([]),
});

export const QuestScriptSchema = z.object({
  metadata: z.object({
    quest_code: z.string(),
    title: z.string(),
    category: z.enum(['MAIN', 'SIDE']).or(z.string()).optional(),
  }),
  scenes: z.array(QuestSceneSchema),
});

export type QuestScript = z.infer<typeof QuestScriptSchema>;

export const IncidentChoiceSchema = z.object({
  choice_id: z.string(),
  label: z.string(),
  required_check_type: z.string().optional(),
  required_check_value: z.number().optional(),
  mutation_mode: z.enum(['INSERT', 'REPLACE', 'NONE']),
  inserted_phase: z
    .object({
      phase_name: z.string(),
      phase_type: z.enum(['MOVE', 'OBJECTIVE']),
      ticks_count: z.number(),
    })
    .optional(),
  replacement_phases: z
    .array(
      z.object({
        phase_name: z.string(),
        phase_type: z.enum(['MOVE', 'OBJECTIVE']),
        ticks_count: z.number(),
      })
    )
    .optional(),
});

export const IncidentScriptSchema = z.object({
  metadata: z.object({
    incident_code: z.string(),
    title: z.string(),
    archetype: z.enum(['AMBUSH', 'DISCOVERY', 'TRAP', 'DILEMMA']),
    target_region_code: z.string(),
    base_trigger_weight: z.number(),
  }),
  choices: z.array(IncidentChoiceSchema),
});

export type IncidentScript = z.infer<typeof IncidentScriptSchema>;

export function parseTomlQuestScript(tomlStr: string): QuestScript {
  const raw = parse(tomlStr);
  return QuestScriptSchema.parse(raw);
}

export function parseTomlIncidentScript(tomlStr: string): IncidentScript {
  const raw = parse(tomlStr);
  return IncidentScriptSchema.parse(raw);
}

export function loadQuestScriptSync(filePath: string): QuestScript {
  const fullPath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), 'src/data/scripts', filePath);
  const content = fs.readFileSync(fullPath, 'utf-8');
  return parseTomlQuestScript(content);
}

export function loadIncidentScriptSync(filePath: string): IncidentScript {
  const fullPath = path.isAbsolute(filePath)
    ? filePath
    : path.resolve(process.cwd(), 'src/data/scripts', filePath);
  const content = fs.readFileSync(fullPath, 'utf-8');
  return parseTomlIncidentScript(content);
}
