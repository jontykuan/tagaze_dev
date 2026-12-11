import { describe, it, expect } from 'vitest';
import {
  findMasterItem,
  SEEDED_ITEM_RECORDS,
  SEEDED_ITEM_OCCUPIED_SLOTS,
  SEEDED_ITEM_ATTRIBUTE_MODIFIERS,
  SEEDED_ITEM_SPECIAL_EFFECTS
} from './items';

describe('Specialized Aptitude & Elemental Gear Alignment Test Suite', () => {
  it('correctly declares single-handed elemental & aptitude weapons without dual-handed or daggers', () => {
    // 1. 風語弓
    const windBow = findMasterItem('WP08202') || findMasterItem('WP08202');
    expect(windBow).toBeDefined();
    expect(windBow?.name).toBe('風語弓');
    expect(windBow?.weaponType).toBe('bow');
    expect(windBow?.damageSpectrum?.M).toBe(20);
    expect(windBow?.attributeModifiers?.AGI).toBe(4);

    // 2. 雷槍
    const thunderSpear = findMasterItem('WP04202') || findMasterItem('WP04202');
    expect(thunderSpear).toBeDefined();
    expect(thunderSpear?.name).toBe('雷槍');
    expect(thunderSpear?.weaponType).toBe('spear');
    expect(thunderSpear?.damageSpectrum?.M).toBe(25);
    expect(thunderSpear?.specialEffects).toContain('LIGHTNING_STRIKE');

    // 3. 熔岩斧
    const lavaAxe = findMasterItem('WP06202') || findMasterItem('WP06202');
    expect(lavaAxe).toBeDefined();
    expect(lavaAxe?.name).toBe('熔岩斧');
    expect(lavaAxe?.weaponType).toBe('axe');
    expect(lavaAxe?.damageSpectrum?.M).toBe(20);

    // 4. 大地之錘
    const earthHammer = findMasterItem('WP07202') || findMasterItem('WP07202');
    expect(earthHammer).toBeDefined();
    expect(earthHammer?.name).toBe('大地之錘');
    expect(earthHammer?.weaponType).toBe('hammer');
    expect(earthHammer?.damageSpectrum?.M).toBe(25);

    // 5. 狩獵長槍 (動物系增傷 + 掉肉)
    const huntSpear = findMasterItem('WP04203') || findMasterItem('WP04203');
    expect(huntSpear).toBeDefined();
    expect(huntSpear?.name).toBe('狩獵長槍');
    expect(huntSpear?.specialEffects).toContain('BEAST_DAMAGE_BONUS_20');
    expect(huntSpear?.specialEffects).toContain('BEAST_DROP_MEAT_CHANCE');
  });

  it('correctly configures support-oriented staffs', () => {
    const blessStaff = findMasterItem('WP11102') || findMasterItem('WP11102');
    expect(blessStaff?.name).toBe('祝福短杖');
    expect(blessStaff?.attributeModifiers?.SPR).toBe(2);

    const mercyStaff = findMasterItem('WP11202') || findMasterItem('WP11202');
    expect(mercyStaff?.name).toBe('慈愛手杖');
    expect(mercyStaff?.specialEffects).toContain('CLEANSE_RESTORE_MP');

    const springStaff = findMasterItem('WP11302') || findMasterItem('WP11302');
    expect(springStaff?.name).toBe('聖泉法杖');
    expect(springStaff?.specialEffects).toContain('REGEN_MP_PER_TICK');
  });

  it('correctly configures multi-slot [鎖子甲], [惡徒風衣], [騎士護腿甲], [隕石胸甲], and [殺手斗篷]', () => {
    // 鎖子甲: 上下身連身裝備
    const chainMail = findMasterItem('AR04102') || findMasterItem('AR04102');
    expect(chainMail).toBeDefined();
    expect(chainMail?.name).toBe('鎖子甲');
    expect(chainMail?.occupiesSlots).toEqual(['上身', '下身']);

    // 惡徒風衣: 雙向狀態風險
    const rogueCoat = findMasterItem('AR04202') || findMasterItem('AR04202');
    expect(rogueCoat).toBeDefined();
    expect(rogueCoat?.name).toBe('惡徒風衣');
    expect(rogueCoat?.specialEffects).toContain('THORN_DEBUFF_RISK');
    expect(rogueCoat?.specialEffects).toContain('SELF_DEBUFF_BACKFIRE');

    // 騎士護腿甲
    const knightGreaves = findMasterItem('AR05201') || findMasterItem('AR05201');
    expect(knightGreaves?.name).toBe('騎士護腿甲');
    expect(knightGreaves?.defaultSlot).toBe('下身');

    // 隕石胸甲
    const meteorArmor = findMasterItem('AR04301') || findMasterItem('AR04301');
    expect(meteorArmor?.name).toBe('隕石胸甲');
    expect(meteorArmor?.specialEffects).toContain('FLAT_DAMAGE_REDUCTION_12');

    // 殺手斗篷
    const assassinCloak = findMasterItem('AR04203') || findMasterItem('AR04203');
    expect(assassinCloak?.name).toBe('殺手斗篷');
    expect(assassinCloak?.attributeModifiers?.AGI).toBe(3);
    expect(assassinCloak?.advancedModifiers?.critBonus).toBe(8);
  });

  it('correctly maps headwear to resistances and scout functions across 3 slots', () => {
    const headband = findMasterItem('AR01102');
    expect(headband?.name).toBe('羽飾髮帶');
    expect(headband?.defaultSlot).toBe('頭上');
    expect(headband?.specialEffects).toContain('WIND_RESIST_15');

    const lantern = findMasterItem('AR01201');
    expect(lantern?.name).toBe('頭燈');
    expect(lantern?.defaultSlot).toBe('頭上');
    expect(lantern?.specialEffects).toContain('REVEAL_BLANK_BONUS_15');

    const goggle = findMasterItem('AR02101');
    expect(goggle?.name).toBe('護目鏡');
    expect(goggle?.defaultSlot).toBe('頭中');
    expect(goggle?.specialEffects).toContain('BLIND_RESIST_50');

    const telescope = findMasterItem('AR02201');
    expect(telescope?.name).toBe('望遠鏡');
    expect(telescope?.defaultSlot).toBe('頭中');
    expect(telescope?.advancedModifiers?.hitBonus).toBe(10);

    const veil = findMasterItem('AR03101');
    expect(veil?.name).toBe('輕薄面紗');
    expect(veil?.defaultSlot).toBe('頭下');
    expect(veil?.specialEffects).toContain('SAND_SILENCE_RESIST_40');

    const mask = findMasterItem('AR03201');
    expect(mask?.name).toBe('過濾口罩');
    expect(mask?.defaultSlot).toBe('頭下');
    expect(mask?.specialEffects).toContain('POISON_RESIST_50');
  });

  it('correctly maps accessories to species bane and advanced attributes', () => {
    expect(findMasterItem('AR10201')?.name).toBe('紅寶石耳環');
    expect(findMasterItem('AR10202')?.name).toBe('藍寶石耳環');
    expect(findMasterItem('AR11102')?.name).toBe('獸牙項鍊');
    expect(findMasterItem('AR11201')?.name).toBe('銀十字項鍊');
    expect(findMasterItem('AR12101')?.name).toBe('碎甲指環');
    expect(findMasterItem('AR12201')?.name).toBe('鷹眼指環');
    expect(findMasterItem('AR13101')?.name).toBe('藥草師腰包');
    expect(findMasterItem('AR13201')?.name).toBe('疾風手鐲');

    expect(findMasterItem('AR13101')?.specialEffects).toContain('EXPAND_POUCH_SLOT_1');
  });

  it('verifies 3NF normalized projection for newly seeded items', () => {
    const chainSlots = SEEDED_ITEM_OCCUPIED_SLOTS.filter(s => s.itemId === 'AR04102');
    expect(chainSlots.map(s => s.slotKey)).toEqual(['上身', '下身']);

    const rogueEffects = SEEDED_ITEM_SPECIAL_EFFECTS.filter(e => e.itemId === 'AR04202');
    expect(rogueEffects.map(e => e.effectCode)).toContain('THORN_DEBUFF_RISK');

    const windBowAttr = SEEDED_ITEM_ATTRIBUTE_MODIFIERS.filter(a => a.itemId === 'WP08202');
    expect(windBowAttr.find(a => a.attributeKey === 'AGI')?.modifierValue).toBe(4);

    const record = SEEDED_ITEM_RECORDS.find(r => r.itemId === 'WP08202');
    expect(record?.canonicalId).toBe('WP08202');
  });
});
