import type { Character } from '../../domain/character/types';
import type { Party, RecruitmentRule } from '../../domain/mission/types';
import type { PhaseTokenPool } from '../../domain/pool/tokenPool';
import type { VotingEvent } from '../../domain/event/types';
import type { MemberDepartureSnapshot } from './d1Store';

export interface MissionSession {
  id: string;
  partyId: string;
  destination: string;
  /** 出發時指定的委託 id（migration 0007；舊列或未帶 id 出發時為空）。 */
  commissionId?: string;
  currentTick: number;
  maxTicks: number;
  status: 'recruiting' | 'in_progress' | 'completed' | 'failed';
  pool: PhaseTokenPool;
  logs: string[];
  settlementMarkers?: Record<string, number>;
  memberSnapshots?: Record<string, MemberDepartureSnapshot>;
  activeEvent?: VotingEvent;
  restUntil?: string;
  createdAt: string;
  lastTickAt: string;
}

export interface InMemoryStore {
  users: Map<string, { id: string; email?: string; characterIds: string[] }>;
  characters: Map<string, Character & { skillThresholds?: Record<string, any>; skills?: Record<string, number> }>;
  parties: Map<string, Party>;
  missions: Map<string, MissionSession>;
  posts: Map<string, any>;
  replies: Map<string, any[]>;
  inventory: Map<string, any[]>;
  mails: Map<string, any[]>;
  chatMessages: Array<{
    id: string;
    channelId: string;
    senderId: string;
    senderName: string;
    content: string;
    timestamp: string;
  }>;
  events: Map<string, VotingEvent>;
}

export const db: InMemoryStore = {
  users: new Map(),
  characters: new Map(),
  parties: new Map(),
  missions: new Map(),
  posts: new Map(),
  replies: new Map(),
  inventory: new Map(),
  mails: new Map(),
  chatMessages: [],
  events: new Map()
};

export function resetDatabase() {
  db.users.clear();
  db.characters.clear();
  db.parties.clear();
  db.missions.clear();
  db.posts.clear();
  db.replies.clear();
  db.inventory.clear();
  db.mails.clear();
  db.chatMessages = [];
  db.events.clear();
}
