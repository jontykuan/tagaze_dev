// Worker HTTP API Tests (fetch against wrangler dev --local)
//
// [STEP10] server.inject() (Fastify) no longer exists: the server is a
// Cloudflare Worker now, so these tests drive the real Worker over HTTP.
//
// How the dev server is provided:
// - If TAGAZE_TEST_DEV_URL (default http://127.0.0.1:8787) already answers
//   /api/health, the tests reuse that instance and do NOT stop it.
// - Otherwise beforeAll spawns `wrangler dev --local` as a child process
//   (test-only --var values below, never production secrets) and waits for
//   /api/health; afterAll kills only the child this file spawned.
//   The child is stopped with child.kill(), never with pkill.
// - Manual run: npx wrangler dev --local --port 8787 --var AUTH_SALT:<test>
//   --var AUTH_SECRET:<test> --var VALID_AGENT_KEYS:<test>
//   then: npx vitest run src/server/server.test.ts
//
// Test isolation: the local D1 persists across runs, so every test that
// writes uses run-scoped emails / nicknames (RUN suffix) to avoid 409
// collisions with earlier runs.
//
// Deliberately NOT covered here (with reasons, not hidden):
// - Auction bid: the seeded post_auction_1 keeps its currentHighestBid in
//   local D1 across runs, while a fresh character only has 500 silver, so
//   a bid assertion would go stale after a few runs. The bid path itself is
//   covered by src/server/auction/auctionOps.test.ts and was live-verified
//   in step 6. This file only asserts the seeded auction post is readable.
// - Real incident voting: no public endpoint creates a VotingEvent (the DO
//   creates one only when a tick raises an incident, and the tick engine
//   currently raises none -- known step 7 gap). This file asserts the honest
//   behaviour for an unknown event (404 Event not found).

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.TAGAZE_TEST_DEV_URL ?? 'http://127.0.0.1:8787';
const DEV_PORT = new URL(BASE_URL).port || '8787';
// Test-only values for the local dev instance. They are not production
// secrets and must never be reused outside this test file.
const TEST_AUTH_SALT = 'step10-test-salt';
const TEST_AUTH_SECRET = 'step10-test-secret';
const TEST_AGENT_KEY = 'step10-test-agent-key';

const RUN = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;

let devChild: ChildProcess | null = null;
let devOwned = false;

