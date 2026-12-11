import { describe, it, expect } from 'vitest';
import { SEEDED_ITEMS, findMasterItem } from './items';

describe('Humanized Items Expansion & Slot Deficit Resolution Test Suite', () => {
  it('innerwear slot (AR06 / 內著) must contain full T0~T3 progression', () => {
    const innerwear = SEEDED_ITEMS.filter(i => i.defaultSlot === '內著');
    expect(innerwear.length).toBeGreaterThanOrEqual(4);

    const t0 = findMasterItem('AR06001');
    expect(t0).toBeDefined();
    expect(t0?.name).toBe('亞麻襯衣');
    expect(t0?.tier).toBe(0);

    const t1 = findMasterItem('AR06101');
    expect(t1).toBeDefined();
    expect(t1?.name).toBe('厚皮背心');
    expect(t1?.tier).toBe(1);

    const t2 = findMasterItem('AR06201');
    expect(t2).toBeDefined();
    expect(t2?.name).toBe('鎖子襯衣');
    expect(t2?.tier).toBe(2);

    const t3 = findMasterItem('AR06301');
    expect(t3).toBeDefined();
    expect(t3?.name).toBe('秘銀襯衣');
    expect(t3?.tier).toBe(3);
  });

  it('footwear slot (AR07 / 足部) must contain full T0~T3 progression', () => {
    const footwear = SEEDED_ITEMS.filter(i => i.defaultSlot === '足部');
    expect(footwear.length).toBeGreaterThanOrEqual(4);

    const t0 = findMasterItem('AR07001');
    expect(t0?.name).toBe('草鞋');

    const t1 = findMasterItem('AR07101');
    expect(t1?.name).toBe('獵戶皮鞋');

    const t2 = findMasterItem('AR07201');
    expect(t2?.name).toBe('鋼頭長靴');

    const t3 = findMasterItem('AR07301');
    expect(t3?.name).toBe('巡林皮靴');
  });

  it('pants slot (AR05 / 下身) must contain T0, T1, T2, T3 items', () => {
    const pants = SEEDED_ITEMS.filter(i => i.defaultSlot === '下身');
    expect(pants.length).toBeGreaterThanOrEqual(3);

    expect(findMasterItem('AR05001')?.name).toBe('粗布褲');
    expect(findMasterItem('AR05101')?.name).toBe('硬皮長褲');
    expect(findMasterItem('AR05201')?.name).toBe('騎士護腿甲');
    expect(findMasterItem('AR05301')?.name).toBe('鋼片戰裙');
  });

  it('offhand slot (AR09 / 副手) must contain arrows, torch, and bell', () => {
    expect(findMasterItem('AR09001')?.name).toBe('木箭');
    expect(findMasterItem('AR09201')?.name).toBe('破甲箭');
    expect(findMasterItem('AR09202')?.name).toBe('淬毒箭');
    expect(findMasterItem('AR09301')?.name).toBe('月光箭');
    expect(findMasterItem('AR09102')?.name).toBe('火把');
    expect(findMasterItem('AR09203')?.name).toBe('銀鈴');
  });

  it('status cleanse and tactical consumables must be seeded properly', () => {
    expect(findMasterItem('CS10001')?.name).toBe('草藥膏');
    expect(findMasterItem('CS11008')?.name).toBe('止血繃帶');
    expect(findMasterItem('CS11009')?.name).toBe('薄荷醒腦液');
    expect(findMasterItem('CS11010')?.name).toBe('明目水');
    expect(findMasterItem('CS11011')?.name).toBe('燙傷膏');
    expect(findMasterItem('CS12001')?.name).toBe('濃縮生命藥劑');
    expect(findMasterItem('CS12002')?.name).toBe('濃縮魔力藥劑');
    expect(findMasterItem('CS91002')?.name).toBe('火折子');
    expect(findMasterItem('CS91003')?.name).toBe('麻繩');
    expect(findMasterItem('CS91004')?.name).toBe('風乾肉條');
    expect(findMasterItem('CS31001')?.name).toBe('捕獸夾');
    expect(findMasterItem('CS31002')?.name).toBe('火油瓶');
  });

  it('strict zero emoji compliance across all newly added items', () => {
    const newCanonicalIds = [
      'AR06001', 'AR06101', 'AR06201', 'AR06301',
      'AR07001', 'AR07101', 'AR07201', 'AR07301',
      'AR05001', 'AR05101', 'AR05301',
      'AR09001', 'AR09201', 'AR09202', 'AR09301', 'AR09102', 'AR09203',
      'CS10001', 'CS11008', 'CS11009', 'CS11010', 'CS11011',
      'CS12001', 'CS12002', 'CS91002', 'CS91003', 'CS91004', 'CS31001', 'CS31002'
    ];

    const emojiRegex = /[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
    for (const cid of newCanonicalIds) {
      const item = findMasterItem(cid);
      expect(item).toBeDefined();
      expect(emojiRegex.test(item!.name)).toBe(false);
      expect(emojiRegex.test(item!.description)).toBe(false);
    }
  });
});
