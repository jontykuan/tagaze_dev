import { describe, it, expect } from 'vitest';
import { formatCompressedViewport, ViewportData } from './viewportFormatter';

describe('Slice 17: 5-Block Compressed Viewport Formatter', () => {
  it('formats clean 5-block text viewport without internal DB leaks', () => {
    const data: ViewportData = {
      statusText: '艾爾登 (人類/先鋒) | Lv.5 HP: 120/120 銀幣: 500',
      locationText: '聖都安迦羅 - 下城區 - 鍛造鋪',
      dialogueText: '[佛卡]：要把這些鐵胚打造成肩帶，還差點火候。 [choose:1] 交付材料',
      ircLines: ['[公會] 多多羅: 新人請先去醫護所', '[區域] 冒險者A: 尋求荒野護衛隊友'],
      actionList: ['tab:story', 'tab:party', 'choose:1', 'npc:foca:talk']
    };

    const formatted = formatCompressedViewport(data);

    expect(formatted).toContain('=== [STATUS] ===\n艾爾登 (人類/先鋒)');
    expect(formatted).toContain('=== [LOCATION & VIEW] ===\n聖都安迦羅 - 下城區 - 鍛造鋪');
    expect(formatted).toContain('=== [DIALOGUE] ===\n[佛卡]：要把這些鐵胚');
    expect(formatted).toContain('=== [RECENT IRC] ===\n[公會] 多多羅: 新人請先去醫護所\n[區域] 冒險者A: 尋求荒野護衛隊友');
    expect(formatted).toContain('=== [ACTIONS] ===\n[tab:story] [tab:party] [choose:1] [npc:foca:talk]');

    // Invariant: zero emojis, no leaked internal flag strings
    expect(formatted).not.toContain('flags');
    expect(formatted).not.toContain('dbItems');
  });

  it('handles empty dialogue or irc gracefully', () => {
    const data: ViewportData = {
      statusText: '艾爾登 Lv.1',
      locationText: '酒館',
      actionList: ['tab:menu']
    };
    const formatted = formatCompressedViewport(data);
    expect(formatted).toContain('=== [DIALOGUE] ===\n(無對話)');
    expect(formatted).toContain('=== [RECENT IRC] ===\n(無新訊息)');
  });
});