async function healthUp(): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/api/health`);
    return res.status === 200;
  } catch {
    return false;
  }
}

async function waitForHealth(timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await healthUp()) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function api(
  path: string,
  init?: RequestInit
): Promise<{ status: number; body: any; text: string; contentType: string }> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) }
  });
  const text = await res.text();
  let body: any = null;
  try {
    body = JSON.parse(text);
  } catch {
    body = null;
  }
  return { status: res.status, body, text, contentType: res.headers.get('content-type') ?? '' };
}

async function registerAndCreateCharacter(nameSuffix: string): Promise<{
  userId: string;
  token: string;
  characterId: string;
  characterName: string;
}> {
  const email = `step10-${RUN}-${nameSuffix}@test.local`;
  const password = 'Step10TestPass';
  const reg = await api('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
  expect(reg.status).toBe(200);
  expect(reg.body.success).toBe(true);
  const userId: string = reg.body.user.id;
  const token: string = reg.body.token;
  const characterName = `T10${RUN}${nameSuffix}`.slice(0, 20);
  const created = await api('/api/characters', {
    method: 'POST',
    body: JSON.stringify({ userId, playerName: characterName, race: 'human', gender: 'male', origin: 'commoner' })
  });
  expect(created.status).toBe(200);
  const characterId: string = created.body.character.id;
  return { userId, token, characterId, characterName };
}

describe('Worker HTTP API Tests (fetch against wrangler dev --local)', () => {
  beforeAll(async () => {
    // Reuse an already-running dev instance if one answers health.
    if (await waitForHealth(3000)) return;
    // Repo root is the directory holding wrangler.toml, found by walking up
    // from the process working directory (no import.meta: this file is
    // type-checked as CommonJS via the expo tsconfig base).
    let repoRoot = process.cwd();
    for (let i = 0; i < 6; i++) {
      if (fs.existsSync(path.join(repoRoot, 'wrangler.toml'))) break;
      const parent = path.dirname(repoRoot);
      if (parent === repoRoot) break;
      repoRoot = parent;
    }
    // detached: true puts the whole npx -> wrangler -> workerd tree in its
    // own process group, so afterAll can kill the group. Killing only the
    // npx parent leaves wrangler/workerd orphaned on the port.
    devChild = spawn(
      'npx',
      [
        'wrangler',
        'dev',
        '--local',
        '--port',
        DEV_PORT,
        '--var',
        `AUTH_SALT:${TEST_AUTH_SALT}`,
        '--var',
        `AUTH_SECRET:${TEST_AUTH_SECRET}`,
        '--var',
        `VALID_AGENT_KEYS:${TEST_AGENT_KEY}`
      ],
      { cwd: repoRoot, stdio: ['ignore', 'pipe', 'pipe'], detached: true }
    );
    devOwned = true;
    let tail = '';
    devChild.stdout?.on('data', (d: Buffer) => {
      tail = `${tail}${d.toString()}`.slice(-2000);
    });
    devChild.stderr?.on('data', (d: Buffer) => {
      tail = `${tail}${d.toString()}`.slice(-2000);
    });
    const up = await waitForHealth(120000);
    if (!up) {
      throw new Error(`wrangler dev did not become healthy at ${BASE_URL} within 120s. Tail: ${tail}`);
    }
  }, 130000);

  afterAll(async () => {
    if (devOwned && devChild && devChild.pid) {
      // Kill the whole process group (npx + wrangler + workerd).
      const pgid = devChild.pid;
      try {
        process.kill(-pgid, 'SIGTERM');
      } catch {
        // Already gone.
      }
      await new Promise((r) => setTimeout(r, 1500));
      try {
        process.kill(-pgid, 'SIGKILL');
      } catch {
        // Already gone.
      }
      devChild = null;
    }
  });

  it('should return 200 OK and valid health payload on /api/health', async () => {
    const res = await api('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.game).toBe('TAGAZE');
    expect(res.body.version).toBe('0.8.0');
  });

  it('should return version payload on /api/version', async () => {
    const res = await api('/api/version');
    expect(res.status).toBe(200);
    expect(res.body.appVersion).toBe('0.8.0');
    expect(res.body.dataVersion).toBe('20261029.01');
  });

  it('should return Act 1 story status on /api/story/status', async () => {
    const res = await api('/api/story/status');
    expect(res.status).toBe(200);
    expect(res.body.act).toBe(1);
    expect(res.body.location).toBe('聖都醫務室');
    expect(res.body.npc).toContain('希魯魯');
  });

  it('should serve single-port SPA web assets on GET /', async () => {
    const res = await api('/');
    expect(res.status).toBe(200);
    expect(res.contentType).toContain('text/html');
  });

  it('should serve bbs.html from Static Assets on GET /bbs', async () => {
    const res = await api('/bbs');
    expect(res.status).toBe(200);
    expect(res.contentType).toContain('text/html');
    expect(res.text.length).toBeGreaterThan(10000);
  });

  it('should return JSON 404 (never SPA HTML) for unknown /api routes', async () => {
    const res = await api('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('NOT_FOUND');
    expect(res.contentType).toContain('application/json');
  });

  it('should register, reject duplicate registration, and log in (correct / wrong password)', async () => {
    const email = `step10-auth-${RUN}@test.local`;
    const password = 'Step10AuthPass';
    const reg = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    expect(reg.status).toBe(200);
    expect(reg.body.success).toBe(true);
    expect(typeof reg.body.token).toBe('string');
    expect(reg.body.user.email).toBe(email);

    const dup = await api('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    expect(dup.status).toBe(409);

    const wrong = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password: 'WrongPass999' })
    });
    expect(wrong.status).toBe(401);

    const ok = await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    expect(ok.status).toBe(200);
    expect(ok.body.success).toBe(true);
    expect(typeof ok.body.token).toBe('string');
    expect(ok.body.user.id).toBe(reg.body.user.id);
  });

  it('should create a character and read it back', async () => {
    const { userId, token, characterId, characterName } = await registerAndCreateCharacter('char');
    const created = await api(`/api/characters/${characterId}`);
    expect(created.status).toBe(200);
    expect(created.body.character.id).toBe(characterId);
    expect(created.body.character.name ?? created.body.character.playerName).toBe(characterName);
    expect(created.body.character.attributes.STR).toBe(7);
    expect(created.body.character.attributes.SPR).toBe(8);
    expect(created.body.character.silver).toBe(500);

    const byUser = await api(`/api/characters/user/${userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    expect(byUser.status).toBe(200);
    expect(byUser.body.characters.map((c: any) => c.id)).toContain(characterId);

    const missing = await api('/api/characters/char_does_not_exist');
    expect(missing.status).toBe(404);
  });

  it('should handle Guest auth sync via deviceUuid', async () => {
    const res = await api('/api/auth/sync', {
      method: 'POST',
      body: JSON.stringify({ deviceUuid: `device_${RUN}` })
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.isGuest).toBe(true);
    expect(res.body.user.character.playerName).toBeNull();
    expect(res.body.user.character.isCreated).toBe(false);
  });

  it('should handle Clerk Auth sync via clerkUserId', async () => {
    const res = await api('/api/auth/sync', {
      method: 'POST',
      body: JSON.stringify({
        clerkUserId: 'user_2HlaYPWHcC0LFYAoGNMnIAAYkFX',
        email: 'player@example.com'
      })
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.isGuest).toBe(false);
    expect(res.body.user.clerkUserId).toBe('user_2HlaYPWHcC0LFYAoGNMnIAAYkFX');
  });

  it('should bind Guest deviceUuid to Clerk account', async () => {
    const res = await api('/api/auth/bind', {
      method: 'POST',
      body: JSON.stringify({
        deviceUuid: `device_${RUN}`,
        clerkUserId: 'user_2HlaYPWHcC0LFYAoGNMnIAAYkFX'
      })
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toContain('成功將遊客裝置');
  });

  it('should list forum boards without the underground board by default', async () => {
    const res = await api('/api/forum/boards');
    expect(res.status).toBe(200);
    const ids = (res.body.boards as any[]).map((b) => b.id);
    expect(ids).toContain('announcements');
    expect(ids).not.toContain('stir_underground');
  });

  it('should gate Stir Underground forum board with Stir Token header', async () => {
    // 1. Without Token (returns 404 per F-06 security specification)
    const resWithout = await api('/api/forum/boards/stir_underground/posts');
    expect(resWithout.status).toBe(404);

    // 2. With Token
    const resWith = await api('/api/forum/boards/stir_underground/posts', {
      headers: { 'x-stir-token': 'stir_secret_token_val' }
    });
    expect(resWith.status).toBe(200);
    expect(resWith.body.posts.length).toBeGreaterThan(0);
    expect(resWith.body.posts[0].title).toContain('甦醒者集結');
  });

  it('should expose the seeded auction post (bid itself is stateful, see header)', async () => {
    const res = await api('/api/forum/posts/post_auction_1');
    expect(res.status).toBe(200);
    expect(res.body.post.postType).toBe('auction');
    expect(res.body.post.startingBid).toBe(300);
    expect(typeof res.body.post.currentHighestBid).toBe('number');
  });

  it('should enforce Bearer auth and owner board restrictions on forum post, reply, and vote', async () => {
    const unauthPost = await api('/api/forum/posts', {
      method: 'POST',
      body: JSON.stringify({ boardId: 'announcements', title: '未授權', content: '測試' })
    });
    expect(unauthPost.status).toBe(401);
    expect(unauthPost.body.error).toBe('AUTH_REQUIRED');

    const unauthReply = await api('/api/forum/posts/post_auction_1/reply', {
      method: 'POST',
      body: JSON.stringify({ content: '未授權回覆' })
    });
    expect(unauthReply.status).toBe(401);
    expect(unauthReply.body.error).toBe('AUTH_REQUIRED');

    const unauthVote = await api('/api/forum/posts/post_auction_1/vote', {
      method: 'POST',
      body: JSON.stringify({ type: 'push' })
    });
    expect(unauthVote.status).toBe(401);
    expect(unauthVote.body.error).toBe('AUTH_REQUIRED');

    const { token: ownerToken } = await registerAndCreateCharacter('forumowner');
    const forbiddenPost = await api('/api/forum/posts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ boardId: 'announcements', title: '公告', content: '禁止' })
    });
    expect(forbiddenPost.status).toBe(403);
    expect(forbiddenPost.body.error).toBe('PERMISSION_DENIED');

    const ownerPost = await api('/api/forum/posts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ boardId: 'owners_chat', title: '主人貼文', content: '你好' })
    });
    expect(ownerPost.status).toBe(200);
    expect(ownerPost.body.post.authorName).toBe('某某的主人');

    const musePost = await api('/api/forum/posts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${TEST_AGENT_KEY}` },
      body: JSON.stringify({ boardId: 'announcements', authorName: '旅人米絲', title: '冒險報告', content: '完成委託' })
    });
    expect(musePost.status).toBe(200);
  });

  it('should process chat messages and format emotion slash commands', async () => {
    const res = await api('/api/chat/messages', {
      method: 'POST',
      body: JSON.stringify({
        channelId: 'party',
        senderId: `char_step10_${RUN}`,
        senderName: '戰士巴尼',
        content: '/sigh'
      })
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message.content).toContain('戰士巴尼 深深嘆了一口氣。');
  });

  it('should return 404 for a vote on an unknown event (no VotingEvent exists)', async () => {
    const res = await api('/api/events/evt_sandstorm/vote', {
      method: 'POST',
      body: JSON.stringify({ characterId: 'leader_1', optionId: 'opt_a', isLeader: true })
    });
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Event not found');
  });

  it('should allow valid scoped action on POST /api/game/action', async () => {
    const res = await api('/api/game/action', {
      method: 'POST',
      body: JSON.stringify({ action: 'facility:blacksmith', characterId: 'char_tester' })
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.action).toBe('facility:blacksmith');
  });

  it('should reject un-afforded action on POST /api/game/action with 403 and fresh viewport', async () => {
    const res = await api('/api/game/action', {
      method: 'POST',
      body: JSON.stringify({ action: 'unauthorized_hack_action', characterId: 'char_tester' })
    });
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('ACTION_NOT_AFFORDED');
    expect(res.body.message).toBe('[拒絕] 當前狀態無法執行該操作。');
    expect(res.body.viewport).toContain('=== [STATUS] ===');
    expect(res.body.viewport).toContain('=== [ACTIONS] ===');
    expect(res.body.viewport).toContain('char_tester');
  });

  it('should list story acts and complete one for a character', async () => {
    const { characterId } = await registerAndCreateCharacter('acts');
    const list = await api('/api/game/acts');
    expect(list.status).toBe(200);
    expect(list.body.count).toBeGreaterThan(0);
    const complete = await api('/api/game/acts/complete', {
      method: 'POST',
      body: JSON.stringify({ characterId, actId: 'act_10000_00' })
    });
    expect(complete.status).toBe(200);
    expect(complete.body.success).toBe(true);
    expect(complete.body.completedActs).toContain('act_10000_00');
  });

  it('should run a full mainline: party -> start -> tick to settlement -> report', async () => {
    const { characterId } = await registerAndCreateCharacter('main');

    const partyRes = await api('/api/parties', {
      method: 'POST',
      body: JSON.stringify({
        leaderId: characterId,
        leaderRole: 'vanguard',
        destination: '沙蟲巢穴',
        recruitmentMode: 'open',
        maxMembers: 2,
        captainDominantBias: 'AGGRESSIVE'
      })
    });
    expect(partyRes.status).toBe(200);
    expect(partyRes.body.success).toBe(true);
    const partyId: string = partyRes.body.party.id;

    // A one-member party cannot close recruitment early (needs >= 2 members).
    const close = await api(`/api/parties/${partyId}/close-recruitment`, {
      method: 'POST',
      body: JSON.stringify({ leaderId: characterId })
    });
    expect(close.status).toBe(400);

    const ready = await api(`/api/parties/${partyId}/ready`, {
      method: 'POST',
      body: JSON.stringify({ characterId, divisionVersion: 1 })
    });
    expect(ready.status).toBe(200);
    expect(ready.body.success).toBe(true);

    const start = await api(`/api/parties/${partyId}/start`, {
      method: 'POST',
      body: JSON.stringify({})
    });
    expect(start.status).toBe(200);
    expect(start.body.success).toBe(true);
    const missionId: string = start.body.missionId;
    const maxTicks: number = start.body.session.maxTicks;
    expect(start.body.session.status).toBe('in_progress');
    expect(start.body.session.currentTick).toBe(0);
    expect(maxTicks).toBe(8);

    let currentTick = 0;
    let completed = false;
    for (let i = 0; i < maxTicks; i++) {
      const tick = await api(`/api/missions/${missionId}/tick`, {
        method: 'POST',
        body: JSON.stringify({})
      });
      expect(tick.status).toBe(200);
      expect(tick.body.success).toBe(true);
      expect(typeof tick.body.tickMs).toBe('number');
      currentTick = tick.body.result.tick;
      completed = tick.body.result.completed;
      expect(currentTick).toBe(i + 1);
    }
    expect(completed).toBe(true);
    expect(currentTick).toBe(maxTicks);

    const mission = await api(`/api/missions/${missionId}`);
    expect(mission.status).toBe(200);
    expect(mission.body.mission.status).toBe('completed');
    expect(mission.body.mission.currentTick).toBe(maxTicks);

    const report = await api(`/api/missions/${missionId}/report`);
    expect(report.status).toBe(200);
    expect(report.body.status).toBe('completed');
    expect(Array.isArray(report.body.report.ticks)).toBe(true);
    expect(report.body.report.ticks.length).toBe(maxTicks + 1);
    for (const t of report.body.report.ticks) {
      expect(Array.isArray(t.logs)).toBe(true);
    }

    const brief = await api(`/api/missions/${missionId}/log?view=brief`);
    expect(brief.status).toBe(200);
    expect(brief.body.view).toBe('brief');
    expect(brief.body.status).toBe('completed');
  }, 60000);
}, 180000);
