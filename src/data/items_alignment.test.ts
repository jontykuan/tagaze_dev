import { describe, it, expect } from 'vitest';
import { SEEDED_ITEMS, findMasterItem } from './items';

describe('Slice 16: Quest Gear High Thresholds, Blueprint Material & Universal Material Naming', () => {
  it('aligns [形狀奇怪的刀] as a one_handed_sword with all-attribute 99 requirement', () => {
    const knife = findMasterItem('WP02901') || findMasterItem('WP02901');
    expect(knife).toBeDefined();
    expect(knife?.weaponType).toBe('one_handed_sword');
    expect(knife?.defaultSlot).toBe('主手');
    expect(knife?.requirements?.attributes?.STR).toBe(99);
    expect(knife?.requirements?.attributes?.LUK).toBe(99);
  });

  it('renames and aligns [沙漠行者護符], [鴿子胸章], [巨大漢堡排], [補給包], and [野戰肩帶設計圖紙]', () => {
    const amulet = findMasterItem('AR11101') || findMasterItem('AR11101');
    expect(amulet?.name).toBe('沙漠行者護符');
    expect(amulet?.itemType).toBe('ACCESSORY');
    expect(amulet?.defaultSlot).toBe('項鍊');

    const badge = findMasterItem('AR13001') || findMasterItem('AR13001');
    expect(badge?.name).toBe('鴿子胸章');
    expect(badge?.itemType).toBe('ACCESSORY');
    expect(badge?.defaultSlot).toBe('飾品R');

    const burger = findMasterItem('CS22001') || findMasterItem('CS22001');
    expect(burger?.name).toBe('巨大漢堡排');
    expect(burger?.itemType).toBe('CONSUMABLE');
    expect(burger?.specialEffects).toContain('BUFF_STR_TEMP');

    const pack = findMasterItem('CS91001') || findMasterItem('CS91001');
    expect(pack?.name).toBe('補給包');
    expect(pack?.itemType).toBe('CONSUMABLE');

    const blueprint = findMasterItem('MT81001') || findMasterItem('MT81001');
    expect(blueprint?.itemType).toBe('MATERIAL');
  });

  it('deduplicates [黑鐵礦石] and enforces universal species+part naming while preserving [喀喀里希水草]', () => {
    const ironOres = SEEDED_ITEMS.filter(i => i.name === '黑鐵礦石');
    expect(ironOres.length).toBe(1);

    expect(findMasterItem('MT31001')?.name).toBe('狼牙');
    expect(findMasterItem('MT21002')?.name).toBe('堅硬樹皮');
    expect(findMasterItem('MT41001')?.name).toBe('昆蟲外殼');
    expect(findMasterItem('MT41002')?.name).toBe('毒液囊');
    expect(findMasterItem('MT21001')?.name).toBe('原木');
    expect(findMasterItem('MT21003')?.name).toBe('喀喀里希水草');
    expect(findMasterItem('QT91001')?.name).toBe('祈魯雅求救信');
  });
});
