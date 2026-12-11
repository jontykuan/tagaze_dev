import { stringify } from 'smol-toml';
import { QuestScript, QuestScriptSchema } from './loader';
import * as fs from 'fs';
import * as path from 'path';

export const EMOJI_REGEX =
  /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}]/u;

export function assertZeroEmoji(text: string, context = 'content'): void {
  if (EMOJI_REGEX.test(text)) {
    throw new Error(
      `[COMPILER_ERROR] Zero-Emoji violation detected in ${context}: Unicode emoji characters are strictly prohibited.`
    );
  }
}

export interface LarchRawLine {
  speaker?: string;
  text?: string;
}

export interface LarchRawChoice {
  choice_id?: string;
  id?: string;
  label?: string;
  text?: string;
  jump_to_scene?: string;
  target?: string;
  action_value?: string;
  required_condition?: string;
}

export interface LarchRawNode {
  id: string;
  title?: string;
  summary?: string;
  speaker?: string;
  text?: string;
  lines?: LarchRawLine[];
  choices?: LarchRawChoice[];
}

export interface LarchRawEdge {
  id?: string;
  from?: string;
  source?: string;
  to?: string;
  target?: string;
  label?: string;
  condition?: string;
  required_condition?: string;
  action?: string;
  action_value?: string;
}

export interface LarchExportData {
  metadata?: {
    quest_code?: string;
    code?: string;
    title?: string;
    category?: 'MAIN' | 'SIDE' | string;
  };
  title?: string;
  quest_code?: string;
  category?: 'MAIN' | 'SIDE' | string;
  nodes: LarchRawNode[];
  edges?: LarchRawEdge[];
}

export function convertLarchJsonToQuestScript(input: unknown): QuestScript {
  const jsonStr = JSON.stringify(input);
  assertZeroEmoji(jsonStr, 'Larch export document');

  const raw = input as LarchExportData;
  const questCode =
    raw.metadata?.quest_code || raw.metadata?.code || raw.quest_code || 'Q99999';
  const title = raw.metadata?.title || raw.title || '未命名任務';
  const category = (raw.metadata?.category || raw.category || 'MAIN') as
    | 'MAIN'
    | 'SIDE';

  // Build edge map by source node ID
  const edgeMap = new Map<string, LarchRawChoice[]>();
  if (Array.isArray(raw.edges)) {
    raw.edges.forEach((edge, idx) => {
      const sourceId = edge.from || edge.source;
      const targetId = edge.to || edge.target;
      if (!sourceId || !targetId) return;

      const choiceList = edgeMap.get(sourceId) || [];
      choiceList.push({
        choice_id: edge.id || `edge_${idx + 1}`,
        label: edge.label || '繼續',
        jump_to_scene: targetId,
        required_condition: edge.condition || edge.required_condition,
        action_value: edge.action || edge.action_value,
      });
      edgeMap.set(sourceId, choiceList);
    });
  }

  const scenes = (raw.nodes || []).map((node) => {
    const sceneId = node.id;
    const lines: Array<{ speaker: string; text: string }> = [];

    if (Array.isArray(node.lines) && node.lines.length > 0) {
      node.lines.forEach((l) => {
        lines.push({
          speaker: l.speaker || '旁白',
          text: l.text || '',
        });
      });
    } else if (node.text) {
      lines.push({
        speaker: node.speaker || '旁白',
        text: node.text,
      });
    }

    const nodeChoices: LarchRawChoice[] = [
      ...(node.choices || []),
      ...(edgeMap.get(sceneId) || []),
    ];

    const choices = nodeChoices.map((c, cIdx) => ({
      choice_id: c.choice_id || c.id || `choice_${cIdx + 1}`,
      label: c.label || c.text || '繼續',
      jump_to_scene: c.jump_to_scene || c.target || undefined,
      required_condition: c.required_condition || undefined,
      action_value: c.action_value || undefined,
    }));

    return {
      scene_id: sceneId,
      title: node.title || undefined,
      summary: node.summary || undefined,
      lines,
      choices,
    };
  });

  const parsed = QuestScriptSchema.parse({
    metadata: {
      quest_code: questCode,
      title,
      category,
    },
    scenes,
  });

  return parsed;
}

export function compileLarchJsonToToml(input: unknown): string {
  const script = convertLarchJsonToQuestScript(input);
  return stringify(script);
}

export function compileLarchFileToToml(
  inputJsonPath: string,
  outputTomlPath?: string
): string {
  const resolvedIn = path.isAbsolute(inputJsonPath)
    ? inputJsonPath
    : path.resolve(process.cwd(), inputJsonPath);

  const content = fs.readFileSync(resolvedIn, 'utf-8');
  const json = JSON.parse(content);
  const toml = compileLarchJsonToToml(json);

  if (outputTomlPath) {
    const resolvedOut = path.isAbsolute(outputTomlPath)
      ? outputTomlPath
      : path.resolve(process.cwd(), outputTomlPath);
    fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
    fs.writeFileSync(resolvedOut, toml, 'utf-8');
  }

  return toml;
}
