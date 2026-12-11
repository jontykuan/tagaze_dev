import { describe, it, expect } from 'vitest';
import {
  formatChatLogEntry,
  generateDailyLogFileName,
  type ServerChatLogEntry
} from './logger';

describe('Server-Side Chat Logger Domain (後台日誌紀錄器)', () => {
  it('should format chat log entry into valid single-line JSONL structure', () => {
    const entry: ServerChatLogEntry = {
      timestamp: '2026-08-10T09:15:00.123Z',
      channelId: 'tavern_hall',
      senderId: 'char_101',
      senderName: '未知的冒險者',
      senderTitle: '開拓隊長',
      content: '今晚酒館有高純度赤雪草特賣會！',
      ipAddress: '192.168.1.100'
    };

    const jsonlLine = formatChatLogEntry(entry);
    expect(jsonlLine).toContain('"channelId":"tavern_hall"');
    expect(jsonlLine).toContain('"senderName":"未知的冒險者"');
    expect(jsonlLine.endsWith('\n')).toBe(true);
  });

  it('should generate daily rolling log filename based on ISO date', () => {
    const fileName = generateDailyLogFileName('2026-08-10T09:15:00.123Z');
    expect(fileName).toBe('chat_2026-08-10.log');
  });
});
