import { describe, it, expect } from 'vitest';
import {
  convertLarchJsonToQuestScript,
  compileLarchJsonToToml,
  assertZeroEmoji,
} from './larch_to_quest_toml';
import { parseTomlQuestScript } from './loader';

describe('Larch Visual Authoring to Quest TOML Compiler Pipeline', () => {
  it('successfully converts standard Larch node-choice JSON into canonical QuestScript', () => {
    const larchJson = {
      metadata: {
        quest_code: 'Q10001',
        title: '林間小徑的異動',
        category: 'MAIN',
      },
      nodes: [
        {
          id: 'trail_entry',
          title: '林間入口',
          summary: '抵達安迦羅城外的林間小徑，觀察地面痕跡。',
          lines: [
            { speaker: '加加萊', text: '「前方的灌木叢有被踐踏的痕跡，注意警戒。」' },
            { speaker: '玩家', text: '「明白了，我會跟緊。」' },
          ],
          choices: [
            {
              choice_id: 'scout_left',
              label: '往左側灌木搜尋',
              jump_to_scene: 'left_thicket',
              required_condition: 'vigilance >= 1',
            },
            {
              choice_id: 'charge_forward',
              label: '拔劍直接向前推進',
              jump_to_scene: 'forward_clearing',
            },
          ],
        },
        {
          id: 'left_thicket',
          title: '左側灌木叢',
          lines: [
            { speaker: '加加萊', text: '「幹得好，發現了一處哥布林暗樁。」' },
          ],
          choices: [],
        },
      ],
    };

    const questScript = convertLarchJsonToQuestScript(larchJson);
    expect(questScript.metadata.quest_code).toBe('Q10001');
    expect(questScript.metadata.title).toBe('林間小徑的異動');
    expect(questScript.scenes.length).toBe(2);
    expect(questScript.scenes[0].scene_id).toBe('trail_entry');
    expect(questScript.scenes[0].lines.length).toBe(2);
    expect(questScript.scenes[0].choices.length).toBe(2);
    expect(questScript.scenes[0].choices[0].jump_to_scene).toBe('left_thicket');
    expect(questScript.scenes[0].choices[0].required_condition).toBe('vigilance >= 1');
  });

  it('compiles Larch JSON into valid TOML that parses back cleanly through parseTomlQuestScript', () => {
    const larchJson = {
      metadata: {
        quest_code: 'Q10002',
        title: '暗渠的微光',
        category: 'SIDE',
      },
      nodes: [
        {
          id: 'canal_gate',
          title: '下水道水門',
          lines: [
            { speaker: '貝加', text: '「水門後方的濕氣很重，記得帶上解毒草。」' },
          ],
          choices: [
            {
              choice_id: 'enter_canal',
              label: '推開生鏽的水門',
              jump_to_scene: 'canal_deep',
            },
          ],
        },
      ],
    };

    const tomlStr = compileLarchJsonToToml(larchJson);
    expect(typeof tomlStr).toBe('string');
    expect(tomlStr).toContain('quest_code = "Q10002"');
    expect(tomlStr).toContain('scene_id = "canal_gate"');

    const reparsed = parseTomlQuestScript(tomlStr);
    expect(reparsed.metadata.quest_code).toBe('Q10002');
    expect(reparsed.metadata.category).toBe('SIDE');
    expect(reparsed.scenes[0].lines[0].speaker).toBe('貝加');
  });

  it('strictly rejects Larch content containing Unicode emojis', () => {
    const testEmoji = String.fromCodePoint(0x1F60A);
    const emojiLarchJson = {
      metadata: {
        quest_code: 'Q10003',
        title: '違規測試任務',
      },
      nodes: [
        {
          id: 'emoji_scene',
          lines: [
            { speaker: '希魯魯', text: '早安！' + testEmoji + ' 今天天氣真好！' },
          ],
          choices: [],
        },
      ],
    };

    expect(() => convertLarchJsonToQuestScript(emojiLarchJson)).toThrowError(
      /Zero-Emoji violation/
    );
  });

  it('supports Larch graph format with separate edges array', () => {
    const larchGraphJson = {
      metadata: {
        quest_code: 'Q10004',
        title: '圖形連線委託',
        category: 'MAIN',
      },
      nodes: [
        {
          id: 'crossroad',
          title: '十字路口',
          lines: [{ speaker: '旁白', text: '眼前出現兩條岔路。' }],
        },
        {
          id: 'north_path',
          title: '北路',
          lines: [{ speaker: '旁白', text: '一路向北通往山丘。' }],
        },
      ],
      edges: [
        {
          id: 'edge_go_north',
          from: 'crossroad',
          to: 'north_path',
          label: '沿北路前進',
        },
      ],
    };

    const script = convertLarchJsonToQuestScript(larchGraphJson);
    expect(script.scenes[0].scene_id).toBe('crossroad');
    expect(script.scenes[0].choices.length).toBe(1);
    expect(script.scenes[0].choices[0].choice_id).toBe('edge_go_north');
    expect(script.scenes[0].choices[0].label).toBe('沿北路前進');
    expect(script.scenes[0].choices[0].jump_to_scene).toBe('north_path');
  });
});
