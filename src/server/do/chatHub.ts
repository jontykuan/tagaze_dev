/// <reference path="../../../worker-configuration.d.ts" />
import { D1Store } from '../db/d1Store';
import { processChatContent } from '../../domain/chat/chat';
import { placeBid, settleAuction, buyoutAuction } from '../auction/auctionOps';
import { handleVote } from './voteHandler';
import { jsonResponse, isWebSocketUpgrade, auctionActionFromPath, eventIdFromPath } from './doUtil';

/**
 * ChatHub Durable Object（A 案第 6 步）。
 *
 * 全域一個 DO（Worker 以 idFromName('global') 取用），職責：
 * - 全域聊天：GET /ws（Hibernation API，CHAT 訊息寫 D1 後向全部
 *   連線廣播，再轉播進已註冊的各 GameRoom 房間）。
 * - 拍賣序列化：拍賣 bid／settle／buyout 變動全部路由經過本 DO，
 *   以 DO 單執行緒當單一寫入者（K 協調員決定；見進度檔設計決定 4）。
 *   執行邏輯在 src/server/auction/auctionOps.ts，與 Worker 共用同一份。
 * - 非委託事件投票：POST /api/events/:eventId/vote（經 voteHandler）。
 * - 內部端點：POST /__internal/register-room（GameRoom 註冊房間）、
 *   POST /__internal/relay-chat（Worker／GameRoom 轉播聊天）。
 *
 * 客戶端注意：原 Fastify 版是單一 /ws 同時管聊天與委託房間；DO 版
 * 拆成兩條連線——全域聊天走 ChatHub（/ws），委託房間走該委託的
 * GameRoom（/ws?missionId=<id>）。聊天在兩邊之間以 register-room／
 * relay-chat 轉播，語意與原本「全部連線都收到 CHAT」一致。
 */

export interface ChatHubEnv {
  DB: D1Database;
  GAME_ROOM: DurableObjectNamespace;
}

export class ChatHub {
  constructor(
    private readonly ctx: DurableObjectState,
    private readonly env: ChatHubEnv
  ) {}

  // ---------------------------------------------------------------- fetch

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (isWebSocketUpgrade(request)) {
      if (request.method !== 'GET' || path !== '/ws') {
        return jsonResponse({ error: 'Not Found' }, 404);
      }
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server, ['global']);
      server.send(
        JSON.stringify({
          type: 'SYSTEM',
          message: '[系統] 伺服器連線成功。'
        })
      );
      return new Response(null, { status: 101, webSocket: client });
    }

    // 拍賣變動：單一寫入者（本 DO 單執行緒序列化）。
    if (request.method === 'POST') {
      const auction = auctionActionFromPath(path);
      if (auction) {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        const store = new D1Store(this.env.DB);
        const result =
          auction.action === 'bid'
            ? await placeBid(store, auction.postId, body as never)
            : auction.action === 'settle'
              ? await settleAuction(store, auction.postId, body as never)
              : await buyoutAuction(store, auction.postId, body as never);
        return jsonResponse(result.body, result.status);
      }
    }

    if (request.method === 'POST' && path.startsWith('/api/events/') && path.endsWith('/vote')) {
      const eventId = eventIdFromPath(path);
      if (!eventId) return jsonResponse({ error: 'Not Found' }, 404);
      const body = await request.json().catch(() => null);
      const outcome = await handleVote(new D1Store(this.env.DB), eventId, body);
      if (outcome.resolved) {
        this.broadcast({
          type: 'VOTE_RESOLVED',
          eventId,
          currentWinning: (outcome.body as { currentWinning?: unknown }).currentWinning
        });
      }
      return jsonResponse(outcome.body, outcome.status);
    }

    if (request.method === 'POST' && path === '/__internal/register-room') {
      const body = (await request.json().catch(() => null)) as { missionId?: string } | null;
      if (body?.missionId) {
        const rooms = (await this.ctx.storage.get<string[]>('rooms')) ?? [];
        if (!rooms.includes(body.missionId)) {
          await this.ctx.storage.put('rooms', [...rooms, body.missionId]);
        }
      }
      return jsonResponse({ success: true });
    }

    if (request.method === 'POST' && path === '/__internal/relay-chat') {
      const body = (await request.json().catch(() => null)) as { message?: unknown } | null;
      if (body?.message) {
        this.broadcast({ type: 'CHAT', data: body.message });
      }
      return jsonResponse({ success: true });
    }

    return jsonResponse({ error: 'Not Found' }, 404);
  }

  // ---------------------------------------------------------------- websocket

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    let parsed: any;
    try {
      parsed = JSON.parse(typeof message === 'string' ? message : new TextDecoder().decode(message));
    } catch {
      return; // 忽略格式錯誤的訊息（與 Fastify hub.ts 一致）。
    }

    // 1. Chat broadcast：寫入 D1 後全頻道廣播，再轉播進各委託房間。
    if (parsed?.type === 'CHAT') {
      try {
        const formattedText = processChatContent(parsed.senderName ?? '冒險者', parsed.content ?? '');
        const msgObj = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          channelId: parsed.channelId || 'all',
          senderId: parsed.senderId || 'anon',
          senderName: parsed.senderName || '冒險者',
          content: formattedText,
          timestamp: new Date().toISOString()
        };
        const store = new D1Store(this.env.DB);
        await store.addChatMessage(msgObj);
        this.broadcast({ type: 'CHAT', data: msgObj });
        // 轉播進房間不阻塞回應；失敗（房間已消失）直接忽略。
        this.ctx.waitUntil(this.fanOutChatToRooms(msgObj));
      } catch {
        // 忽略格式錯誤的聊天訊息。
      }
      return;
    }

    // SUBSCRIBE_MISSION／RECONNECT_SESSION 是 GameRoom 的訊息；
    // 客戶端應連 /ws?missionId=<id>，此處明確告知而非靜默忽略。
    if (parsed?.type === 'SUBSCRIBE_MISSION' || parsed?.type === 'RECONNECT_SESSION') {
      ws.send(
        JSON.stringify({
          type: 'ERROR',
          code: 'USE_MISSION_ROOM',
          message: '委託房間請連線 /ws?missionId=<id>。'
        })
      );
      return;
    }
  }

  async webSocketClose(_ws: WebSocket, _code: number, _reason: string, _wasClean: boolean): Promise<void> {
    // Hibernation API 會自動清理關閉的連線，無需手動維護 Set。
  }

  async webSocketError(_ws: WebSocket, _error: unknown): Promise<void> {
    // 連線錯誤時不做額外處理；Hibernation API 會關閉該連線。
  }

  // ---------------------------------------------------------------- internal

  private broadcast(payload: unknown): void {
    const data = JSON.stringify(payload);
    for (const ws of this.ctx.getWebSockets('global')) {
      try {
        ws.send(data);
      } catch {
        // 已關閉的連線由 Hibernation API 清理。
      }
    }
  }

  private async fanOutChatToRooms(message: unknown): Promise<void> {
    const rooms = (await this.ctx.storage.get<string[]>('rooms')) ?? [];
    await Promise.allSettled(
      rooms.map((missionId) =>
        this.env.GAME_ROOM.get(this.env.GAME_ROOM.idFromName(missionId)).fetch(
          new Request('http://internal/__internal/relay-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
          })
        )
      )
    );
  }
}
