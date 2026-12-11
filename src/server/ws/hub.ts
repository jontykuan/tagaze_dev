import type { FastifyPluginAsync } from 'fastify';
import type { WebSocket } from 'ws';
import { db } from '../db/inMemoryDb';
import { processChatContent } from '../../domain/chat/chat';

const connectedClients = new Set<WebSocket>();
const roomSubscriptions = new Map<string, Set<WebSocket>>(); // missionId -> Set<WebSocket>

export function broadcastMessage(payload: any) {
  const json = JSON.stringify(payload);
  for (const client of connectedClients) {
    if (client.readyState === 1) { // OPEN
      client.send(json);
    }
  }
}

export function broadcastToMissionRoom(missionId: string, payload: any) {
  const room = roomSubscriptions.get(missionId);
  if (!room) return;
  const json = JSON.stringify(payload);
  for (const client of room) {
    if (client.readyState === 1) {
      client.send(json);
    }
  }
}

export const wsRoutes: FastifyPluginAsync = async (server) => {
  server.get('/ws', { websocket: true }, (socket /* WebSocket */) => {
    connectedClients.add(socket);
    let subscribedMissionId: string | null = null;

    socket.send(
      JSON.stringify({
        type: 'SYSTEM',
        message: '[系統] 伺服器連線成功。'
      })
    );

    socket.on('message', (data: any) => {
      try {
        const parsed = JSON.parse(data.toString());

        // 1. Chat broadcast
        if (parsed.type === 'CHAT') {
          const formattedText = processChatContent(parsed.senderName, parsed.content);
          const msgObj = {
            id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            channelId: parsed.channelId || 'all',
            senderId: parsed.senderId || 'anon',
            senderName: parsed.senderName || '冒險者',
            content: formattedText,
            timestamp: new Date().toISOString()
          };
          db.chatMessages.push(msgObj);
          broadcastMessage({ type: 'CHAT', data: msgObj });
        }

        // 2. Subscribe to Mission Room
        else if (parsed.type === 'SUBSCRIBE_MISSION') {
          const missionId = parsed.missionId;
          if (missionId) {
            if (subscribedMissionId && roomSubscriptions.has(subscribedMissionId)) {
              roomSubscriptions.get(subscribedMissionId)!.delete(socket);
            }
            subscribedMissionId = missionId;
            if (!roomSubscriptions.has(missionId)) {
              roomSubscriptions.set(missionId, new Set());
            }
            roomSubscriptions.get(missionId)!.add(socket);

            socket.send(
              JSON.stringify({
                type: 'MISSION_SUBSCRIBED',
                missionId,
                message: `已訂閱冒險房間 [${missionId}] 即時事件廣播。`
              })
            );
          }
        }

        // 3. Reconnect Session Snapshot Request
        else if (parsed.type === 'RECONNECT_SESSION') {
          const { missionId, lastTickIndex = 0 } = parsed;
          const session = db.missions.get(missionId);

          if (session) {
            // Subscribe to room
            if (!roomSubscriptions.has(missionId)) {
              roomSubscriptions.set(missionId, new Set());
            }
            roomSubscriptions.get(missionId)!.add(socket);
            subscribedMissionId = missionId;

            // Send full snapshot + missed logs
            const missedLogs = session.logs.slice(lastTickIndex);
            socket.send(
              JSON.stringify({
                type: 'SESSION_SNAPSHOT',
                missionId: session.id,
                currentTick: session.currentTick,
                maxTicks: session.maxTicks,
                status: session.status,
                counts: session.pool.getCounts(),
                missedLogs,
                totalLogsCount: session.logs.length
              })
            );
          } else {
            socket.send(
              JSON.stringify({
                type: 'ERROR',
                code: 'MISSION_NOT_FOUND',
                message: `未找到任務實例 ${missionId}`
              })
            );
          }
        }
      } catch (err) {
        // ignore malformed payloads
      }
    });

    socket.on('close', () => {
      connectedClients.delete(socket);
      if (subscribedMissionId && roomSubscriptions.has(subscribedMissionId)) {
        roomSubscriptions.get(subscribedMissionId)!.delete(socket);
      }
    });
  });
};
