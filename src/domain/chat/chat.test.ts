import { describe, it, expect } from 'vitest';
import {
  createRateLimitTracker,
  checkRateLimit,
  autocompleteKeyword,
  parseRichTextLinks,
  postChatMessage,
  shouldPersistChatHistory,
  processChatContentEx
} from './chat';

describe('Chatroom System Domain (Phase 1)', () => {
  it('should enforce 10 messages per 30-second sliding window rate limit', () => {
    let tracker = createRateLimitTracker();
    const now = Date.now();

    // Send 10 messages within 30 seconds
    for (let i = 0; i < 10; i++) {
      tracker = checkRateLimit(tracker, now + i * 1000);
    }
    expect(tracker.timestamps).toHaveLength(10);

    // 11th message within 30 seconds should throw rate limit error
    expect(() => checkRateLimit(tracker, now + 11000)).toThrowError(
      /\[警告\] 已達發送訊息上限，請稍後再試。/
    );

    // Message sent after 30 seconds should succeed (old timestamps purged)
    const trackerAfterWindow = checkRateLimit(tracker, now + 31000);
    expect(trackerAfterWindow.timestamps.length).toBeLessThanOrEqual(10);
  });

  it('should auto-suggest item and skill names when typing inside brackets []', () => {
    const catalog = ['高純度赤雪草', '連環斬', '鐵質護肩', '赤雪草幼苗'];
    const suggestions = autocompleteKeyword('赤', catalog);

    expect(suggestions).toHaveLength(2);
    expect(suggestions).toContain('高純度赤雪草');
    expect(suggestions).toContain('赤雪草幼苗');
  });

  it('should parse [] item links in message content into clickable link tokens', () => {
    const text = '我在寒霜山嶺發現了 [高純度赤雪草]，使用了 [連環斬]！';
    const parsed = parseRichTextLinks(text);

    expect(parsed.links).toHaveLength(2);
    expect(parsed.links[0].name).toBe('高純度赤雪草');
    expect(parsed.links[1].name).toBe('連環斬');
  });

  it('should enforce chat persistence rule (party_chat persisted, tavern_hall reset)', () => {
    expect(shouldPersistChatHistory('party_chat')).toBe(true);
    expect(shouldPersistChatHistory('tavern_hall')).toBe(false);
    expect(shouldPersistChatHistory('mission_log')).toBe(false);
  });

  it('should process /roll, /w, /party, /shout and custom player macros', () => {
    // 1. /roll
    const rollRes = processChatContentEx('艾爾文', '/roll 100');
    expect(rollRes.displayContent).toMatch(/艾爾文 擲下牛角骰子，轉出點數：\d+ 點 \(1-100\)！/);
    expect(rollRes.diceRoll).toBeGreaterThanOrEqual(1);
    expect(rollRes.diceRoll).toBeLessThanOrEqual(100);

    // 2. /w whisper
    const whisperRes = processChatContentEx('莉法', '/w 賽蓮娜 準備好藥水了嗎？');
    expect(whisperRes.isWhisper).toBe(true);
    expect(whisperRes.whisperTarget).toBe('賽蓮娜');
    expect(whisperRes.displayContent).toBe('[密語 > 賽蓮娜] 莉法: 準備好藥水了嗎？');

    // 3. /party
    const partyRes = processChatContentEx('巴哈姆', '/party 全員集合！');
    expect(partyRes.isPartyRedirect).toBe(true);
    expect(partyRes.displayContent).toBe('[隊伍] 巴哈姆: 全員集合！');

    // 4. /shout
    const shoutRes = processChatContentEx('卡爾', '/shout 狂暴沙漠 8 人拓荒團速來！');
    expect(shoutRes.isShout).toBe(true);
    expect(shoutRes.displayContent).toBe('[廣播] 卡爾: 狂暴沙漠 8 人拓荒團速來！');

    // 5. Custom macro expansion
    const macroMap = { '/buff': '/party 全員施加護盾與鼓舞！' };
    const macroRes = processChatContentEx('賽蓮娜', '/buff', macroMap);
    expect(macroRes.displayContent).toBe('[隊伍] 賽蓮娜: 全員施加護盾與鼓舞！');
  });
});
