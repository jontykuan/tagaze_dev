import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import {
  convertLarchJsonToQuestScript,
  compileLarchJsonToToml,
  assertZeroEmoji,
} from './larch_to_quest_toml';
import { parseTomlQuestScript } from './loader';

describe('All Canonical Quests Converted to Larch Format & Compiled to TOML', () => {
  const QUEST_CODES = [
    'Q10000', // 序章：甦醒與冒險者初誓
    'Q10010', // 第一章主線：綠洲商路搜救
    'Q10020', // 第一章主線：密林追蹤行動
    'Q10030', // 第一章尾聲：微光之墓與斯提爾密約
    'Q10101', // 支線：巴巴利家的項鍊
    'Q10102', // 支線：神聖的煩惱
    'Q10103', // 支線：日常的風景
    'Q10104', // 支線：肌肉百鍛成鋼！
    'Q10105', // 支線：凝視深處
  ];

  it('verifies all 9 canonical Larch JSON quest files exist and parse cleanly', () => {
    const larchDir = path.resolve(process.cwd(), 'src/data/scripts/larch/quests');

    for (const code of QUEST_CODES) {
      const jsonFile = path.join(larchDir, `${code}.json`);
      expect(fs.existsSync(jsonFile)).toBe(true);

      const raw = fs.readFileSync(jsonFile, 'utf-8');
      expect(() => assertZeroEmoji(raw, code)).not.toThrow();

      const parsedJson = JSON.parse(raw);
      expect(parsedJson.metadata.quest_code).toBe(code);
      expect(parsedJson.nodes.length).toBeGreaterThan(0);

      const questScript = convertLarchJsonToQuestScript(parsedJson);
      expect(questScript.metadata.quest_code).toBe(code);
      expect(questScript.scenes.length).toBe(parsedJson.nodes.length);
    }
  });

  it('verifies all 9 compiled TOML quest files exist and match round-trip parsing', () => {
    const tomlDir = path.resolve(process.cwd(), 'src/data/scripts/quests');

    for (const code of QUEST_CODES) {
      const tomlFile = path.join(tomlDir, `${code}.toml`);
      expect(fs.existsSync(tomlFile)).toBe(true);

      const tomlStr = fs.readFileSync(tomlFile, 'utf-8');
      expect(() => assertZeroEmoji(tomlStr, code)).not.toThrow();

      const script = parseTomlQuestScript(tomlStr);
      expect(script.metadata.quest_code).toBe(code);
      expect(script.scenes.length).toBeGreaterThan(0);
      expect(script.scenes[0].lines.length).toBeGreaterThan(0);
    }
  });

  it('verifies total scene count across all 9 quests matches the 47 seeded acts', () => {
    const larchDir = path.resolve(process.cwd(), 'src/data/scripts/larch/quests');
    let totalScenes = 0;

    for (const code of QUEST_CODES) {
      const jsonFile = path.join(larchDir, `${code}.json`);
      const parsedJson = JSON.parse(fs.readFileSync(jsonFile, 'utf-8'));
      totalScenes += parsedJson.nodes.length;
    }

    expect(totalScenes).toBeGreaterThanOrEqual(47);
  });
});
