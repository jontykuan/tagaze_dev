export interface FriendRecord { targetId: string; status: 'pending_acceptance' | 'accepted'; }

export function removeFriend(listA: FriendRecord[], listB: FriendRecord[], idA: string, idB: string) {
  const itemA = listA.find(f => f.targetId === idB);
  if (itemA?.status === 'pending_acceptance') return { error: 'PENDING_INVITE_LOCKED' as const };
  return {
    listA: listA.filter(f => f.targetId !== idB),
    listB: listB.filter(f => f.targetId !== idA)
  };
}

export function acceptFriendInvite(listA: FriendRecord[], listB: FriendRecord[], idA: string, idB: string) {
  return {
    listA: listA.map(f => f.targetId === idB ? { ...f, status: 'accepted' as const } : f),
    listB: [...listB.filter(f => f.targetId !== idA), { targetId: idA, status: 'accepted' as const }]
  };
}
