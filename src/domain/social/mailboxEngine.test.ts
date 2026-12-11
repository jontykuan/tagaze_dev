import { describe, it, expect } from 'vitest';
import { deliverMail, type MailItem } from './mailboxEngine';

describe('Slice 24: Tri-Partition Mailbox with FIFO Eviction', () => {
  it('delivers mail under capacity without eviction', () => {
    const inbox: MailItem[] = [];
    const mail: MailItem = { id: 'm1', category: 'friends', title: 'Hi', content: 'Greeting', isRead: false, isLocked: false, createdAt: 100 };

    const res = deliverMail(inbox, mail);
    expect('bounced' in res).toBe(false);
    if (!('bounced' in res)) {
      expect(res.inbox.length).toBe(1);
      expect(res.inbox[0].id).toBe('m1');
    }
  });

  it('evicts oldest unlocked read mail via FIFO when partition reaches 50', () => {
    const inbox: MailItem[] = [];
    for (let i = 0; i < 50; i++) {
      inbox.push({
        id: `m_${i}`,
        category: 'friends',
        title: `Mail ${i}`,
        content: 'test',
        isRead: true,
        isLocked: i === 0, // oldest is locked
        createdAt: 1000 + i
      });
    }

    const newMail: MailItem = { id: 'm_new', category: 'friends', title: 'New', content: 'test', isRead: false, isLocked: false, createdAt: 2000 };
    const res = deliverMail(inbox, newMail);

    expect('bounced' in res).toBe(false);
    if (!('bounced' in res)) {
      expect(res.inbox.length).toBe(50);
      expect(res.inbox.find(m => m.id === 'm_0')).toBeDefined(); // locked preserved
      expect(res.inbox.find(m => m.id === 'm_1')).toBeUndefined(); // oldest unlocked read evicted
      expect(res.inbox.find(m => m.id === 'm_new')).toBeDefined();
    }
  });

  it('bounces mail when partition is 50 and all mails are non-evictable', () => {
    const inbox: MailItem[] = [];
    for (let i = 0; i < 50; i++) {
      inbox.push({
        id: `m_${i}`,
        category: 'friends',
        title: `Mail ${i}`,
        content: 'test',
        isRead: false, // all unread
        isLocked: true, // all locked
        createdAt: 1000 + i
      });
    }

    const newMail: MailItem = { id: 'm_new', category: 'friends', title: 'New', content: 'test', isRead: false, isLocked: false, createdAt: 2000 };
    const res = deliverMail(inbox, newMail);

    expect('bounced' in res).toBe(true);
    if ('bounced' in res) {
      expect(res.bounced).toBe(true);
      expect(res.reason).toBe('MAILBOX_FULL_NON_EVICTABLE');
    }
  });

  it('important mails bypass capacity limit and are never evicted', () => {
    const inbox: MailItem[] = [];
    for (let i = 0; i < 50; i++) {
      inbox.push({ id: `imp_${i}`, category: 'important', title: 'Story', content: 'x', isRead: true, isLocked: false, createdAt: 1000 + i });
    }
    const storyMail: MailItem = { id: 'imp_51', category: 'important', title: 'Act 1', content: 'x', isRead: false, isLocked: false, createdAt: 2000 };
    const res = deliverMail(inbox, storyMail);

    expect('bounced' in res).toBe(false);
    if (!('bounced' in res)) {
      expect(res.inbox.length).toBe(51);
    }
  });
});
