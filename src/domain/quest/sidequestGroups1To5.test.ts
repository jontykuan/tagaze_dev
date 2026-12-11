import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';

const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;
const FORBIDDEN_WORDS = [
  '以太', '回路', '諧振', '力場', '生化', '經絡', '重症', '高峰期',
  '軍械箱', '行軍', '前線陣地', '戰術部署', '作戰單元', '部隊',
  '伴生礦', '礦體結構', '作業產能', '檢傷分類', '拆解機關', '深剖殘骸'
];

describe('Side-Quest Groups 1 to 5 Expansion (Ticket 07)', () => {
  it('Group 1 (QL20112): expands into 4 narrative acts with Track A skill vs Track B blueprint branching', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20112');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toEqual(['act_10112_01', 'act_10112_02', 'act_10112_03', 'act_10112_04']);

    const act4 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10112_04');
    expect(act4).toBeDefined();
    const finalNode = act4!.nodes[act4!.nodes.length - 1];
    expect(finalNode.choices).toBeDefined();

    const trackAChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_a') || c.actionValue?.includes('skill'));
    const trackBChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_b') || c.actionValue?.includes('blueprint'));
    expect(trackAChoices.length).toBeGreaterThanOrEqual(1);
    expect(trackBChoices.length).toBeGreaterThanOrEqual(1);
  });

  it('Group 2 (QL20108): expands into 3 acts referencing scout Bluetongue lore with dual-track rewards', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20108');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toEqual(['act_10108_01', 'act_10108_02', 'act_10108_03']);

    const acts = SEEDED_QUEST_ACTS.filter(a => ql?.actIds.includes(a.id));
    expect(acts.length).toBe(3);
    const mentionsBluetongue = acts.some(a => a.nodes.some(n => n.text.includes('藍舌')));
    expect(mentionsBluetongue).toBe(true);

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10108_03');
    const finalNode = act3!.nodes[act3!.nodes.length - 1];
    const trackAChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_a'));
    const trackBChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_b'));
    expect(trackAChoice).toBeDefined();
    expect(trackBChoice).toBeDefined();
  });

  it('Group 3 (QL20109): expands into 3 acts connecting Caregiver, Teyna, and Bega with dual-track rewards', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20109');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toEqual(['act_10109_01', 'act_10109_02', 'act_10109_03']);

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10109_03');
    const finalNode = act3!.nodes[act3!.nodes.length - 1];
    const trackAChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_a'));
    const trackBChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_b'));
    expect(trackAChoice).toBeDefined();
    expect(trackBChoice).toBeDefined();
  });

  it('Group 4 (QL20110): expands into 3 acts for Foreman old mine collapse with dual-track rewards', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20110');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toEqual(['act_10110_01', 'act_10110_02', 'act_10110_03']);

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10110_03');
    const finalNode = act3!.nodes[act3!.nodes.length - 1];
    const trackAChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_a'));
    const trackBChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_b'));
    expect(trackAChoice).toBeDefined();
    expect(trackBChoice).toBeDefined();
  });

  it('Group 5 (QL20111): expands into 3 acts for Attendant and Sister Mumu requiem with dual-track rewards', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20111');
    expect(ql).toBeDefined();
    expect(ql?.actIds).toEqual(['act_10111_01', 'act_10111_02', 'act_10111_03']);

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10111_03');
    const finalNode = act3!.nodes[act3!.nodes.length - 1];
    const trackAChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_a'));
    const trackBChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_b'));
    expect(trackAChoice).toBeDefined();
    expect(trackBChoice).toBeDefined();
  });

  it('enforces Zero-Emoji and Zero-Forbidden-Words protocols across all expanded acts', () => {
    const targetActIds = [
      'act_10112_01', 'act_10112_02', 'act_10112_03', 'act_10112_04',
      'act_10108_01', 'act_10108_02', 'act_10108_03',
      'act_10109_01', 'act_10109_02', 'act_10109_03',
      'act_10110_01', 'act_10110_02', 'act_10110_03',
      'act_10111_01', 'act_10111_02', 'act_10111_03'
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
