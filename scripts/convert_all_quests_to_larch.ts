import { SEEDED_QUEST_ACTS } from '../src/data/storyActs';
import {
  LarchExportData,
  LarchRawNode,
  LarchRawChoice,
  compileLarchJsonToToml,
  assertZeroEmoji,
} from '../src/data/scripts/larch_to_quest_toml';
import { parseTomlQuestScript } from '../src/data/scripts/loader';
import * as fs from 'fs';
import * as path from 'path';

interface QuestGroupDef {
  quest_code: string;
  title: string;
  category: 'MAIN' | 'SIDE';
  actIds: string[];
}

const QUEST_GROUPS: QuestGroupDef[] = [
  {
    quest_code: 'Q10000',
    title: '序章：甦醒與冒險者初誓',
    category: 'MAIN',
    actIds: [
      'act_10000_00',
      'act_10000_01',
      'act_10000_02',
      'act_10000_03',
      'act_10000_04',
      'act_10000_05',
    ],
  },
  {
    quest_code: 'Q10010',
    title: '第一章主線：綠洲商路搜救',
    category: 'MAIN',
    actIds: [
      'act_10010_01',
      'act_10010_02',
      'act_10010_03',
      'act_10010_04',
      'act_10010_05',
      'act_10010_06',
    ],
  },
  {
    quest_code: 'Q10020',
    title: '第一章主線：密林追蹤行動',
    category: 'MAIN',
    actIds: [
      'act_10020_01',
      'act_10020_02',
      'act_10020_03',
      'act_10020_04',
      'act_10020_05',
      'act_10020_06',
      'act_10020_07',
    ],
  },
  {
    quest_code: 'Q10030',
    title: '第一章尾聲：微光之墓與斯提爾密約',
    category: 'MAIN',
    actIds: [
      'act_10030_01',
      'act_10030_02',
      'act_10030_03a',
      'act_10030_03b',
    ],
  },
  {
    quest_code: 'Q10101',
    title: '支線：巴巴利家的項鍊',
    category: 'SIDE',
    actIds: [
      'act_10101_01',
      'act_10101_02',
      'act_10101_03',
      'act_10101_04',
      'act_10101_05',
      'act_10101_06',
      'act_10101_07',
    ],
  },
  {
    quest_code: 'Q10102',
    title: '支線：神聖的煩惱',
    category: 'SIDE',
    actIds: [
      'act_10102_01',
      'act_10102_02',
      'act_10102_03',
      'act_10102_04',
    ],
  },
  {
    quest_code: 'Q10103',
    title: '支線：日常的風景',
    category: 'SIDE',
    actIds: [
      'act_10103_01',
      'act_10103_02',
      'act_10103_03',
      'act_10103_04',
    ],
  },
  {
    quest_code: 'Q10104',
    title: '支線：肌肉百鍛成鋼！',
    category: 'SIDE',
    actIds: [
      'act_10104_01',
      'act_10104_02',
      'act_10104_03',
      'act_10104_04',
    ],
  },
  {
    quest_code: 'Q10105',
    title: '支線：凝視深處',
    category: 'SIDE',
    actIds: [
      'act_10105_01',
      'act_10105_02',
      'act_10105_03',
      'act_10105_04',
      'act_10105_05',
    ],
  },
];

function buildLarchQuest(group: QuestGroupDef): LarchExportData {
  const actMap = new Map(SEEDED_QUEST_ACTS.map((a) => [a.id, a]));
  const nodes: LarchRawNode[] = [];

  group.actIds.forEach((actId, actIdx) => {
    const act = actMap.get(actId);
    if (!act) {
      throw new Error(`[COMPILER_ERROR] Act not found: ${actId}`);
    }

    const nextActId = group.actIds[actIdx + 1];

    // Collect all lines across nodes in this act
    const lines: Array<{ speaker: string; text: string }> = [];
    const collectedChoices: LarchRawChoice[] = [];

    act.nodes.forEach((n, nIdx) => {
      lines.push({
        speaker: n.speaker || '旁白',
        text: n.text || '',
      });

      if (n.choices && n.choices.length > 0) {
        n.choices.forEach((c, cIdx) => {
          let jumpTo = c.nextActId || nextActId;
          // Custom branch jumps
          if (actId === 'act_10030_02') {
            if (c.actionValue === 'accept_stir_secret') {
              jumpTo = 'act_10030_03a';
            } else {
              jumpTo = 'act_10030_03b';
            }
          }
          collectedChoices.push({
            choice_id: `${actId}_choice_${nIdx + 1}_${cIdx + 1}`,
            label: c.label,
            jump_to_scene: jumpTo || undefined,
            action_value: c.actionValue || undefined,
          });
        });
      }
    });

    // If no explicit choices, provide standard transition choice to next act
    if (collectedChoices.length === 0 && nextActId) {
      const nextAct = actMap.get(nextActId);
      const label = nextAct ? `前往：${nextAct.title.replace(/^[^：]+：/, '')}` : '繼續前進';
      collectedChoices.push({
        choice_id: `to_${nextActId}`,
        label,
        jump_to_scene: nextActId,
      });
    }

    nodes.push({
      id: actId,
      title: act.title,
      summary: act.summary || undefined,
      lines,
      choices: collectedChoices,
    });
  });

  return {
    metadata: {
      quest_code: group.quest_code,
      title: group.title,
      category: group.category,
    },
    nodes,
  };
}

export function convertAllQuests(): void {
  const larchDir = path.resolve(process.cwd(), 'src/data/scripts/larch/quests');
  const tomlDir = path.resolve(process.cwd(), 'src/data/scripts/quests');

  fs.mkdirSync(larchDir, { recursive: true });
  fs.mkdirSync(tomlDir, { recursive: true });

  console.log(`[LARCH_BATCH] 開始轉換 9 大主線與支線任務至 Larch JSON 與 TOML 格式...`);

  for (const group of QUEST_GROUPS) {
    const larchData = buildLarchQuest(group);
    const jsonStr = JSON.stringify(larchData, null, 2);

    // Verify zero emoji
    assertZeroEmoji(jsonStr, `Quest ${group.quest_code}`);

    // Write Larch JSON
    const jsonPath = path.join(larchDir, `${group.quest_code}.json`);
    fs.writeFileSync(jsonPath, jsonStr, 'utf-8');

    // Compile to TOML
    const tomlStr = compileLarchJsonToToml(larchData);
    const tomlPath = path.join(tomlDir, `${group.quest_code}.toml`);
    fs.writeFileSync(tomlPath, tomlStr, 'utf-8');

    // Verify round-trip parsing
    parseTomlQuestScript(tomlStr);

    console.log(
      `[LARCH_BATCH]  [OK] ${group.quest_code} (${group.category}): ${group.title} -> ${larchData.nodes.length} scenes`
    );
  }

  console.log(`[LARCH_BATCH] 全量 9 大任務轉換完成！(100% Validated & Zero-Emoji Clean)`);
}

if (require.main === module) {
  convertAllQuests();
}
