import type { FastifyPluginAsync } from 'fastify';
import { db } from '../db/inMemoryDb';
import { fileDb } from '../db/fileDb';
import { calculateFriendCapacity, canAddFriend } from '../../domain/social/friendCapacityEvaluator';
import { removeFriend, acceptFriendInvite } from '../../domain/social/friendshipEngine';
import { serializeCharacterCard, freezeCombatSnapshot, assemblePartyApplication } from '../../domain/social/characterCardSnapshot';
import { deliverMail, type MailItem } from '../../domain/social/mailboxEngine';

function findCharByIdOrHash(idOrHash: string): any {
  if (!idOrHash) return undefined;
  let char = db.characters.get(idOrHash);
  if (char) return char;
  char = fileDb.getCharacterById(idOrHash);
  if (char) return char;
  const allChars = [...Array.from(db.characters.values()), ...fileDb.getAllCharacters()];
  return allChars.find((c: any) => c.hashId === idOrHash || c.id === idOrHash);
}

function persistCharacter(char: any) {
  if (!char?.id) return;
  db.characters.set(char.id, char);
  try { fileDb.saveCharacter(char); } catch {}
}

export const socialRoutes: FastifyPluginAsync = async (server) => {
  // GET /api/social/card/:hashId - Get business card & snapshot
  server.get<{ Params: { hashId: string } }>('/api/social/card/:hashId', async (req, reply) => {
    const char = findCharByIdOrHash(req.params.hashId);
    if (!char) return reply.status(404).send({ error: 'CHARACTER_NOT_FOUND', message: '[錯誤] 找不到該角色名片。' });
    const card = serializeCharacterCard(char, char.title, char.bio);
    const snapshot = freezeCombatSnapshot(char);
    return { success: true, card, snapshot };
  });

  // POST /api/social/card/update - Update character title & bio
  server.post<{ Body: { characterId: string; title?: string; bio?: string } }>('/api/social/card/update', async (req, reply) => {
    const { characterId, title, bio } = req.body || {};
    const char = findCharByIdOrHash(characterId);
    if (!char) return reply.status(404).send({ error: 'CHARACTER_NOT_FOUND', message: '[錯誤] 角色不存在。' });
    if (typeof title === 'string') char.title = title.slice(0, 30);
    if (typeof bio === 'string') char.bio = bio.slice(0, 100);
    persistCharacter(char);
    return { success: true, card: serializeCharacterCard(char, char.title, char.bio) };
  });

  // GET /api/social/friends/:characterId - List friends with populated cards
  server.get<{ Params: { characterId: string } }>('/api/social/friends/:characterId', async (req, reply) => {
    const char = findCharByIdOrHash(req.params.characterId);
    if (!char) return reply.status(404).send({ error: 'CHARACTER_NOT_FOUND', message: '[錯誤] 角色不存在。' });
    const friends = (char.friends || []).map((f: any) => {
      const target = findCharByIdOrHash(f.targetId);
      const card = target ? serializeCharacterCard(target, target.title, target.bio) : null;
      return { ...f, card };
    });
    const maxCapacity = calculateFriendCapacity(char.peakReputation || 0);
    return { success: true, count: friends.length, maxCapacity, friends };
  });

  // POST /api/social/friends/invite - Send friend invite
  server.post<{ Body: { characterId: string; targetHashId: string } }>('/api/social/friends/invite', async (req, reply) => {
    const { characterId, targetHashId } = req.body || {};
    const sender = findCharByIdOrHash(characterId);
    const target = findCharByIdOrHash(targetHashId);
    if (!sender || !target) return reply.status(404).send({ error: 'NOT_FOUND', message: '[錯誤] 找不到指定角色。' });
    if (sender.id === target.id) return reply.status(400).send({ error: 'CANNOT_INVITE_SELF', message: '[拒絕] 無法加自己為好友。' });

    sender.friends = sender.friends || [];
    target.friends = target.friends || [];
    target.mailbox = target.mailbox || [];

    if (!canAddFriend(sender.friends.length, sender.peakReputation || 0)) {
      return reply.status(400).send({ error: 'FRIEND_CAPACITY_REACHED', message: '[錯誤] 您的好友數量已達上限。' });
    }
    if (sender.friends.some((f: any) => f.targetId === target.id)) {
      return reply.status(400).send({ error: 'ALREADY_EXISTS', message: '[拒絕] 已在好友清單中或邀請待處理中。' });
    }

    sender.friends.push({ targetId: target.id, status: 'pending_acceptance' });
    const inviteMail: MailItem = {
      id: `mail_inv_${Date.now()}`,
      category: 'strangers',
      title: `[好友邀請] 來自 ${sender.playerName || sender.name}`,
      content: `${sender.playerName || sender.name} 請求加您為好友。`,
      isRead: false,
      isLocked: false,
      createdAt: Date.now(),
      inviteSenderId: sender.id,
      inviteSenderHashId: sender.hashId
    } as any;

    const mailRes = deliverMail(target.mailbox, inviteMail);
    if ('bounced' in mailRes) {
      sender.friends = sender.friends.filter((f: any) => f.targetId !== target.id);
      return reply.status(400).send({ error: 'MAILBOX_BOUNCED', message: '[退件] 對方信箱已滿，無法接收邀請。' });
    }
    target.mailbox = mailRes.inbox;
    persistCharacter(sender);
    persistCharacter(target);
    return { success: true, message: `[邀請送出] 已向 ${target.playerName || target.name} 發送好友申請。` };
  });

  // POST /api/social/friends/respond - Accept or reject invite
  server.post<{ Body: { characterId: string; inviteSenderId: string; action: 'accept' | 'reject'; mailId?: string } }>('/api/social/friends/respond', async (req, reply) => {
    const { characterId, inviteSenderId, action, mailId } = req.body || {};
    const responder = findCharByIdOrHash(characterId);
    const sender = findCharByIdOrHash(inviteSenderId);
    if (!responder || !sender) return reply.status(404).send({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' });

    responder.mailbox = responder.mailbox || [];
    if (mailId) responder.mailbox = responder.mailbox.filter((m: any) => m.id !== mailId);

    if (action === 'reject') {
      sender.friends = (sender.friends || []).filter((f: any) => f.targetId !== responder.id);
      persistCharacter(sender);
      persistCharacter(responder);
      return { success: true, action: 'rejected', message: '[已拒絕] 好友邀請已駁回。' };
    }

    if (!canAddFriend((sender.friends || []).length, sender.peakReputation || 0)) {
      persistCharacter(responder);
      return reply.status(400).send({ error: 'SENDER_FRIEND_CAPACITY_FULL', message: '[錯誤] 對方好友數量已達上限。' });
    }
    if (!canAddFriend((responder.friends || []).length, responder.peakReputation || 0)) {
      return reply.status(400).send({ error: 'SELF_FRIEND_CAPACITY_FULL', message: '[錯誤] 您的好友數量已達上限。' });
    }

    const { listA, listB } = acceptFriendInvite(sender.friends || [], responder.friends || [], sender.id, responder.id);
    sender.friends = listA;
    responder.friends = listB;
    persistCharacter(sender);
    persistCharacter(responder);
    return { success: true, action: 'accepted', message: '[已接受] 雙方已成為好友。' };
  });

  // DELETE /api/social/friends/:characterId/:targetId - Mutual disconnection
  server.delete<{ Params: { characterId: string; targetId: string } }>('/api/social/friends/:characterId/:targetId', async (req, reply) => {
    const { characterId, targetId } = req.params;
    const charA = findCharByIdOrHash(characterId);
    const charB = findCharByIdOrHash(targetId);
    if (!charA || !charB) return reply.status(404).send({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' });

    const res = removeFriend(charA.friends || [], charB.friends || [], charA.id, charB.id);
    if ('error' in res) {
      return reply.status(400).send({ error: res.error, message: '[拒絕] 該邀請尚在等待對方接受，無法刪除。' });
    }
    charA.friends = res.listA;
    charB.friends = res.listB;
    persistCharacter(charA);
    persistCharacter(charB);
    return { success: true, message: '[雙向失聯] 已解除雙方好友關係。' };
  });

  // GET /api/social/mail/:characterId - Fetch mailbox
  server.get<{ Params: { characterId: string } }>('/api/social/mail/:characterId', async (req, reply) => {
    const char = findCharByIdOrHash(req.params.characterId);
    if (!char) return reply.status(404).send({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' });
    return { success: true, mailbox: char.mailbox || [] };
  });

  // POST /api/social/mail/send - Send mail
  server.post<{ Body: { characterId: string; targetHashId: string; title: string; content: string } }>('/api/social/mail/send', async (req, reply) => {
    const { characterId, targetHashId, title, content } = req.body || {};
    const sender = findCharByIdOrHash(characterId);
    const target = findCharByIdOrHash(targetHashId);
    if (!sender || !target) return reply.status(404).send({ error: 'NOT_FOUND', message: '[錯誤] 找不到目標角色。' });

    const isFriend = (sender.friends || []).some((f: any) => f.targetId === target.id && f.status === 'accepted');
    const category = isFriend ? 'friends' : 'strangers';
    const newMail: MailItem = {
      id: `mail_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      category,
      title: title || '(無主旨)',
      content: content || '',
      isRead: false,
      isLocked: false,
      createdAt: Date.now()
    };

    target.mailbox = target.mailbox || [];
    const res = deliverMail(target.mailbox, newMail);
    if ('bounced' in res) {
      return reply.status(400).send({ error: 'MAILBOX_BOUNCED', message: '[退件] 對方信箱已滿且無法自動清理，信件已被退回。' });
    }
    target.mailbox = res.inbox;
    persistCharacter(target);
    return { success: true, mailId: newMail.id, message: '[信件已送達] 寄件成功。' };
  });

  // POST /api/social/mail/lock - Toggle mail lock
  server.post<{ Body: { characterId: string; mailId: string; isLocked: boolean } }>('/api/social/mail/lock', async (req, reply) => {
    const { characterId, mailId, isLocked } = req.body || {};
    const char = findCharByIdOrHash(characterId);
    if (!char) return reply.status(404).send({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' });
    char.mailbox = (char.mailbox || []).map((m: any) => m.id === mailId ? { ...m, isLocked: Boolean(isLocked) } : m);
    persistCharacter(char);
    return { success: true, mailId, isLocked: Boolean(isLocked) };
  });

  // DELETE /api/social/mail/:characterId/:mailId - Delete mail
  server.delete<{ Params: { characterId: string; mailId: string } }>('/api/social/mail/:characterId/:mailId', async (req, reply) => {
    const { characterId, mailId } = req.params;
    const char = findCharByIdOrHash(characterId);
    if (!char) return reply.status(404).send({ error: 'NOT_FOUND', message: '[錯誤] 角色不存在。' });
    const targetMail = (char.mailbox || []).find((m: any) => m.id === mailId);
    if (targetMail?.category === 'important') {
      return reply.status(400).send({ error: 'CANNOT_DELETE_IMPORTANT', message: '[拒絕] 重要信件無法刪除。' });
    }
    char.mailbox = (char.mailbox || []).filter((m: any) => m.id !== mailId);
    persistCharacter(char);
    return { success: true, message: '[刪除成功] 信件已自收件匣移除。' };
  });
};
