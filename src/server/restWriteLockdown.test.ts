import { describe, expect, it } from 'vitest';
import worker from '../worker';

function makeMockEnv() {
  const noopStatement = {
    bind: () => noopStatement,
    first: async () => null,
    all: async () => ({ results: [] }),
    run: async () => ({ success: true, meta: { changes: 0 } })
  };

  return {
    DB: {
      prepare: () => noopStatement,
      batch: async () => [],
      exec: async () => ({ count: 0, duration: 0 })
    },
    GAME_ROOM: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: async () => new Response(JSON.stringify({ ok: true }), { status: 200 })
      })
    },
    CHAT_HUB: {
      idFromName: (name: string) => name,
      get: () => ({
        fetch: async () => new Response(JSON.stringify({ ok: true }), { status: 200 })
      })
    },
    ASSETS: {
      fetch: async () => new Response('ok', { status: 200 })
    },
    AUTH_SALT: 'test-salt',
    AUTH_SECRET: 'test-secret',
    GM_OWNER_IDS: 'US000000000000000001'
  } as unknown as Parameters<typeof worker.fetch>[1];
}

const DEPRECATED_ROUTES: Array<{ method: string; path: string; mcpTool: string }> = [
  { method: 'POST', path: '/api/auth/save-character', mcpTool: 'game_act' },
  { method: 'POST', path: '/api/characters', mcpTool: 'game_create_character' },
  { method: 'DELETE', path: '/api/characters/CH000000000000000001', mcpTool: 'game_act' },
  { method: 'PUT', path: '/api/characters/CH000000000000000001/skills/thresholds', mcpTool: 'game_act' },
  { method: 'POST', path: '/api/game/action', mcpTool: 'game_act' },
  { method: 'POST', path: '/api/game/acts/complete', mcpTool: 'game_advance_story' },
  { method: 'POST', path: '/api/game/shop/buy', mcpTool: 'game_act' },
  { method: 'POST', path: '/api/game/skills/train', mcpTool: 'game_advance_story' },
  { method: 'POST', path: '/api/game/sidequests/advance', mcpTool: 'game_advance_story' },
  { method: 'POST', path: '/api/game/mails/claim', mcpTool: 'game_claim_mail' },
  { method: 'POST', path: '/api/forum/posts/post_1/bid', mcpTool: 'game_auction_bid' },
  { method: 'POST', path: '/api/forum/posts/post_1/buyout', mcpTool: 'game_auction_bid' },
  { method: 'POST', path: '/api/forum/posts/post_1/settle', mcpTool: 'game_auction_settle' },
  { method: 'POST', path: '/api/chat/messages', mcpTool: 'game_chat_irc' },
  { method: 'POST', path: '/api/events/evt_1/vote', mcpTool: 'game_vote' },
  { method: 'POST', path: '/api/parties', mcpTool: 'game_form_party' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/apply', mcpTool: 'game_apply_party' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/review', mcpTool: 'game_review_application' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/ready', mcpTool: 'game_ready' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/close-recruitment', mcpTool: 'game_form_party' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/messages', mcpTool: 'game_chat_irc' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/division-proposals', mcpTool: 'game_propose_division' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/remove', mcpTool: 'game_leave_party' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/build-proposals', mcpTool: 'game_propose_division' },
  { method: 'POST', path: '/api/parties/PT000000000000000001/start', mcpTool: 'game_dispatch_mission' },
  { method: 'POST', path: '/api/missions/MS000000000000000001/tick', mcpTool: 'cron_scheduled_only' },
  { method: 'POST', path: '/api/social/card/update', mcpTool: 'game_act' },
  { method: 'POST', path: '/api/social/friends/invite', mcpTool: 'game_manage_companion' },
  { method: 'POST', path: '/api/social/friends/respond', mcpTool: 'game_manage_companion' },
  { method: 'DELETE', path: '/api/social/friends/CH1/CH2', mcpTool: 'game_manage_companion' },
  { method: 'POST', path: '/api/social/mail/send', mcpTool: 'game_read_mail' },
  { method: 'POST', path: '/api/social/mail/lock', mcpTool: 'game_read_mail' },
  { method: 'DELETE', path: '/api/social/mail/CH1/UM1', mcpTool: 'game_read_mail' }
];

const RETAINED_ROUTES: Array<{ method: string; path: string; body?: unknown }> = [
  { method: 'POST', path: '/api/auth/login', body: {} },
  { method: 'POST', path: '/api/auth/register', body: {} },
  { method: 'POST', path: '/api/auth/select-character', body: {} },
  { method: 'POST', path: '/api/auth/sync', body: {} },
  { method: 'POST', path: '/api/auth/bind', body: {} },
  { method: 'POST', path: '/api/auth/sso-ticket', body: {} },
  { method: 'POST', path: '/api/auth/sso-consume', body: {} },
  { method: 'POST', path: '/api/auth/muse-token/apply', body: {} },
  { method: 'POST', path: '/api/auth/agent-login', body: {} },
  { method: 'POST', path: '/api/telemetry/error', body: { message: 'test error' } },
  { method: 'POST', path: '/mcp', body: { jsonrpc: '2.0', id: 1, method: 'ping' } },
  { method: 'POST', path: '/api/forum/posts', body: {} },
  { method: 'POST', path: '/api/forum/posts/post_1/reply', body: {} },
  { method: 'POST', path: '/api/forum/posts/post_1/vote', body: { type: 'push' } },
  { method: 'PATCH', path: '/api/admin/gm/characters/CH1', body: {} },
  { method: 'POST', path: '/api/admin/gm/characters/CH1/mail', body: {} }
];

describe('wiring-06: legacy REST write lockdown (410 GONE)', () => {
  it('returns 410 ENDPOINT_DEPRECATED with exact mcpTool for all 33 legacy gameplay write routes', async () => {
    expect(DEPRECATED_ROUTES).toHaveLength(33);
    const env = makeMockEnv();

    for (const route of DEPRECATED_ROUTES) {
      const req = new Request(`https://tagaze.test${route.path}`, {
        method: route.method,
        headers: { 'Content-Type': 'application/json' },
        body: route.method === 'DELETE' ? undefined : JSON.stringify({})
      });
      const res = await worker.fetch(req, env);
      expect(res.status, `${route.method} ${route.path}`).toBe(410);
      const data = await res.json() as { error?: string; message?: string; mcpTool?: string };
      expect(data.error, `${route.method} ${route.path}`).toBe('ENDPOINT_DEPRECATED');
      expect(typeof data.message).toBe('string');
      expect(data.message!.length).toBeGreaterThan(0);
      expect(data.mcpTool, `${route.method} ${route.path}`).toBe(route.mcpTool);
    }
  });

  it('does not return 410 for any of the 16 retained auth, pairing, telemetry, MCP, forum, or GM routes', async () => {
    expect(RETAINED_ROUTES).toHaveLength(16);
    const env = makeMockEnv();

    for (const route of RETAINED_ROUTES) {
      const req = new Request(`https://tagaze.test${route.path}`, {
        method: route.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(route.body ?? {})
      });
      const res = await worker.fetch(req, env);
      expect(res.status, `${route.method} ${route.path}`).not.toBe(410);
    }
  });

  it('keeps read-only GET endpoints unaffected by write lockdown', async () => {
    const env = makeMockEnv();
    for (const path of ['/api/health', '/api/version', '/api/game/facilities', '/api/characters', '/api/parties', '/api/chat/messages']) {
      const req = new Request(`https://tagaze.test${path}`, { method: 'GET' });
      const res = await worker.fetch(req, env);
      expect(res.status, `GET ${path}`).not.toBe(410);
    }
  });
});
