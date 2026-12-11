const BASE_CAPACITY = 10;
const MAX_CAPACITY = 100;
const STEP_REPUTATION = 20;
const STEP_BONUS = 3;

export function calculateFriendCapacity(peakReputation: number): number {
  const rep = Math.max(0, peakReputation || 0);
  return Math.min(MAX_CAPACITY, BASE_CAPACITY + Math.floor(rep / STEP_REPUTATION) * STEP_BONUS);
}

export function canAddFriend(currentFriendsCount: number, peakReputation: number): boolean {
  return currentFriendsCount < calculateFriendCapacity(peakReputation);
}
