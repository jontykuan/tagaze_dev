import { describe, it, expect, beforeEach } from 'vitest';
import { server } from './index';
import { fileDb } from './db/fileDb';

describe('Fastify Game Server API Tests', () => {
  beforeEach(() => {
    fileDb.reset();
  });
  it('should return 200 OK and valid health payload on /api/health', async () => {
    const response = await server.inject({
      method: 'GET',
      url: '/api/health',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.status).toBe('ok');
    expect(body.game).toBe('TAGAZE');
    expect(body.version).toBe('0.8.0');
  });

  it('should return Act 1 story status on /api/story/status', async () => {
    const response = await server.inject({
      method: 'GET',
      url: '/api/story/status',
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.act).toBe(1);
    expect(body.location).toBe('聖都醫務室');
    expect(body.npc).toContain('希魯魯');
  });

  it('should serve single-port SPA web assets on GET /', async () => {
    const response = await server.inject({
      method: 'GET',
      url: '/',
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('text/html');
  });

  it('should handle Guest auth sync via deviceUuid', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/auth/sync',
      payload: {
        deviceUuid: 'device_mac_12345'
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    expect(body.user.isGuest).toBe(true);
    expect(body.user.character.playerName).toBeNull();
    expect(body.user.character.isCreated).toBe(false);
  });

  it('should handle Clerk Auth sync via clerkUserId', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/auth/sync',
      payload: {
        clerkUserId: 'user_2HlaYPWHcC0LFYAoGNMnIAAYkFX',
        email: 'player@example.com'
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    expect(body.user.isGuest).toBe(false);
    expect(body.user.clerkUserId).toBe('user_2HlaYPWHcC0LFYAoGNMnIAAYkFX');
  });

  it('should bind Guest deviceUuid to Clerk account', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/auth/bind',
      payload: {
        deviceUuid: 'device_mac_12345',
        clerkUserId: 'user_2HlaYPWHcC0LFYAoGNMnIAAYkFX'
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    expect(body.message).toContain('成功將遊客裝置');
  });

  it('should gate Stir Underground forum board with Stir Token header', async () => {
    // 1. Without Token (returns 404 per F-06 security specification)
    const resWithout = await server.inject({
      method: 'GET',
      url: '/api/forum/boards/stir_underground/posts'
    });
    expect(resWithout.statusCode).toBe(404);

    // 2. With Token
    const resWith = await server.inject({
      method: 'GET',
      url: '/api/forum/boards/stir_underground/posts',
      headers: {
        'x-stir-token': 'stir_secret_token_val'
      }
    });
    expect(resWith.statusCode).toBe(200);
    const body = JSON.parse(resWith.payload);
    expect(body.posts.length).toBeGreaterThan(0);
    expect(body.posts[0].title).toContain('甦醒者集結');
  });

  it('should process auction bidding with escrow locking', async () => {
    fileDb.saveCharacter({
      id: 'buyer_99',
      userId: 'user_tester',
      name: '競標買家',
      level: 1,
      gender: 'male',
      race: 'human',
      background: null,
      silver: 1000,
      reputation: 0,
      ancientGold: 0,
      exp: 0,
      flags: {},
      skills: {},
      attributes: { STR: 10, AGI: 10, VIT: 10, INT: 10, DEX: 10, LUK: 10, SPR: 10 },
      createdAt: ''
    } as any);
    const response = await server.inject({
      method: 'POST',
      url: '/api/forum/posts/post_auction_1/bid',
      payload: {
        bidderId: 'buyer_99',
        bidderName: '競標買家',
        bidAmount: 650
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    expect(body.currentHighestBid).toBe(650);
    expect(body.reply.escrowLocked).toBe(true);
  });

  it('should process chat messages and format emotion slash commands', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/chat/messages',
      payload: {
        channelId: 'party',
        senderId: 'char_10',
        senderName: '戰士巴尼',
        content: '/sigh'
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    expect(body.message.content).toContain('戰士巴尼 深深嘆了一口氣。');
  });

  it('should handle weighted voting with leader 2-vote credit', async () => {
    // Leader votes option opt_a
    const response = await server.inject({
      method: 'POST',
      url: '/api/events/evt_sandstorm/vote',
      payload: {
        characterId: 'leader_1',
        optionId: 'opt_a',
        isLeader: true
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    const optA = body.event.options.find((o: any) => o.id === 'opt_a');
    expect(optA.voteCount).toBe(2);
  });

  it('should allow valid scoped action on POST /api/game/action', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/game/action',
      payload: {
        action: 'facility:blacksmith',
        characterId: 'char_tester'
      }
    });

    expect(response.statusCode).toBe(200);
    const body = JSON.parse(response.payload);
    expect(body.success).toBe(true);
    expect(body.action).toBe('facility:blacksmith');
  });

  it('should reject un-afforded action on POST /api/game/action with 403 and fresh viewport', async () => {
    const response = await server.inject({
      method: 'POST',
      url: '/api/game/action',
      payload: {
        action: 'unauthorized_hack_action',
        characterId: 'char_tester'
      }
    });

    expect(response.statusCode).toBe(403);
    const body = JSON.parse(response.payload);
    expect(body.error).toBe('ACTION_NOT_AFFORDED');
    expect(body.message).toBe('[拒絕] 當前狀態無法執行該操作。');
    expect(body.viewport).toContain('=== [STATUS] ===');
    expect(body.viewport).toContain('=== [ACTIONS] ===');
    expect(body.viewport).toContain('char_tester');
  });
});
