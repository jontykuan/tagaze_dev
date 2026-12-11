import type {
  PartyRoom,
  TacticalPosition,
  DepartureMode,
  LootContract,
  PositionAssignmentMode,
  TargetDemand,
  CharacterSnapshot,
  PartyMember,
  ApplicantCard
} from '../mission/types';

export const POSITION_LABELS: Record<string, string> = {
  vanguard: '前鋒',
  guerrilla: '游擊',
  aider: '輔助',
  rearguard: '後衛'
};

export interface CreatePartyRoomParams {
  regionId: string;
  commissionId: string;
  commissionTitle: string;
  leaderSnapshot: CharacterSnapshot;
  targets: TargetDemand[];
  positionsQuota: Partial<Record<TacticalPosition, number>> | Record<string, number>;
  positionAssignmentMode: PositionAssignmentMode;
  departureMode: DepartureMode;
  minLevel?: number;
  password?: string;
  timedTargetTimeband?: string;
  autoFullTargetCount?: number;
  lootContract: LootContract;
}

export function validatePartyPositionsQuota(quota: Partial<Record<TacticalPosition, number>> | Record<string, number>): boolean {
  const total = Object.values(quota).reduce((sum: number, count: any) => sum + (Number(count) || 0), 0);
  return total >= 1 && total <= 8;
}

export function createPartyRoom(params: CreatePartyRoomParams): PartyRoom {
  const leaderMember: PartyMember = {
    characterId: params.leaderSnapshot.id,
    name: params.leaderSnapshot.name,
    level: params.leaderSnapshot.level,
    race: params.leaderSnapshot.race,
    position: 'vanguard', // Default leader position
    isReady: true,
    isObserved: true,
    snapshot: params.leaderSnapshot
  };

  const initialChatMessage = {
    id: `msg_${Date.now()}_0`,
    senderId: 'system',
    senderName: '公會告示',
    content: `【隊伍建立】隊長 ${params.leaderSnapshot.name} 發起了「${params.commissionTitle}」的冒險招募。`,
    type: 'system' as const,
    timestamp: Date.now()
  };

  return {
    id: `party_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    regionId: params.regionId,
    commissionId: params.commissionId,
    commissionTitle: params.commissionTitle,
    leaderId: params.leaderSnapshot.id,
    leaderName: params.leaderSnapshot.name,
    leaderLevel: params.leaderSnapshot.level,
    targets: params.targets,
    positionsQuota: params.positionsQuota,
    positionAssignmentMode: params.positionAssignmentMode,
    departureMode: params.departureMode,
    timedTargetTimeband: params.timedTargetTimeband,
    autoFullTargetCount: params.autoFullTargetCount,
    minLevel: params.minLevel || 1,
    password: params.password,
    lootContract: params.lootContract,
    status: 'recruiting',
    members: [leaderMember],
    applicantCards: [],
    chatMessages: [initialChatMessage],
    createdAt: Date.now()
  };
}

export function applyToPartyWithCard(
  room: PartyRoom,
  applicantSnapshot: CharacterSnapshot,
  intendedPosition: TacticalPosition
): PartyRoom {
  const applicantCard: ApplicantCard = {
    applicantId: applicantSnapshot.id,
    name: applicantSnapshot.name,
    level: applicantSnapshot.level,
    race: applicantSnapshot.race,
    intendedPosition,
    snapshot: applicantSnapshot,
    appliedAt: Date.now()
  };

  const cardMessage = {
    id: `msg_card_${Date.now()}`,
    senderId: applicantSnapshot.id,
    senderName: applicantSnapshot.name,
    content: `【冒險者名片申請】${applicantSnapshot.name} (Lv.${applicantSnapshot.level} ${applicantSnapshot.race}) 申請加入，意向崗位：[${POSITION_LABELS[intendedPosition]}]。`,
    type: 'card_applicant' as const,
    cardPayload: applicantCard,
    timestamp: Date.now()
  };

  return {
    ...room,
    applicantCards: [...room.applicantCards, applicantCard],
    chatMessages: [...room.chatMessages, cardMessage]
  };
}

export function reviewApplicantCard(
  room: PartyRoom,
  applicantId: string,
  approved: boolean
): PartyRoom {
  const card = room.applicantCards.find((c: any) => c.applicantId === applicantId);
  const remainingCards = room.applicantCards.filter((c: any) => c.applicantId !== applicantId);

  if (!approved || !card) {
    const rejectMsg = {
      id: `msg_${Date.now()}`,
      senderId: 'system',
      senderName: '系統',
      content: `【申請回絕】隊長回絕了 ${card?.name || '冒險者'} 的入隊申請。`,
      type: 'system' as const,
      timestamp: Date.now()
    };
    return {
      ...room,
      applicantCards: remainingCards,
      chatMessages: [...room.chatMessages, rejectMsg]
    };
  }

  const newMember: PartyMember = {
    characterId: card.applicantId,
    name: card.name,
    level: card.level,
    race: card.race,
    position: card.intendedPosition,
    isReady: true,
    isObserved: false,
    snapshot: card.snapshot
  };

  const joinMsg = {
    id: `msg_${Date.now()}`,
    senderId: 'system',
    senderName: '系統',
    content: `【成員入隊】${card.name} 通過隊長審核，正式就任【${POSITION_LABELS[card.intendedPosition]}】！`,
    type: 'system' as const,
    timestamp: Date.now()
  };

  return {
    ...room,
    members: [...room.members, newMember],
    applicantCards: remainingCards,
    chatMessages: [...room.chatMessages, joinMsg]
  };
}

export function assignMemberPosition(
  room: PartyRoom,
  characterId: string,
  targetPosition: TacticalPosition
): PartyRoom {
  const updatedMembers = room.members.map((m: any) => {
    if (m.characterId === characterId) {
      return { ...m, position: targetPosition };
    }
    return m;
  });

  const member = room.members.find((m: any) => m.characterId === characterId);
  const assignMsg = {
    id: `msg_${Date.now()}`,
    senderId: 'system',
    senderName: '系統',
    content: `【崗位調度】隊長已將 ${member?.name || '成員'} 的戰術崗位指派為【${POSITION_LABELS[targetPosition]}】。`,
    type: 'system' as const,
    timestamp: Date.now()
  };

  return {
    ...room,
    members: updatedMembers,
    chatMessages: [...room.chatMessages, assignMsg]
  };
}

export function checkDepartureReadiness(room: PartyRoom): boolean {
  if (room.members.length === 0) return false;

  if (room.departureMode === 'manual_captain') {
    return true; // Captain can depart anytime
  }

  if (room.departureMode === 'vote_ready') {
    // Over half consensus with leader 2x tiebreaker weight
    let yesWeight = 0;
    let totalWeight = 0;
    room.members.forEach((m: any) => {
      const weight = m.characterId === room.leaderId ? 2 : 1;
      totalWeight += weight;
      if (m.isReady) yesWeight += weight;
    });
    return yesWeight > totalWeight / 2;
  }

  if (room.departureMode === 'auto_full') {
    const targetCount = room.autoFullTargetCount || Object.values(room.positionsQuota).reduce((a: any, b: any) => Number(a) + Number(b), 0);
    return room.members.length >= targetCount;
  }

  if (room.departureMode === 'timed') {
    return true; // Controlled by timeband scheduler
  }

  return false;
}

export function calculatePresenceProficiencyBonus(baseGain: number, isObserved: boolean): number {
  if (!isObserved) return baseGain;
  // +5% proficiency growth rate
  return Math.round(baseGain * 1.05 * 100) / 100;
}
