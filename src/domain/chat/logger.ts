import type { ChatChannelId } from './types';

export interface ServerChatLogEntry {
  timestamp: string;
  channelId: ChatChannelId;
  senderId: string;
  senderName: string;
  senderTitle?: string;
  content: string;
  ipAddress?: string;
}

export function formatChatLogEntry(entry: ServerChatLogEntry): string {
  return `${JSON.stringify(entry)}\n`;
}

export function generateDailyLogFileName(timestampIsoString: string): string {
  const datePart = timestampIsoString.split('T')[0];
  return `chat_${datePart}.log`;
}
