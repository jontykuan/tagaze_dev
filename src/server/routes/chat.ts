import type { FastifyPluginAsync } from 'fastify';
import {
  postChatMessage,
  createRateLimitTracker,
  type RateLimitTracker
} from '../../domain/chat/chat';
import {
  createVotingEvent,
  castVote,
  resolveVotingEvent,
  type VotingEvent
} from '../../domain/event/voting';
import { db } from '../db/inMemoryDb';
import { broadcastMessage } from '../ws/hub';

let rateTracker: RateLimitTracker = createRateLimitTracker();

export function resetRateTracker() {
  rateTracker = createRateLimitTracker();
}

if (db.chatMessages.length === 0) {
  db.chatMessages.push({
    id: 'msg_init_1',
    channelId: 'all',
    senderId: 'system',
    senderName: '系統',
    content: '[系統] 歡迎來到TAGAZE。酒館內嚴禁私鬥，請冒險者們抓緊酒杯、裹好毛毯！',
    timestamp: new Date().toISOString()
  });
}

// In-memory active voting events store
const activeEvents: Record<string, VotingEvent> = {
  evt_sandstorm: createVotingEvent('evt_sandstorm', '遭遇沙漠狂暴沙暴', '沙暴將至，視野與行動受阻。')
};

export const chatRoutes: FastifyPluginAsync = async (server) => {
  // GET /api/chat/messages
  server.get<{ Querystring: { channel?: string } }>('/api/chat/messages', async (request) => {
    const channel = request.query.channel || 'all';
    const messages = channel === 'all'
      ? db.chatMessages
      : db.chatMessages.filter((m) => m.channelId === 'all' || m.channelId === channel);
    return { messages };
  });

  // POST /api/chat/messages
  server.post<{
    Body: {
      channelId: string;
      senderId: string;
      senderName: string;
      content: string;
    };
  }>('/api/chat/messages', async (request, reply) => {
    const { channelId, senderId, senderName, content } = request.body;

    try {
      const result = postChatMessage(
        channelId as any,
        senderId,
        senderName,
        content,
        rateTracker
      );
      rateTracker = result.updatedTracker;
      db.chatMessages.push(result.message);

      // Broadcast immediately to all connected WebSocket clients
      try {
        broadcastMessage({ type: 'CHAT', data: result.message });
      } catch {}

      return { success: true, message: result.message };
    } catch (err: any) {
      reply.status(429);
      return { error: err.message || 'Rate limit exceeded' };
    }
  });

  // POST /api/events/:eventId/vote
  server.post<{
    Params: { eventId: string };
    Body: {
      characterId: string;
      optionId: string;
      isLeader?: boolean;
    };
  }>('/api/events/:eventId/vote', async (request, reply) => {
    const { eventId } = request.params;
    const { characterId, optionId, isLeader = false } = request.body;

    const event = activeEvents[eventId];
    if (!event) {
      reply.status(404);
      return { error: 'Event not found' };
    }

    try {
      activeEvents[eventId] = castVote(event, characterId, optionId, isLeader);
      const resolution = resolveVotingEvent(activeEvents[eventId]);
      return { success: true, event: activeEvents[eventId], currentWinning: resolution };
    } catch (err: any) {
      reply.status(400);
      return { error: err.message };
    }
  });
};
