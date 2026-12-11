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
});
