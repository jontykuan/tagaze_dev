import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_LINES } from './questLines';
import { SEEDED_QUEST_ACTS } from './storyActs';

describe('Quest Expansion Slices 23, 24, 25', () => {
  it('Slice 23: defines repeatable MH-style sidequests for the 4 action mentors (QL20108 ~ QL20111)', () => {
    const scout = SEEDED_QUEST_LINES.find(q => q.id === 'QL20108');
    const caregiver = SEEDED_QUEST_LINES.find(q => q.id === 'QL20109');
    const foreman = SEEDED_QUEST_LINES.find(q => q.id === 'QL20110');
    const attendant = SEEDED_QUEST_LINES.find(q => q.id === 'QL20111');

    expect(scout?.title).toContain('耳聽八方！荒原的暗影狩獵');
    expect(caregiver?.title).toContain('十萬火急！前哨站繃帶荒');
    expect(foreman?.title).toContain('揮汗如雨！打通坍塌的舊礦坑');
    expect(attendant?.title).toContain('微光不滅！獻給迷途者的安魂曲');

    expect(SEEDED_QUEST_ACTS.some(a => a.id === 'act_10108_01')).toBe(true);
    expect(SEEDED_QUEST_ACTS.some(a => a.id === 'act_10109_01')).toBe(true);
    expect(SEEDED_QUEST_ACTS.some(a => a.id === 'act_10110_01')).toBe(true);
    expect(SEEDED_QUEST_ACTS.some(a => a.id === 'act_10111_01')).toBe(true);
  });

  it('Slice 24: completes Foca hundredfold forging (QL20112) and Kaidra ancient altar (QL20105) with openedFlag branch', () => {
    const focaBreak = SEEDED_QUEST_LINES.find(q => q.id === 'QL20112');
    expect(focaBreak?.title).toContain('鍛藝突破！旱煙與鐵鎚的鳴響');
    expect(SEEDED_QUEST_ACTS.some(a => a.id === 'act_10112_01')).toBe(true);

    const kaidraInquiry = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10105_03');
    const node3 = kaidraInquiry?.nodes.find(n => n.nodeOrder === 3);
    expect(node3?.choices?.some(c => c.actionValue === 'kaidra_choice_opened_note')).toBe(true);
  });

  it('Slice 25: defines Oasis (QL20113) and Qiluya Forest (QL20114) repeatable outpost sidequests', () => {
    const oasis = SEEDED_QUEST_LINES.find(q => q.id === 'QL20113');
    const forest = SEEDED_QUEST_LINES.find(q => q.id === 'QL20114');

    expect(oasis?.title).toContain('沙海暴食！奪回甘泉大作戰');
    expect(forest?.title).toContain('林間鬼影！樹冠哨塔的狩狼令');

    expect(SEEDED_QUEST_ACTS.some(a => a.id === 'act_10113_01')).toBe(true);
    expect(SEEDED_QUEST_ACTS.some(a => a.id === 'act_10114_01')).toBe(true);
  });
});
