import { describe, it, expect } from 'vitest';
import { compileNounTemplate } from '../../../../domain/text/nounCompiler';
import { defaultNounRegistry } from '../../../../data/nounDataAggregator';
import { SEEDED_QUEST_ACTS } from '../../../../server/db/gameData';

describe('Story Dialogue Noun Resolution & Canonical Noun Tokens', () => {
  it('resolves canonical noun tokens into correct in-game names without leaking template tags', () => {
    const rawTemplate =
      '請前往 [{{tab:party}}] 看板承接 [{{commission:CM40001}}] 委託，裝備 [{{item:WP01001}}] 與 [{{item:AR04001}}]，並向 {{npc:NP05001}} 回報。';
    const compiled = compileNounTemplate(rawTemplate, defaultNounRegistry);

    expect(compiled.unresolvableTags).toEqual([]);
    expect(compiled.text).toBe(
      '請前往 [隊伍] 看板承接 [緊急緊急！希魯魯大救援！] 委託，裝備 [新兵短劍] 與 [漫遊者長衫]，並向 希魯魯 回報。'
    );
  });

  it('resolves menu navigation subtabs, systems, and items accurately', () => {
    const testCases = [
      {
        input: '打開 [{{tab:menu}}] -> [{{subtab:skill}}] 裝備技能',
        expected: '打開 [選單] -> [技能] 裝備技能',
      },
      {
        input: '打開 [{{tab:menu}}] -> [{{subtab:equip}}] 穿戴裝備',
        expected: '打開 [選單] -> [裝備] 穿戴裝備',
      },
      {
        input: '點擊下方 [{{system:forum}}] 頁籤切換至冒險者論壇',
        expected: '點擊下方 [論壇] 頁籤切換至冒險者論壇',
      },
      {
        input: '這枚 [{{item:IT00001}}] 拿去，急難時捏碎能加速行軍',
        expected: '這枚 [時間水晶] 拿去，急難時捏碎能加速行軍',
      },
      {
        input: '承接特殊委託 [{{commission:CM40305}}]',
        expected: '承接特殊委託 [暗渠穿行護衛]',
      },
    ];

    for (const tc of testCases) {
      const res = compileNounTemplate(tc.input, defaultNounRegistry);
      expect(res.unresolvableTags).toEqual([]);
      expect(res.text).toBe(tc.expected);
    }
  });

  it('verifies that all story act texts and promptTexts compile cleanly with zero unresolvable tags', () => {
    let unresolvables: string[] = [];
    SEEDED_QUEST_ACTS.forEach(act => {
      act.nodes?.forEach(node => {
        if (node.text) {
          const res = compileNounTemplate(node.text, defaultNounRegistry);
          if (res.unresolvableTags.length > 0) {
            unresolvables.push(...res.unresolvableTags.map(t => `${act.id}:${node.nodeOrder}:text -> ${t}`));
          }
        }
        if (node.eventLock?.promptText) {
          const res = compileNounTemplate(node.eventLock.promptText, defaultNounRegistry);
          if (res.unresolvableTags.length > 0) {
            unresolvables.push(...res.unresolvableTags.map(t => `${act.id}:${node.nodeOrder}:prompt -> ${t}`));
          }
        }
      });
    });

    expect(unresolvables).toEqual([]);
  });
});
