import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../../store/terminalStore';
import { compileNounTemplate } from '../../../../domain/text/nounCompiler';
import { defaultNounRegistry } from '../../../../data/nounDataAggregator';
import { SEEDED_QUEST_ACTS } from '../../../../server/db/gameData';
import { evaluateEventLock } from '../../../../domain/event/eventLock';

describe('Story Dialogue Noun Resolution & Forum Tab Transition Test', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  it('resolves all dialogue template tags into clean in-game terms', () => {
    // Act 03: Equipment領取與穿戴
    const sampleAct03Dialogue = '喏，拿好你的 [{{item:WP01001}}] 和 [{{item:AR04001}}]。快穿上讓人家瞧瞧合不合身！';
    const compiledAct03 = compileNounTemplate(sampleAct03Dialogue, defaultNounRegistry).text;
    expect(compiledAct03).toBe('喏，拿好你的 [新兵短劍] 和 [漫遊者長衫]。快穿上讓人家瞧瞧合不合身！');

    const sampleAct03Prompt = '請前往 [{{tab:menu}}] -> [{{subtab:equip}}] 穿戴 [{{item:WP01001}}] 與 [{{item:AR04001}}]。';
    const compiledAct03Prompt = compileNounTemplate(sampleAct03Prompt, defaultNounRegistry).text;
    expect(compiledAct03Prompt).toBe('請前往 [選單] -> [裝備] 穿戴 [新兵短劍] 與 [漫遊者長衫]。');

    // Act 04: 技能研習與配置
    const sampleAct04Dialogue = '現在打開 [{{tab:menu}}] -> [{{subtab:skill}}]，裝備起來的技能，才能在正確時機發動。';
    const compiledAct04 = compileNounTemplate(sampleAct04Dialogue, defaultNounRegistry).text;
    expect(compiledAct04).toBe('現在打開 [選單] -> [技能]，裝備起來的技能，才能在正確時機發動。');

    const sampleAct04Prompt = '請前往 [{{tab:menu}}] -> [{{subtab:skill}}] 裝備剛學會的戰術技能。';
    const compiledAct04Prompt = compileNounTemplate(sampleAct04Prompt, defaultNounRegistry).text;
    expect(compiledAct04Prompt).toBe('請前往 [選單] -> [技能] 裝備剛學會的戰術技能。');

    // Act 05: 論壇開通
    const sampleAct05Dialogue = '巴巴利商會出資建立的 [{{system:forum}}] 已經開通了你的權限。點選底部的 [{{system:forum}}] 查看最新公告與各看板，閱畢後點選 [{{global_mode:adventure}}] 即可返回繼續啟程。';
    const compiledAct05 = compileNounTemplate(sampleAct05Dialogue, defaultNounRegistry).text;
    expect(compiledAct05).toBe('巴巴利商會出資建立的 [論壇] 已經開通了你的權限。點選底部的 [論壇] 查看最新公告與各看板，閱畢後點選 [冒險] 即可返回繼續啟程。');

    const sampleAct05Prompt = '請點擊下方 [{{system:forum}}] 查看論壇公告與各看板，隨後點選 [{{global_mode:adventure}}] 返回冒險。';
    const compiledAct05Prompt = compileNounTemplate(sampleAct05Prompt, defaultNounRegistry).text;
    expect(compiledAct05Prompt).toBe('請點擊下方 [論壇] 查看論壇公告與各看板，隨後點選 [冒險] 返回冒險。');
  });

  it('seamlessly unlocks and advances Act 05 when switching to forum mode', () => {
    // Set up player at Act 05 node 2 (nodeOrder 3: prompt to open forum)
    terminalStore.setCurrentStoryActId('act_10000_05');
    terminalStore.setStoryNodeIndex(2);

    const act05 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10000_05')!;
    const forumNode = act05.nodes[2];
    expect(forumNode.eventLock).toBeDefined();
    expect(forumNode.eventLock?.condition?.type).toBe('SWITCH_TAB');
    expect(forumNode.eventLock?.condition?.tabName).toBe('forum');

    // Before clicking forum: locked
    let ctx = terminalStore.getBlackboardContext();
    let lockRes = evaluateEventLock(forumNode.eventLock, ctx);
    expect(lockRes.isLocked).toBe(true);
    expect(terminalStore.currentStoryNodeIndex).toBe(2);

    // Player clicks bottom [forum] mode
    terminalStore.setGlobalMode('forum');

    // Verify visitedTabs recorded 'forum'
    expect(terminalStore.visitedTabs['forum']).toBe(true);

    // Verify eventLock is unlocked
    ctx = terminalStore.getBlackboardContext();
    lockRes = evaluateEventLock(forumNode.eventLock, ctx);
    expect(lockRes.isLocked).toBe(false);

    // Verify story node index automatically advanced to node 3 (narrative node)
    expect(terminalStore.currentStoryNodeIndex).toBe(3);

    // Player returns to [adventure] mode
    terminalStore.setGlobalMode('adventure');
    expect(terminalStore.globalMode).toBe('adventure');

    // Verify story remains at node 3 (not locked back)
    expect(terminalStore.currentStoryNodeIndex).toBe(3);
    const lastNode = act05.nodes[3];
    expect(lastNode.speaker).toBe('劇情旁白');
  });
});
