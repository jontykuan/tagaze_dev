import { describe, it, expect } from 'vitest';
import {
  getTranslation,
  LOCALIZATION_DATABASE,
  getPrimaryNavigationTabs,
  getMenuNavigationSubTabs,
  getCanonicalMarkLabels
} from './index';

describe('Localization Database Specification', () => {
  it('supports Chinese and English dictionaries with matching keys', () => {
    const zhKeys = Object.keys(LOCALIZATION_DATABASE.zh);
    const enKeys = Object.keys(LOCALIZATION_DATABASE.en);
    expect(zhKeys.length).toBeGreaterThan(0);
    expect(enKeys.length).toBeGreaterThan(0);
    // Every Chinese key has an English translation
    for (const key of zhKeys) {
      expect(LOCALIZATION_DATABASE.en[key]).toBeDefined();
    }
  });

  it('translates navigation tabs dynamically based on locale', () => {
    const zhPrimary = getPrimaryNavigationTabs('zh');
    expect(zhPrimary.find(t => t.key === 'story')?.label).toBe('冒險');
    expect(zhPrimary.find(t => t.key === 'party')?.label).toBe('隊伍');

    const enPrimary = getPrimaryNavigationTabs('en');
    expect(enPrimary.find(t => t.key === 'story')?.label).toBe('Story');
    expect(enPrimary.find(t => t.key === 'party')?.label).toBe('Party');

    const zhSub = getMenuNavigationSubTabs('zh');
    // Verifies [牽絆] -> [社交]
    expect(zhSub.find(t => t.key === 'bound')?.label).toBe('社交');

    const enSub = getMenuNavigationSubTabs('en');
    expect(enSub.find(t => t.key === 'bound')?.label).toBe('Social');
  });

  it('translates canonical marks dynamically based on locale', () => {
    const zhMarks = getCanonicalMarkLabels('zh');
    expect(zhMarks.might).toBe('勇武');
    expect(zhMarks.mercy).toBe('慈愛');

    const enMarks = getCanonicalMarkLabels('en');
    expect(enMarks.might).toBe('Might');
    expect(enMarks.mercy).toBe('Mercy');
  });

  it('falls back to key or default when key is unknown', () => {
    expect(getTranslation('unknown.key.demo', 'zh')).toBe('unknown.key.demo');
  });

  it('translates all 7 regions, 5 commission types, and 5 towns in zh and en without fallback', () => {
    expect(getTranslation('region.ankala_plains.name', 'zh')).toBe('安迦羅平原');
    expect(getTranslation('commissionType.exploration', 'en')).toBe('Exploration');

    const expectedEntries: Array<[string, string, string]> = [
      ['region.ankala_plains.name', '安迦羅平原', 'Ank\'alos Plains'],
      ['region.ankala_sewers.name', '安迦羅暗渠', 'Ank\'alos Sewers'],
      ['region.mist_forest.name', '薄霧森林', 'Mist Forest'],
      ['region.timeyara_desert.name', '提米亞拉沙漠', 'Timeyara Desert'],
      ['region.sios_oasis.name', '希歐司綠洲', 'Sios Oasis'],
      ['region.howling_canyon.name', '吼叫峽谷', 'Howling Canyon'],
      ['region.ankala_city.name', '聖都安迦羅', 'Ank\'alos City'],
      ['commissionType.exploration', '探索', 'Exploration'],
      ['commissionType.gathering', '採集', 'Gathering'],
      ['commissionType.subjugation', '討伐', 'Subjugation'],
      ['commissionType.transport', '護運', 'Transport'],
      ['commissionType.rescue', '救援', 'Rescue'],
      ['town.TW01001.name', '聖都安迦羅', 'Ank\'alos City'],
      ['town.TW01002.name', '下城區', 'Lower District'],
      ['town.TW01003.name', '希歐司綠洲', 'Sios Oasis'],
      ['town.TW01004.name', '森之城寨祈魯雅', 'Forest Stronghold Qiluya'],
      ['town.TW01005.name', '地下黑市', 'Underground Black Market'],
    ];

    for (const [key, zhText, enText] of expectedEntries) {
      expect(LOCALIZATION_DATABASE.zh[key]).toBeDefined();
      expect(LOCALIZATION_DATABASE.en[key]).toBeDefined();
      expect(getTranslation(key, 'zh')).toBe(zhText);
      expect(getTranslation(key, 'zh')).not.toBe(key);
      expect(getTranslation(key, 'en')).toBe(enText);
      expect(getTranslation(key, 'en')).not.toBe(key);
    }
  });
});
