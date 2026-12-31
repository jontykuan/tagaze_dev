import { describe, it, expect } from 'vitest';
import { SEEDED_QUEST_LINES } from '../../data/questLines';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import {
  evaluateSymmetricQuestEntry,
  recordPlayerStanceVote,
  tallyWorldStance,
  PlayerStanceVote
} from './worldStanceTallyEngine';

const EMOJI_REGEX = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F1E6}-\u{1F1FF}]/u;
const FORBIDDEN_WORDS = [
  '以太', '回路', '諧振', '力場', '生化', '經絡', '重症', '高峰期',
  '軍械箱', '行軍', '前線陣地', '戰術部署', '作戰單元', '部隊',
  '伴生礦', '礦體結構', '作業產能', '檢傷分類', '拆解機關', '深剖殘骸'
];

describe('Side-Quest Groups 8 to 10 Expansion (Ticket 09)', () => {
  it('Group 8 - Bluetongue Shadow (QL20116): features 3 acts with symmetric entry, stance voting, and dual-track rewards', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20116');
    expect(ql).toBeDefined();
    expect(ql?.title).toContain('藍舌的殘影：斥侯的信條');
    expect(ql?.actIds).toEqual(['act_10116_01', 'act_10116_02', 'act_10116_03', 'act_10116_04']);

    // Symmetric entry perspectives
    expect(evaluateSymmetricQuestEntry(true)).toBe('restoration_entry');
    expect(evaluateSymmetricQuestEntry(false)).toBe('kingdom_entry');

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10116_03');
    const act4 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10116_04');
    expect(act3).toBeDefined();
    expect(act4).toBeDefined();
    const stanceNode = act3!.nodes[0];
    const finalNode = act4!.nodes[act4!.nodes.length - 1];

    const restorationChoice = stanceNode.choices!.find(c => c.actionValue?.includes('stance_restoration'));
    const kingdomChoice = stanceNode.choices!.find(c => c.actionValue?.includes('stance_kingdom'));
    expect(restorationChoice).toBeDefined();
    expect(kingdomChoice).toBeDefined();

    const trackAChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_a'));
    const trackBChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_b'));
    expect(trackAChoices.length).toBeGreaterThanOrEqual(2); // SK10214 & SK60004
    expect(trackBChoices.length).toBeGreaterThanOrEqual(1); // MT81011
  });

  it('Group 9 - Stir Gears (QL20117): features 3 acts with watergate repair, stance voting, and dual-track rewards', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20117');
    expect(ql).toBeDefined();
    expect(ql?.title).toContain('灰燼中的魔導齒輪：斯提爾流亡工匠');
    expect(ql?.actIds).toEqual(['act_10117_01', 'act_10117_02', 'act_10117_03', 'act_10117_04']);

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10117_03');
    const act4 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10117_04');
    expect(act3).toBeDefined();
    expect(act4).toBeDefined();
    const stanceNode = act3!.nodes[0];
    const finalNode = act4!.nodes[act4!.nodes.length - 1];

    const restorationChoice = stanceNode.choices!.find(c => c.actionValue?.includes('stance_restoration'));
    const kingdomChoice = stanceNode.choices!.find(c => c.actionValue?.includes('stance_kingdom'));
    expect(restorationChoice).toBeDefined();
    expect(kingdomChoice).toBeDefined();

    const trackAChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_a'));
    const trackBChoice = finalNode.choices!.find(c => c.actionValue?.includes('track_b'));
    expect(trackAChoice).toBeDefined(); // SK50210
    expect(trackBChoice).toBeDefined(); // MT81012
  });

  it('Group 10 - Ningenheim Embers (QL20118): features 3 acts with grimoire lore, stance voting, and dual-track rewards', () => {
    const ql = SEEDED_QUEST_LINES.find(q => q.id === 'QL20118');
    expect(ql).toBeDefined();
    expect(ql?.title).toContain('魔女的餘燼：寧根海姆的禁書殘頁');
    expect(ql?.actIds).toEqual(['act_10118_01', 'act_10118_02', 'act_10118_03', 'act_10118_04']);

    const act3 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10118_03');
    const act4 = SEEDED_QUEST_ACTS.find(a => a.id === 'act_10118_04');
    expect(act3).toBeDefined();
    expect(act4).toBeDefined();
    const stanceNode = act3!.nodes[0];
    const finalNode = act4!.nodes[act4!.nodes.length - 1];

    const restorationChoice = stanceNode.choices!.find(c => c.actionValue?.includes('stance_restoration'));
    const kingdomChoice = stanceNode.choices!.find(c => c.actionValue?.includes('stance_kingdom'));
    expect(restorationChoice).toBeDefined();
    expect(kingdomChoice).toBeDefined();

    const trackAChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_a'));
    const trackBChoices = finalNode.choices!.filter(c => c.actionValue?.includes('track_b'));
    expect(trackAChoices.length).toBeGreaterThanOrEqual(2); // SK70209 & SK60005
    expect(trackBChoices.length).toBeGreaterThanOrEqual(1); // MT81013
  });

  it('correctly aggregates stance votes across players and determines dominant stance', () => {
    const flags: Record<string, any> = {};
    recordPlayerStanceVote(flags, 'QL20116', 'RESTORATION');
    expect(flags['stance_QL20116']).toBe('RESTORATION');

    const votes: PlayerStanceVote[] = ['RESTORATION', 'RESTORATION', 'KINGDOM'];
    const tally = tallyWorldStance(votes);
    expect(tally.restoration).toBe(2);
    expect(tally.kingdom).toBe(1);
    expect(tally.total).toBe(3);
    expect(tally.dominant).toBe('RESTORATION');
  });

  it('enforces Zero-Emoji and Zero-Forbidden-Words protocols across Groups 8 to 10 acts', () => {
    const targetActIds = [
      'act_10116_01', 'act_10116_02', 'act_10116_03',
      'act_10117_01', 'act_10117_02', 'act_10117_03',
      'act_10118_01', 'act_10118_02', 'act_10118_03'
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
