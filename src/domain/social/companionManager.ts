import type { MasterFriend } from '../../data/friends';

export function isCompanionFriend(friend: MasterFriend): boolean {
  return friend.friendType === 'COMPANION';
}

export function canDeleteFriend(friend: MasterFriend): boolean {
  return !isCompanionFriend(friend);
}

export function calculateEffectiveFriendCount(friends: MasterFriend[]): number {
  return friends.filter(f => !isCompanionFriend(f)).length;
}
