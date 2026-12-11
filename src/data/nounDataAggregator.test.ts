import { describe, it, expect } from 'vitest';
import { createDefaultNounRegistry, defaultNounRegistry } from './nounDataAggregator';

describe('NounDataAggregator', () => {
  it('aggregates static NPCs, facilities, items, skills, and regions into the registry', () => {
    const registry = createDefaultNounRegistry();

    // NPC
    expect(registry.resolveNoun('npc', 'NP05001', 'zh-TW')).toBe('希魯魯');
    expect(registry.resolveNoun('npc', 'NP05005', 'zh-TW')).toBe('佛卡');

    // Facility
    expect(registry.resolveNoun('facility', 'FC00108', 'zh-TW')).toBe('聖所');
    expect(registry.resolveNoun('facility', 'FC00103', 'zh-TW')).toBe('鍛造鋪');

    // Region / Town
    expect(registry.resolveNoun('town', 'TW01001', 'zh-TW')).toBe('聖都安迦羅');
    expect(registry.resolveNoun('district', 'upper', 'zh-TW')).toBe('上城區');

    // Items
    expect(registry.resolveNoun('item', 'MT21004', 'zh-TW')).toBe('晨星淚');
    expect(registry.resolveNoun('item', 'WP01001', 'zh-TW')).toBe('新兵短劍');
    expect(registry.resolveNoun('item', 'IT00001', 'zh-TW')).toBe('時間水晶');

    // Skills
    expect(registry.resolveNoun('skill', 'SK10101', 'zh-TW')).toBe('強擊');

    // Role
    expect(registry.resolveNoun('role', 'vanguard', 'zh-TW')).toBe('前鋒');

    // Tabs & Subtabs
    expect(registry.resolveNoun('tab', 'party', 'zh-TW')).toBe('隊伍');
    expect(registry.resolveNoun('tab', 'menu', 'zh-TW')).toBe('選單');
    expect(registry.resolveNoun('tab', 'story', 'zh-TW')).toBe('冒險');
    expect(registry.resolveNoun('subtab', 'equip', 'zh-TW')).toBe('裝備');
    expect(registry.resolveNoun('subtab', 'skill', 'zh-TW')).toBe('技能');

    // Commissions
    expect(registry.resolveNoun('commission', 'CM40001', 'zh-TW')).toBe('緊急緊急！希魯魯大救援！');

    // Global Modes & Systems
    expect(registry.resolveNoun('global_mode', 'forum', 'zh-TW')).toBe('論壇');
    expect(registry.resolveNoun('system', 'party_board', 'zh-TW')).toBe('隊伍看板');
    expect(registry.resolveNoun('system', 'forum', 'zh-TW')).toBe('論壇');
    expect(registry.resolveNoun('npc', 'hiruru', 'zh-TW')).toBe('希魯魯');
    expect(registry.resolveNoun('commission', 'CM40305', 'zh-TW')).toBe('暗渠穿行護衛');
  });

  it('exports singleton defaultNounRegistry instance', () => {
    expect(defaultNounRegistry.resolveNoun('tab', 'party', 'zh-TW')).toBe('隊伍');
  });
});
