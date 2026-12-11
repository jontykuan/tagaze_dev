import { FastifyInstance } from 'fastify';
import { fileDb, StoredCharacter } from '../db/fileDb';
import { logAuditEvent } from '../utils/auditLogger';
import { hashPassword, verifyPassword, generateAuthToken, verifyAuthToken } from '../utils/cryptoAuth';
import { issueSsoTicket, consumeSsoTicket } from '../../domain/auth/ssoTicketService';

// [STEP9] Legacy Fastify 路由的密鑰來源：process.env.AUTH_SALT／
// AUTH_SECRET（與 Worker env 同名、部署時同一組 secrets）。未設定
// 直接拋錯，不補預設值、不 fallback；測試由測試檔自行設定
// process.env（測試專用值，只在測試行程內有效）。
function authSalt(): string {
  if (!process.env.AUTH_SALT) throw new Error('AUTH_SALT is not configured');
  return process.env.AUTH_SALT;
}

function authSecret(): string {
  if (!process.env.AUTH_SECRET) throw new Error('AUTH_SECRET is not configured');
  return process.env.AUTH_SECRET;
}


export async function authRoutes(server: FastifyInstance) {
  // 1. Email + Password Login
  server.post('/api/auth/login', async (request, reply) => {
    const { email, password } = request.body as { email?: string; password?: string };

    if (!email || !password) {
      return reply.status(400).send({
        error: 'Missing Credentials',
        message: '請輸入電子郵件與密碼。'
      });
    }

    let user = fileDb.findUserByEmail(email);
    if (!user) {
      logAuditEvent('AUTH', email, 'LOGIN_FAILED', { reason: 'user_not_found' });
      return reply.status(401).send({
        error: 'Unauthorized',
        message: '帳號不存在，請先進行註冊。'
      });
    } else if (!(await verifyPassword(password, user.passwordHash, authSalt()))) {
      logAuditEvent('AUTH', user.id, 'LOGIN_FAILED', { reason: 'wrong_pwd' });
      return reply.status(401).send({
        error: 'Unauthorized',
        message: '密碼錯誤。'
      });
    }

    logAuditEvent('AUTH', user.id, 'LOGIN_SUCCESS', { email: user.email });
    const characters = fileDb.getCharactersForUser(user.id);
    const token = await generateAuthToken(user.id, authSecret());

    return reply.status(200).send({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        characterIds: user.characterIds
      },
      characters
    });
  });

  // 2. Email + Password Registration
  server.post('/api/auth/register', async (request, reply) => {
    const { email, password } = request.body as { email?: string; password?: string };

    if (!email || !password) {
      return reply.status(400).send({
        error: 'Missing Credentials',
        message: '請輸入電子郵件與密碼。'
      });
    }

    const existing = fileDb.findUserByEmail(email);
    if (existing) {
      return reply.status(409).send({
        error: 'Conflict',
        message: '此電子郵件已被註冊。'
      });
    }

    const user = fileDb.createUser(email, await hashPassword(password, authSalt()));
    logAuditEvent('AUTH', user.id, 'REGISTER', { email: user.email });
    const token = await generateAuthToken(user.id, authSecret());

    return reply.status(200).send({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        characterIds: []
      },
      characters: []
    });
  });

  // 3. Select Active Character
  server.post('/api/auth/select-character', async (request, reply) => {
    const { characterId } = request.body as { characterId: string };

    if (!characterId) {
      return reply.status(400).send({
        error: 'Missing characterId',
        message: '請指定角色編號。'
      });
    }

    const char = fileDb.getCharacterById(characterId);
    if (!char) {
      return reply.status(404).send({
        error: 'Not Found',
        message: '找不到指定角色。'
      });
    }

    return reply.status(200).send({
      success: true,
      character: char
    });
  });

  // 4. Save Character Progress
  server.post('/api/auth/save-character', async (request, reply) => {
    const { character } = request.body as { character: StoredCharacter };

    if (!character || !character.id) {
      return reply.status(400).send({
        error: 'Invalid Data',
        message: '缺少角色資料或 ID。'
      });
    }

    const existing = fileDb.getCharacterById(character.id);
    if (existing) {
      if (character.silver !== undefined && character.silver > (existing.silver || 0) + 1000) {
        character.silver = existing.silver; // Reject illegal currency inflation
      }
      if (!character.userId) {
        character.userId = existing.userId;
      }
    }

    fileDb.saveCharacter(character);

    return reply.status(200).send({
      success: true,
      savedAt: new Date().toISOString()
    });
  });

  // 5. Test Accounts List (For Admin & Testing)
  server.get('/api/auth/test-accounts', async (_request, reply) => {
    const accounts = Object.values(fileDb.data.users).map(u => ({
      id: u.id,
      email: u.email,
      characterCount: u.characterIds.length,
      characters: u.characterIds.map(cid => {
        const c = fileDb.getCharacterById(cid);
        return c ? { id: c.id, playerName: c.playerName, level: c.level } : null;
      }).filter(Boolean)
    }));

    return reply.status(200).send({
      success: true,
      accounts
    });
  });

  // 6. Existing Clerk Auth Handshake & Sync (Backward Compatible)
  server.post('/api/auth/sync', async (request, reply) => {
    const { clerkUserId, email, deviceUuid, playerName, race, gender } = request.body as {
      clerkUserId?: string;
      email?: string;
      deviceUuid?: string;
      playerName?: string;
      race?: string;
      gender?: string;
    };

    if (!clerkUserId && !deviceUuid) {
      return reply.status(400).send({
        error: 'Missing Identifier',
        message: 'Either clerkUserId or deviceUuid must be provided.'
      });
    }

    const userSnapshot = {
      userId: clerkUserId || `guest_${deviceUuid}`,
      clerkUserId: clerkUserId || null,
      deviceUuid: deviceUuid || null,
      email: email || null,
      isGuest: !clerkUserId,
      character: {
        id: `char_${clerkUserId || deviceUuid}`,
        playerName: playerName || null,
        race: race || null,
        gender: gender || null,
        isCreated: Boolean(playerName && race && gender),
        level: 1,
        unassignedExp: 1200,
        silverBalance: 0,
        angaraGold: 0,
        reputation: 100,
        stats: {
          str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0, spr: 0
        }
      }
    };

    return reply.status(200).send({
      success: true,
      message: clerkUserId ? 'Clerk 帳號連線驗證成功' : '遊客帳號連線成功',
      user: userSnapshot
    });
  });

  // 7. Account Binding API
  server.post('/api/auth/bind', async (request, reply) => {
    const { deviceUuid, clerkUserId } = request.body as {
      deviceUuid: string;
      clerkUserId: string;
    };

    if (!deviceUuid || !clerkUserId) {
      return reply.status(400).send({
        error: 'Invalid Request',
        message: 'deviceUuid and clerkUserId are required for binding.'
      });
    }

    return reply.status(200).send({
      success: true,
      message: `成功將遊客裝置 (${deviceUuid}) 綁定至 Clerk 帳號 (${clerkUserId})！`,
      boundAt: new Date().toISOString()
    });
  });

  // 8. Issue Cross-End SSO Ticket
  server.post('/api/auth/sso-ticket', async (request, reply) => {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: '未提供有效認證憑證。'
      });
    }
    const token = authHeader.replace('Bearer ', '').trim();
    const verified = await verifyAuthToken(token, authSecret());
    if (!verified) {
      return reply.status(401).send({
        error: 'Unauthorized',
        message: '憑證無效或已過期。'
      });
    }

    const { characterId } = (request.body || {}) as { characterId?: string };
    const user = fileDb.data.users[verified.userId];
    if (!user) {
      return reply.status(404).send({
        error: 'Not Found',
        message: '找不到對應冒險者帳號。'
      });
    }

    const targetCharId = characterId || (user.characterIds.length > 0 ? user.characterIds[0] : `char_${user.id}`);
    const ssoTicket = issueSsoTicket(user.id, targetCharId);

    logAuditEvent('AUTH', user.id, 'ISSUE_SSO_TICKET', { characterId: targetCharId, ticket: ssoTicket });

    return reply.status(200).send({
      success: true,
      ssoTicket
    });
  });

  // 9. Consume Cross-End SSO Ticket
  server.post('/api/auth/sso-consume', async (request, reply) => {
    const { ssoTicket } = (request.body || {}) as { ssoTicket?: string };
    if (!ssoTicket) {
      return reply.status(400).send({
        success: false,
        error: 'MISSING_SSO_TICKET',
        message: '未提供 SSO 票券。'
      });
    }

    const result = consumeSsoTicket(ssoTicket);
    if (!result.valid) {
      return reply.status(400).send({
        success: false,
        error: 'INVALID_OR_EXPIRED_SSO_TICKET',
        message: 'SSO 票券無效或已過期。'
      });
    }

    const user = fileDb.data.users[result.userId];
    if (!user) {
      return reply.status(404).send({
        success: false,
        error: 'USER_NOT_FOUND',
        message: '票券關聯之帳號已不存在。'
      });
    }

    const character = fileDb.getCharacterById(result.characterId) || null;
    const token = await generateAuthToken(user.id, authSecret());

    logAuditEvent('AUTH', user.id, 'CONSUME_SSO_TICKET', { characterId: result.characterId });

    return reply.status(200).send({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        characterIds: user.characterIds
      },
      character
    });
  });
}
