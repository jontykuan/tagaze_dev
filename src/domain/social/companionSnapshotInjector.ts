import type { MasterFriend } from '../../data/friends';

export interface SnapshotInput { id: string; name: string; stats: Record<string, any>; equippedItems: string[]; equippedSkills: string[]; }

export function injectOfflineCompanion(snapshot: SnapshotInput, leaderId: string, position: string) {
  return {
    characterId: snapshot.id,
    name: snapshot.name,
    position,
    isOfflineCompanion: true,
    boundLeaderId: leaderId,
    stats: JSON.parse(JSON.stringify(snapshot.stats || {})),
    equippedItems: [...(snapshot.equippedItems || [])],
    equippedSkills: [...(snapshot.equippedSkills || [])]
  };
}

export function injectCompanionToLobbySlot(companion: MasterFriend, position: string = 'vanguard', leaderId: string = '') {
  return {
    characterId: companion.id,
    name: companion.name,
    position,
    status: 'accepted',
    isCompanion: true,
    friendType: companion.friendType,
    boundLeaderId: leaderId,
    stats: JSON.parse(JSON.stringify(companion.stats || {})),
    equippedSkills: [...(companion.equippedSkills || [])]
  };
}
