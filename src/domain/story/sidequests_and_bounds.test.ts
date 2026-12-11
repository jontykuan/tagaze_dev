import { describe, it, expect, beforeEach } from 'vitest';
import { terminalStore } from '../../mobile/store/terminalStore';
import { SEEDED_QUEST_ACTS, SEEDED_FRIENDS, SEEDED_MAILS } from '../../server/db/gameData';
import { gameDataRepo } from '../../server/db/repository';

describe('Sidequests, Bounds, Incident Voting & Mail Integration Test Suite', () => {
  beforeEach(() => {
    terminalStore.resetAccountData();
  });

  describe('1. First Chapter Sidequests & S1~S7 Progression', () => {
    it('should have all 5 persistent sidequest act definitions in SEEDED_QUEST_ACTS', () => {
      const barbaryActs = SEEDED_QUEST_ACTS.filter(a => a.id.startsWith('act_10101_'));
      expect(barbaryActs.length).toBeGreaterThanOrEqual(7); // S1 ~ S7 (and Phase 2)

      const mumuActs = SEEDED_QUEST_ACTS.filter(a => a.id.startsWith('act_10102_'));
      expect(mumuActs.length).toBeGreaterThanOrEqual(2);

      const coupleActs = SEEDED_QUEST_ACTS.filter(a => a.id.startsWith('act_10103_'));
      expect(coupleActs.length).toBeGreaterThanOrEqual(1);

      const focaActs = SEEDED_QUEST_ACTS.filter(a => a.id.startsWith('act_10104_'));
      expect(focaActs.length).toBeGreaterThanOrEqual(1);

      const kaidraActs = SEEDED_QUEST_ACTS.filter(a => a.id.startsWith('act_10105_'));
      expect(kaidraActs.length).toBeGreaterThanOrEqual(1);
    });

    it('should allow progressing through Barbary necklace sidequest S1 to S7', () => {
      terminalStore.setCurrentStoryActId('act_10101_01');
      expect(terminalStore.currentStoryActId).toBe('act_10101_01');

      // Progress node by node
      terminalStore.setStoryNodeIndex(1);
      expect(terminalStore.currentStoryNodeIndex).toBe(1);

      terminalStore.completeAct('act_10101_01');
      expect(terminalStore.completedActs).toContain('act_10101_01');

      terminalStore.setCurrentStoryActId('act_10101_06');
      expect(terminalStore.currentStoryActId).toBe('act_10101_06');
    });
  });

  describe('2. Companion Friends & [bound] Social Invitation', () => {
    it('should list all 4 canonical story companions', () => {
      terminalStore.completedActs = ['act_10000_06'];
      const friends = terminalStore.dbFriends;
      expect(friends.length).toBe(4);
      expect(friends.map(f => f.name)).toContain('波波米勒');
      expect(friends.map(f => f.name)).toContain('安達姆');
      expect(friends.map(f => f.name)).toContain('帕孚拉底');
      expect(friends.map(f => f.name)).toContain('亞德菈');
      expect(friends.every(f => f.friendType === 'COMPANION')).toBe(true);
    });

    it('should invite companion friends to specific party positions', () => {
      const pafuladi = SEEDED_FRIENDS.find(f => f.id === 'CH000000000000000103' || f.slug === 'companion_pafuladi')!;
      const bobo = SEEDED_FRIENDS.find(f => f.id === 'CH000000000000000101' || f.slug === 'companion_bobo_miller')!;

      terminalStore.inviteFriendToParty(pafuladi, 'support');
      expect(terminalStore.invitedFriends.length).toBe(1);
      expect(terminalStore.invitedFriends[0].friendId).toBe(pafuladi.id);
      expect(terminalStore.invitedFriends[0].position).toBe('support');

      terminalStore.inviteFriendToParty(bobo, 'vanguard');
      expect(terminalStore.invitedFriends.length).toBe(2);

      // Remove friend
      terminalStore.removeFriendFromParty(pafuladi.id);
      expect(terminalStore.invitedFriends.length).toBe(1);
      expect(terminalStore.invitedFriends[0].friendId).toBe(bobo.id);
    });
  });

  describe('3. Incident Asynchronous Voting System', () => {
    it('should trigger and cast incident vote properly', () => {
      terminalStore.triggerIncidentVoting('古代落石塌方', '前方坑道發生劇烈震動與落石，請選擇應對方案！');
      expect(terminalStore.activeVotingEvent).not.toBeNull();
      expect(terminalStore.activeVotingEvent?.title).toBe('古代落石塌方');

      const firstOptId = terminalStore.activeVotingEvent!.options[0].id;
      terminalStore.castIncidentVote(firstOptId);

      const votedOpt = terminalStore.activeVotingEvent!.options.find(o => o.id === firstOptId);
      expect(votedOpt?.voteCount).toBeGreaterThan(0);

      const resolved = terminalStore.resolveIncidentVoting();
      expect(resolved).not.toBeNull();
      expect(terminalStore.activeVotingEvent).toBeNull();
    });
  });

  describe('4. Mail System & Reward Claiming', () => {
    it('should claim mail rewards and add silver and items to inventory', async () => {
      const initialSilver = terminalStore.character.silver;
      const initialItemCount = terminalStore.inventory.length;

      const res = await terminalStore.claimMailReward('ML00001');
      expect(res.success).toBe(true);
      expect(terminalStore.character.silver).toBe(initialSilver + 500);
      expect(terminalStore.inventory.some(i => i.itemId === 'CS90001')).toBe(true);

      // Second claim should fail (already claimed)
      const res2 = await terminalStore.claimMailReward('ML00001');
      expect(res2.success).toBe(false);
    });
  });
});
