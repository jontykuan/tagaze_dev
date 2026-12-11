import { describe, it, expect } from 'vitest';
import { PartyValidationEngine } from './partyValidationEngine';
import { PartyPosition } from './types';

describe('PartyValidationEngine (TDD)', () => {
  describe('Story Commission Validation', () => {
    it('should allow valid story party with exact configured quota and valid actions', () => {
      const result = PartyValidationEngine.evaluate({
        commissionId: 'CM40001',
        isStoryCommission: true,
        totalRecommendedMembers: 2,
        positionsQuota: { vanguard: 1, support: 1, guerrilla: 0, midfielder: 0, rearguard: 0 },
        members: [
          {
            id: 'player',
            name: '艾爾文',
            position: 'vanguard',
            phaseActions: { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] }
          },
          {
            id: 'hiruru',
            name: '希魯魯',
            position: 'support',
            phaseActions: { 1: ['支援'], 2: ['作業'], 3: ['支援'] }
          }
        ]
      });

      expect(result.canDepart).toBe(true);
      expect(result.hasQuotaOverflow).toBe(false);
      expect(result.invalidActionMembers).toEqual([]);
    });

    it('should flag invalid action when Vanguard selects 支援 in Phase 1', () => {
      const result = PartyValidationEngine.evaluate({
        commissionId: 'CM40001',
        isStoryCommission: true,
        totalRecommendedMembers: 2,
        positionsQuota: { vanguard: 1, support: 1, guerrilla: 0, midfielder: 0, rearguard: 0 },
        members: [
          {
            id: 'player',
            name: '艾爾文',
            position: 'vanguard',
            phaseActions: { 1: ['支援'], 2: ['戰鬥'], 3: ['搜索'] }
          },
          {
            id: 'hiruru',
            name: '希魯魯',
            position: 'support',
            phaseActions: { 1: ['支援'], 2: ['作業'], 3: ['支援'] }
          }
        ]
      });

      expect(result.canDepart).toBe(false);
      expect(result.invalidActionMembers).toContain('player');
    });

    it('should flag quota overflow when configured members exceed recommendation', () => {
      const result = PartyValidationEngine.evaluate({
        commissionId: 'CM40001',
        isStoryCommission: true,
        totalRecommendedMembers: 2,
        positionsQuota: { vanguard: 2, support: 1, guerrilla: 0, midfielder: 0, rearguard: 0 },
        members: [
          {
            id: 'player',
            name: '艾爾文',
            position: 'vanguard',
            phaseActions: { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] }
          }
        ]
      });

      expect(result.hasQuotaOverflow).toBe(true);
      expect(result.canDepart).toBe(false);
    });

    it('should require specific support NPC if requiredNpcIds is specified', () => {
      const resultWithoutRequiredNpc = PartyValidationEngine.evaluate({
        commissionId: 'CM40001',
        isStoryCommission: true,
        totalRecommendedMembers: 2,
        requiredNpcIds: ['npc_hiruru'],
        members: [
          {
            id: 'player',
            name: '艾爾文',
            position: 'vanguard',
            phaseActions: { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] }
          },
          {
            id: 'other_npc',
            name: '其他隊友',
            position: 'support',
            phaseActions: { 1: ['支援'], 2: ['作業'], 3: ['支援'] }
          }
        ]
      });
      expect(resultWithoutRequiredNpc.canDepart).toBe(false);

      const resultWithRequiredNpc = PartyValidationEngine.evaluate({
        commissionId: 'CM40001',
        isStoryCommission: true,
        totalRecommendedMembers: 2,
        requiredNpcIds: ['npc_hiruru'],
        members: [
          {
            id: 'player',
            name: '艾爾文',
            position: 'vanguard',
            phaseActions: { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] }
          },
          {
            id: 'npc_hiruru',
            name: '希魯魯',
            position: 'support',
            phaseActions: { 1: ['支援'], 2: ['作業'], 3: ['支援'] }
          }
        ]
      });
      expect(resultWithRequiredNpc.canDepart).toBe(true);
    });
  });

  describe('Standard Repeatable Party Commission Validation', () => {
    it('allows solo departure without minimum party threshold', () => {
      const result = PartyValidationEngine.evaluate({
        commissionId: 'CM40201',
        isStoryCommission: false,
        members: [
          {
            id: 'solo_player',
            name: '獨行俠',
            position: 'guerrilla',
            phaseActions: { 1: ['戰鬥'], 2: ['作業'], 3: ['戰鬥'] }
          }
        ]
      });

      expect(result.canDepart).toBe(true);
      expect(result.hasQuotaOverflow).toBe(false);
      expect(result.invalidActionMembers).toEqual([]);
    });

    it('allows a large party up to 8 members', () => {
      const members = Array.from({ length: 8 }, (_, i) => ({
        id: `member_${i + 1}`,
        name: `Adventurer_${i + 1}`,
        position: 'center' as const,
        phaseActions: { 1: ['戰鬥'], 2: ['作業'], 3: ['戰鬥'] }
      }));

      const result = PartyValidationEngine.evaluate({
        commissionId: 'CM40201',
        isStoryCommission: false,
        members
      });

      expect(result.canDepart).toBe(true);
      expect(result.hasQuotaOverflow).toBe(false);
      expect(result.invalidActionMembers).toEqual([]);
    });

    it('flags quota overflow when party exceeds 8 members', () => {
      const members = Array.from({ length: 9 }, (_, i) => ({
        id: `member_${i + 1}`,
        name: `Adventurer_${i + 1}`,
        position: 'center' as const,
        phaseActions: { 1: ['戰鬥'], 2: ['作業'], 3: ['戰鬥'] }
      }));

      const result = PartyValidationEngine.evaluate({
        commissionId: 'CM40201',
        isStoryCommission: false,
        members
      });

      expect(result.canDepart).toBe(false);
      expect(result.hasQuotaOverflow).toBe(true);
    });

    it('disallows departure when member count is 0', () => {
      const result = PartyValidationEngine.evaluate({
        commissionId: 'CM40201',
        isStoryCommission: false,
        members: []
      });

      expect(result.canDepart).toBe(false);
    });
  });
});