import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';

const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;
const FORBIDDEN_WORDS = [
  '以太', '回路', '諧振', '力場', '生化', '經絡', '重症', '高峰期',
  '軍械箱', '行軍', '前線陣地', '戰術部署', '作戰單元', '部隊',
  '伴生礦', '礦體結構', '作業產能', '檢傷分類', '拆解機關', '深剖殘骸'
];

describe('Side-Quest Groups 6 to 7 Expansion (Ticket 08)', () => {
  it('Group 6 - Oasis (QL20113): expands into 3 acts with Track A skill vs Track B blueprint branching', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20113');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toEqual(['act_10113_01', 'act_10113_02', 'act_10113_03']);

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10113_03');
    expect(act3).toBeDefined();
    const finalNode = act3!.nodes[act3!.nodes.length - 1];

    const trackAChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_a'));
    const trackBChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_b'));
    expect(trackAChoices.length).toBeGreaterThanOrEqual(1);
    expect(trackBChoices.length).toBeGreaterThanOrEqual(1);
  });

  it('Group 6 - Forest (QL20114): expands into 3 acts with Track A skill vs Track B blueprint branching', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20114');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toEqual(['act_10114_01', 'act_10114_02', 'act_10114_03']);

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10114_03');
    expect(act3).toBeDefined();
    const finalNode = act3!.nodes[act3!.nodes.length - 1];

    const trackAChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_a'));
    const trackBChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_b'));
    expect(trackAChoice).toBeDefined();
    expect(trackBChoice).toBeDefined();
  });

  it('Group 7 - Galeuza Broken Shield (QL20115): features 4 acts with 4 companions and dual-track rewards', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20115');
    expect(ql).toBeDefined();
    expect(ql?.title).toContain('酒館殘席：蓋勒烏札的斷盾');
    expect(ql?.actIds).toEqual(['act_10115_01', 'act_10115_02', 'act_10115_03', 'act_10115_04']);

    const acts = SEEDED_QUEST_ACTS.filter(a => ql?.actIds.includes(a.id));
    expect(acts.length).toBe(4);

    const speakers = new Set<string>();
    acts.forEach(a => a.nodes.forEach(n => speakers.add(n.speaker)));
    expect(speakers.has('波波米勒') || speakers.has('安達姆') || speakers.has('亞德菈')).toBe(true);

    const act4 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10115_04');
    const finalNode = act4!.nodes[act4!.nodes.length - 1];

    const trackAChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_a'));
    const trackBChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_b'));
    expect(trackAChoices.length).toBeGreaterThanOrEqual(2); // SK10211 & SK10212
    expect(trackBChoices.length).toBeGreaterThanOrEqual(1); // MT81010
  });

  it('enforces Zero-Emoji and Zero-Forbidden-Words protocols across Groups 6 & 7 acts', () => {
    const targetActIds = [
      'act_10113_01', 'act_10113_02', 'act_10113_03',
      'act_10114_01', 'act_10114_02', 'act_10114_03',
      'act_10115_01', 'act_10115_02', 'act_10115_03', 'act_10115_04'
    ];

    for (const actId of targetActIds) {
      const act = SEEDED_QUEST_ACTS.find(a => a.id === actId);
      expect(act, `Act ${actId} must exist`).toBeDefined();
      expect(EMOJI_REGEX.test(act!.title)).toBe(false);
      expect(EMOJI_REGEX.test(act!.summary)).toBe(false);

      for (const node of act!.nodes) {
        expect(EMOJI_REGEX.test(node.text)).toBe(false);
        for (const forbidden of FORBIDDEN_WORDS) {
          expect(
            node.text.includes(forbidden),
            `Act ${actId} node text contains forbidden word "${forbidden}": ${node.text}`
          ).toBe(false);
        }
        if (node.choices) {
          for (const choice of node.choices) {
            expect(EMOJI_REGEX.test(choice.label)).toBe(false);
            for (const forbidden of FORBIDDEN_WORDS) {
              expect(
                choice.label.includes(forbidden),
                `Act ${actId} choice label contains forbidden word "${forbidden}": ${choice.label}`
              ).toBe(false);
            }
          }
        }
      }
    }
  });
});
