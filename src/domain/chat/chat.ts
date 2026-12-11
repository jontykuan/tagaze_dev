export type { RateLimitTracker } from './types';
import type {
  ChatChannelId,
  ChatMessage,
  RateLimitTracker,
  RichLinkToken
} from './types';

export const MAX_MESSAGES_PER_WINDOW = 10;
export const RATE_LIMIT_WINDOW_MS = 30000; // 30 seconds

export function createRateLimitTracker(): RateLimitTracker {
  return { timestamps: [] };
}

export function checkRateLimit(tracker: RateLimitTracker, now: number = Date.now()): RateLimitTracker {
  // Filter out timestamps older than 30 seconds
  const activeTimestamps = tracker.timestamps.filter((ts) => now - ts <= RATE_LIMIT_WINDOW_MS);

  if (activeTimestamps.length >= MAX_MESSAGES_PER_WINDOW) {
    throw new Error('[警告] 已達發送訊息上限，請稍後再試。');
  }

  return {
    timestamps: [...activeTimestamps, now]
  };
}

export function autocompleteKeyword(query: string, catalog: string[]): string[] {
  if (!query) return [];
  const cleanQuery = query.toLowerCase();
  return catalog.filter((item) => item.toLowerCase().includes(cleanQuery));
}

export function parseRichTextLinks(text: string): { content: string; links: RichLinkToken[] } {
  const bracketRegex = /\[(.*?)\]/g;
  const links: RichLinkToken[] = [];
  let match;

  while ((match = bracketRegex.exec(text)) !== null) {
    if (match[1] && match[1].trim().length > 0) {
      links.push({
        rawText: match[0],
        name: match[1].trim()
      });
    }
  }

  return { content: text, links };
}

export const EMOTION_COMMANDS: Record<string, (name: string) => string> = {
  '/sigh': (name) => `${name} 深深嘆了一口氣。`,
  '/laugh': (name) => `${name} 哈哈大笑，引來周遭的目光！`,
  '/shrug': (name) => `${name} 無奈地聳了聳肩。`,
  '/bow': (name) => `${name} 躬身向在場人致意。`,
  '/cheer': (name) => `${name} 熱烈歡呼！`
};

export interface ProcessedChatOutput {
  displayContent: string;
  isWhisper?: boolean;
  whisperTarget?: string;
  isPartyRedirect?: boolean;
  isShout?: boolean;
  diceRoll?: number;
}

export function processChatContentEx(
  senderName: string,
  rawContent: string,
  customMacros: Record<string, string> = {}
): ProcessedChatOutput {
  let trimmed = rawContent.trim();

  // 1. Check custom player macros
  if (trimmed.startsWith('/') && customMacros[trimmed]) {
    trimmed = customMacros[trimmed];
  }

  const parts = trimmed.split(/\s+/);
  const command = parts[0]?.toLowerCase() || '';

  // 2. Emotion Commands
  if (EMOTION_COMMANDS[command]) {
    return { displayContent: EMOTION_COMMANDS[command](senderName) };
  }

  // 3. /roll command
  if (command === '/roll') {
    const maxVal = parts[1] ? Math.max(2, parseInt(parts[1], 10) || 100) : 100;
    const rollResult = Math.floor(Math.random() * maxVal) + 1;
    return {
      displayContent: `${senderName} 擲下牛角骰子，轉出點數：${rollResult} 點 (1-${maxVal})！`,
      diceRoll: rollResult
    };
  }

  // 4. /w or /whisper <target> <message>
  if (command === '/w' || command === '/whisper') {
    const target = parts[1] || '未知目標';
    const whisperMsg = parts.slice(2).join(' ');
    return {
      displayContent: `[密語 > ${target}] ${senderName}: ${whisperMsg}`,
      isWhisper: true,
      whisperTarget: target
    };
  }

  // 5. /party <message>
  if (command === '/party' || command === '/p') {
    const partyMsg = parts.slice(1).join(' ');
    return {
      displayContent: `[隊伍] ${senderName}: ${partyMsg}`,
      isPartyRedirect: true
    };
  }

  // 6. /shout <message>
  if (command === '/shout' || command === '/s') {
    const shoutMsg = parts.slice(1).join(' ');
    return {
      displayContent: `[廣播] ${senderName}: ${shoutMsg}`,
      isShout: true
    };
  }

  return { displayContent: rawContent };
}

export function processChatContent(senderName: string, rawContent: string): string {
  return processChatContentEx(senderName, rawContent).displayContent;
}

export function shouldPersistChatHistory(channelId: ChatChannelId): boolean {
  // Party chat persists for the entire mission duration; general channels do not load past history
  return channelId === 'party_chat';
}

export function postChatMessage(
  channelId: ChatChannelId,
  senderId: string,
  senderName: string,
  content: string,
  tracker: RateLimitTracker,
  senderTitle?: string
): { message: ChatMessage; updatedTracker: RateLimitTracker } {
  const updatedTracker = checkRateLimit(tracker);
  const processedContent = processChatContent(senderName, content);
  const parsed = parseRichTextLinks(processedContent);

  const message: ChatMessage = {
    id: `msg_${Date.now()}`,
    channelId,
    senderId,
    senderName,
    senderTitle,
    content: parsed.content,
    links: parsed.links,
    timestamp: new Date().toISOString()
  };

  return { message, updatedTracker };
}
