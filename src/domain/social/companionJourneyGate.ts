import type { MasterFriend } from '../../data/friends';

export function isCompanionInvitable(
  companion: MasterFriend,
  missionType: 'group' | 'story',
  isJourneyActive: boolean = false
): boolean {
  const isOnJourney = isJourneyActive || companion.status === 'on_journey';
  if (isOnJourney && missionType === 'group') {
    return false;
  }
  return true;
}
