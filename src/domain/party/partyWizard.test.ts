import { describe, it, expect } from 'vitest';
import {
  createPartyRoom,
  validatePartyPositionsQuota,
  applyToPartyWithCard,
  reviewApplicantCard,
  assignMemberPosition,
  checkDepartureReadiness,
  calculatePresenceProficiencyBonus
} from './partyWizard';
import type { PartyRoom, TacticalPosition, CharacterSnapshot } from '../mission/types';

const mockSnapshot: CharacterSnapshot = {
  id: 'char_01',
  name: '勇者艾爾文',
  race: 'human',
  background: 'commoner',
  level: 3,
  attributes: { STR: 12, VIT: 10, AGI: 10, INT: 8, DEX: 10, LUK: 10, SPR: 10 },
  derivedStats: { maxHp: 120, maxMp: 50, phyAtk: 24, magAtk: 16, phyDef: 10, magDef: 8, speed: 10, critRate: 0.05, hitRate: 0.95, dodgeRate: 0.05, loadCapacity: 50 },
  snapshotTimestamp: new Date().toISOString()
};

describe('Party Wizard & Tactical Positions Test Suite', () => {
  it('should validate positions quota not exceeding 8 members', () => {
    const validQuota: Record<TacticalPosition, number> = {
      vanguard: 2,
      guerrilla: 1,
      midfielder: 2,
      support: 1,
      rearguard: 2
    };
    expect(validatePartyPositionsQuota(validQuota)).toBe(true);

    const invalidQuota: Record<TacticalPosition, number> = {
      vanguard: 3,
      guerrilla: 2,
      midfielder: 2,
      support: 2,
      rearguard: 1
    };
    expect(validatePartyPositionsQuota(invalidQuota)).toBe(false);
  });

  it('should create a party room with 3-step foldout configurations', () => {
    const room = createPartyRoom({
      regionId: 'ankala_city',
      commissionId: 'CM40001',
      commissionTitle: '安迦羅平原第一次委託討伐',
      leaderSnapshot: mockSnapshot,
      targets: [{ target: '黏液球', demand: 8 }],
      positionsQuota: { vanguard: 2, guerrilla: 1, midfielder: 2, support: 1, rearguard: 2 },
      positionAssignmentMode: 'self_select',
      departureMode: 'manual_captain',
      minLevel: 1,
      lootContract: 'sorted_contribution'
    });

    expect(room.id).toBeDefined();
    expect(room.leaderId).toBe('char_01');
    expect(room.members.length).toBe(1);
    expect(room.members[0].position).toBe('vanguard');
    expect(room.status).toBe('recruiting');
  });

  it('should submit applicant card and allow captain approval/rejection', () => {
    const room = createPartyRoom({
      regionId: 'ankala_city',
      commissionId: 'CM40001',
      commissionTitle: '安迦羅平原第一次委託討伐',
      leaderSnapshot: mockSnapshot,
      targets: [{ target: '黏液球', demand: 8 }],
      positionsQuota: { vanguard: 1, guerrilla: 1, midfielder: 1, support: 1, rearguard: 1 },
      positionAssignmentMode: 'self_select',
      departureMode: 'manual_captain',
      minLevel: 1,
      lootContract: 'equal_split'
    });

    const applicantSnapshot: CharacterSnapshot = {
      ...mockSnapshot,
      id: 'char_02',
      name: '神官賽蓮娜',
      level: 2
    };

    // Apply with card
    const roomWithApplicant = applyToPartyWithCard(room, applicantSnapshot, 'support');
    expect(roomWithApplicant.applicantCards.length).toBe(1);
    expect(roomWithApplicant.chatMessages.some((m: any) => m.type === 'card_applicant')).toBe(true);

    // Captain approves
    const approvedRoom = reviewApplicantCard(roomWithApplicant, 'char_02', true);
    expect(approvedRoom.applicantCards.length).toBe(0);
    expect(approvedRoom.members.length).toBe(2);
    expect(approvedRoom.members.find((m: any) => m.characterId === 'char_02')?.position).toBe('support');

    // Reject flow test
    const applicant3: CharacterSnapshot = { ...mockSnapshot, id: 'char_03', name: '狂戰士巴哈姆' };
    const roomWithApp3 = applyToPartyWithCard(approvedRoom, applicant3, 'guerrilla');
    const rejectedRoom = reviewApplicantCard(roomWithApp3, 'char_03', false);
    expect(rejectedRoom.members.some((m: any) => m.characterId === 'char_03')).toBe(false);
  });

  it('should allow captain to assign positions in captain_assigned mode', () => {
    const room = createPartyRoom({
      regionId: 'ankala_city',
      commissionId: 'CM40001',
      commissionTitle: '安迦羅平原第一次委託討伐',
      leaderSnapshot: mockSnapshot,
      targets: [{ target: '黏液球', demand: 8 }],
      positionsQuota: { vanguard: 1, guerrilla: 1, midfielder: 1, support: 1, rearguard: 0 },
      positionAssignmentMode: 'captain_assigned',
      departureMode: 'manual_captain',
      minLevel: 1,
      lootContract: 'equal_split'
    });

    // Add unpositioned member
    const roomWithMember: PartyRoom = {
      ...room,
      members: [
        ...room.members,
        {
          characterId: 'char_04',
          name: '斥候索林',
          level: 2,
          race: 'halfling',
          isReady: true,
          isObserved: false,
          snapshot: { ...mockSnapshot, id: 'char_04', name: '斥候索林' }
        }
      ]
    };

    const assignedRoom = assignMemberPosition(roomWithMember, 'char_04', 'guerrilla');
    expect(assignedRoom.members.find((m: any) => m.characterId === 'char_04')?.position).toBe('guerrilla');
  });

  it('should evaluate departure triggers correctly with 2x captain tiebreaker in vote_ready', () => {
    const room = createPartyRoom({
      regionId: 'ankala_city',
      commissionId: 'CM40001',
      commissionTitle: '安迦羅平原第一次委託討伐',
      leaderSnapshot: mockSnapshot,
      targets: [{ target: '黏液球', demand: 8 }],
      positionsQuota: { vanguard: 1, guerrilla: 1, midfielder: 1, support: 1, rearguard: 0 },
      positionAssignmentMode: 'self_select',
      departureMode: 'vote_ready',
      minLevel: 1,
      lootContract: 'equal_split'
    });

    // 2 members: Leader (Ready, 2 votes) + Member (Not ready, 1 vote)
    const roomWith2: PartyRoom = {
      ...room,
      members: [
        { ...room.members[0], isReady: true },
        {
          characterId: 'char_05',
          name: '隊員B',
          level: 2,
          race: 'human',
          isReady: false,
          isObserved: false,
          snapshot: { ...mockSnapshot, id: 'char_05' }
        }
      ]
    };

    // Leader vote (2) > Member vote (1), total votes = 3, yes = 2 (over 50%) -> can depart!
    expect(checkDepartureReadiness(roomWith2)).toBe(true);
  });

  it('should calculate +5% presence proficiency bonus when observed', () => {
    const baseProficiencyGain = 1.0; // 1.0%
    const unobservedGain = calculatePresenceProficiencyBonus(baseProficiencyGain, false);
    const observedGain = calculatePresenceProficiencyBonus(baseProficiencyGain, true);

    expect(unobservedGain).toBe(1.0);
    expect(observedGain).toBe(1.05);
  });
});
