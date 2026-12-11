export type ChatChannelId = 'mission_log' | 'party_chat' | 'tavern_hall' | 'clan_chat';

export interface RichLinkToken {
  rawText: string;
  name: string;
}

export interface ChatMessage {
  id: string;
  channelId: ChatChannelId;
  senderId: string;
  senderName: string;
  senderTitle?: string;
  content: string;
  links: RichLinkToken[];
  timestamp: string;
}

export interface RateLimitTracker {
  timestamps: number[];
}

export interface ItemSkillDescription {
  name: string;
  type: 'item' | 'skill';
  description: string;
  statsSummary: string;
}
