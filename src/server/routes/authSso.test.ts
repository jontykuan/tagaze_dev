import { describe, it, expect, beforeEach } from 'vitest';
import { server } from '../index';
import { fileDb } from '../db/fileDb';
import { generateAuthToken } from '../utils/cryptoAuth';
import { resetSsoTicketStore } from '../../domain/auth/ssoTicketService';

// [STEP9] Legacy Fastify 路由讀 process.env.AUTH_SALT／AUTH_SECRET；
// 測試專用值（只在測試行程內有效，與 testUtils.TEST_AUTH_* 同值）。
process.env.AUTH_SALT = 'tagaze-test-salt';
process.env.AUTH_SECRET = 'tagaze-test-secret';

describe('SSO Ticket API Routes', () => {
  beforeEach(() => {
    fileDb.reset();
    resetSsoTicketStore();
  });

  it('issues an SSO ticket for an authenticated user', async () => {
    const user = fileDb.createUser('sso_test@tagaze.internal', 'pwd');
    const char = {
      id: 'char_sso_1',
      userId: user.id,
      playerName: '冒險者SSO',
      race: 'human' as const,
      gender: 'male' as const,
      level: 1,
      exp: 0,
      silver: 100,
      stats: { str: 10, dex: 10, agi: 10, int: 10, vit: 10, spr: 10, luk: 10 },
      learnedSkills: [],
      equippedSkills: [],
      inventory: [],
      pouchSlots: ['', ''] as [string, string]
    };
    fileDb.saveCharacter(char as any);
    const token = await generateAuthToken(user.id, 'tagaze-test-secret');

    const res = await server.inject({
      method: 'POST',
      url: '/api/auth/sso-ticket',
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        characterId: char.id
      }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.success).toBe(true);
    expect(body.ssoTicket).toMatch(/^sso_/);
  });

  it('consumes a valid SSO ticket, returning user session and character', async () => {
    const user = fileDb.createUser('sso_test2@tagaze.internal', 'pwd');
    const char = {
      id: 'char_sso_2',
      userId: user.id,
      playerName: '冒險者SSO2',
      race: 'elf' as const,
      gender: 'female' as const,
      level: 1,
      exp: 0,
      silver: 200,
      stats: { str: 10, dex: 10, agi: 10, int: 10, vit: 10, spr: 10, luk: 10 },
      learnedSkills: [],
      equippedSkills: [],
      inventory: [],
      pouchSlots: ['', ''] as [string, string]
    };
    fileDb.saveCharacter(char as any);
    const token = await generateAuthToken(user.id, 'tagaze-test-secret');

    // 1. Issue
    const issueRes = await server.inject({
      method: 'POST',
      url: '/api/auth/sso-ticket',
      headers: {
        authorization: `Bearer ${token}`
      },
      payload: {
        characterId: char.id
      }
    });
    const ticket = JSON.parse(issueRes.payload).ssoTicket;

    // 2. Consume
    const consumeRes = await server.inject({
      method: 'POST',
      url: '/api/auth/sso-consume',
      payload: {
        ssoTicket: ticket
      }
    });

    expect(consumeRes.statusCode).toBe(200);
    const body = JSON.parse(consumeRes.payload);
    expect(body.success).toBe(true);
    expect(body.token).toBeDefined();
    expect(body.user.id).toBe(user.id);
    expect(body.character.id).toBe(char.id);

    // 3. Second consume fails (single-use)
    const secondRes = await server.inject({
      method: 'POST',
      url: '/api/auth/sso-consume',
      payload: {
        ssoTicket: ticket
      }
    });
    expect(secondRes.statusCode).toBe(400);
    const secondBody = JSON.parse(secondRes.payload);
    expect(secondBody.success).toBe(false);
    expect(secondBody.error).toBe('INVALID_OR_EXPIRED_SSO_TICKET');
  });

  it('rejects unauthenticated requests to issue SSO ticket', async () => {
    const res = await server.inject({
      method: 'POST',
      url: '/api/auth/sso-ticket',
      payload: {
        characterId: 'any_char'
      }
    });

    expect(res.statusCode).toBe(401);
  });
});
