import { describe, it, expect } from 'vitest';
import { removeFriend, acceptFriendInvite, type FriendRecord } from './friendshipEngine';

describe('Slice 22: Friendship FSM & Mutual Disconnection', () => {
  it('prevents sender from deleting a pending invite', () => {
    const listA: FriendRecord[] = [{ targetId: 'char_b', status: 'pending_acceptance' }];
    const listB: FriendRecord[] = [];

    const res = removeFriend(listA, listB, 'char_a', 'char_b');
    expect('error' in res).toBe(true);
    if ('error' in res) {
      expect(res.error).toBe('PENDING_INVITE_LOCKED');
    }
  });

  it('unilaterally deleting an accepted friend causes mutual disconnection', () => {
    const listA: FriendRecord[] = [{ targetId: 'char_b', status: 'accepted' }, { targetId: 'char_c', status: 'accepted' }];
    const listB: FriendRecord[] = [{ targetId: 'char_a', status: 'accepted' }];

    const res = removeFriend(listA, listB, 'char_a', 'char_b');
    expect('error' in res).toBe(false);
    if (!('error' in res)) {
      expect(res.listA.find(f => f.targetId === 'char_b')).toBeUndefined();
      expect(res.listA.length).toBe(1);
      expect(res.listB.find(f => f.targetId === 'char_a')).toBeUndefined();
      expect(res.listB.length).toBe(0);
    }
  });

  it('accepts pending invite and establishes mutual accepted status', () => {
    const listA: FriendRecord[] = [{ targetId: 'char_b', status: 'pending_acceptance' }];
    const listB: FriendRecord[] = [];

    const res = acceptFriendInvite(listA, listB, 'char_a', 'char_b');
    expect(res.listA.find(f => f.targetId === 'char_b')?.status).toBe('accepted');
    expect(res.listB.find(f => f.targetId === 'char_a')?.status).toBe('accepted');
  });
});
