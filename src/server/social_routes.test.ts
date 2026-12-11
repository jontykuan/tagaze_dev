import { describe, it, expect, beforeEach } from 'vitest';
import { server } from './index';
import { db } from './db/inMemoryDb';
import { fileDb } from './db/fileDb';

describe('Social Routes Integration Tests', () => {
  beforeEach(() => {
    db.characters.clear();
    fileDb.reset();
  });

  it('rejects duplicate character nickname and produces 6-char lowercase hashId', async () => {
    // 1. Create first character
    const res1 = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: { userId: 'u_1', playerName: '卡特琳娜', gender: 'female', race: 'human' }
    });
    expect(res1.statusCode).toBe(200);
    const body1 = JSON.parse(res1.payload);
    expect(body1.character.hashId).toMatch(/^[0-9a-z]{6}$/);

    // 2. Attempt to create duplicate character with same nickname
    const res2 = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: { userId: 'u_2', playerName: '卡特琳娜', gender: 'female', race: 'elf' }
    });
    expect(res2.statusCode).toBe(400);
    const body2 = JSON.parse(res2.payload);
    expect(body2.error).toBe('NICKNAME_COLLISION');
    expect(body2.message).toBe('[系統] 該暱稱已被其他冒險者登記。');
  });

  it('allows nickname re-use after original character is deleted', async () => {
    const res1 = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: { userId: 'u_1', playerName: '流浪者', gender: 'male', race: 'human' }
    });
    const charId = JSON.parse(res1.payload).character.id;

    // Delete character
    const delRes = await server.inject({
      method: 'DELETE',
      url: `/api/characters/${charId}`
    });
    expect(delRes.statusCode).toBe(200);

    // Re-create with same name
    const res2 = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: { userId: 'u_2', playerName: '流浪者', gender: 'male', race: 'human' }
    });
    expect(res2.statusCode).toBe(200);
  });

  it('supports full friendship lifecycle: invite, mail delivery, acceptance, and mutual deletion', async () => {
    // Create charA and charB
    const c1 = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: { userId: 'u_a', playerName: '冒險者A', gender: 'male', race: 'human' }
    });
    const charA = JSON.parse(c1.payload).character;

    const c2 = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: { userId: 'u_b', playerName: '冒險者B', gender: 'female', race: 'human' }
    });
    const charB = JSON.parse(c2.payload).character;

    // A invites B
    const inviteRes = await server.inject({
      method: 'POST',
      url: '/api/social/friends/invite',
      payload: { characterId: charA.id, targetHashId: charB.hashId }
    });
    expect(inviteRes.statusCode).toBe(200);

    // Check B mailbox for invite mail
    const mailRes = await server.inject({
      method: 'GET',
      url: `/api/social/mail/${charB.id}`
    });
    const mailbox = JSON.parse(mailRes.payload).mailbox;
    expect(mailbox.length).toBe(1);
    expect(mailbox[0].category).toBe('strangers');
    expect(mailbox[0].title).toContain('冒險者A');

    // B accepts invite
    const acceptRes = await server.inject({
      method: 'POST',
      url: '/api/social/friends/respond',
      payload: {
        characterId: charB.id,
        inviteSenderId: charA.id,
        action: 'accept',
        mailId: mailbox[0].id
      }
    });
    expect(acceptRes.statusCode).toBe(200);

    // Verify both have accepted status
    const fA = await server.inject({ method: 'GET', url: `/api/social/friends/${charA.id}` });
    expect(JSON.parse(fA.payload).friends[0].status).toBe('accepted');

    const fB = await server.inject({ method: 'GET', url: `/api/social/friends/${charB.id}` });
    expect(JSON.parse(fB.payload).friends[0].status).toBe('accepted');

    // Send friend mail from A to B
    const sendMail = await server.inject({
      method: 'POST',
      url: '/api/social/mail/send',
      payload: {
        characterId: charA.id,
        targetHashId: charB.hashId,
        title: '戰鬥組隊邀請',
        content: '今晚酒館見！'
      }
    });
    expect(sendMail.statusCode).toBe(200);

    const bMails = await server.inject({ method: 'GET', url: `/api/social/mail/${charB.id}` });
    const bInbox = JSON.parse(bMails.payload).mailbox;
    expect(bInbox.some((m: any) => m.category === 'friends' && m.title === '戰鬥組隊邀請')).toBe(true);

    // Mutual deletion by B
    const delRes = await server.inject({
      method: 'DELETE',
      url: `/api/social/friends/${charB.id}/${charA.id}`
    });
    expect(delRes.statusCode).toBe(200);

    const fA2 = await server.inject({ method: 'GET', url: `/api/social/friends/${charA.id}` });
    expect(JSON.parse(fA2.payload).friends.length).toBe(0);

    const fB2 = await server.inject({ method: 'GET', url: `/api/social/friends/${charB.id}` });
    expect(JSON.parse(fB2.payload).friends.length).toBe(0);
  });
});
