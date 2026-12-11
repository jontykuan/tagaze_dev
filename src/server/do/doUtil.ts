/**
 * Durable Objects 共用小工具（A 案第 6 步）。
 * 與 src/worker.ts 的同名 helper 分開定義，避免 worker.ts 與 DO
 * 模組互相 import 造成執行期循環依賴。
 */

export const DO_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-stir-token, X-Client-Version, X-Data-Version',
  'Access-Control-Expose-Headers': 'X-Data-Update-Notice'
};

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...DO_CORS_HEADERS
    }
  });
}

export function isWebSocketUpgrade(request: Request): boolean {
  return (request.headers.get('Upgrade') ?? '').toLowerCase() === 'websocket';
}

/** 從 /api/missions/:id/... 取出 missionId；不符合形狀時回 undefined。 */
export function missionIdFromPath(path: string): string | undefined {
  const segments = path.split('/').filter(Boolean);
  if (segments[0] !== 'api' || segments[1] !== 'missions' || !segments[2]) return undefined;
  return decodeURIComponent(segments[2]);
}

/** 從 /api/events/:eventId/vote 取出 eventId；不符合形狀時回 undefined。 */
export function eventIdFromPath(path: string): string | undefined {
  const segments = path.split('/').filter(Boolean);
  if (segments[0] !== 'api' || segments[1] !== 'events' || !segments[2] || segments[3] !== 'vote') return undefined;
  return decodeURIComponent(segments[2]);
}

/** 從 /api/forum/posts/:postId/bid|settle|buyout 取出 postId 與操作。 */
export function auctionActionFromPath(
  path: string
): { postId: string; action: 'bid' | 'settle' | 'buyout' } | undefined {
  const segments = path.split('/').filter(Boolean);
  if (
    segments.length !== 5 ||
    segments[0] !== 'api' ||
    segments[1] !== 'forum' ||
    segments[2] !== 'posts' ||
    (segments[4] !== 'bid' && segments[4] !== 'settle' && segments[4] !== 'buyout')
  ) {
    return undefined;
  }
  return { postId: decodeURIComponent(segments[3]), action: segments[4] };
}
