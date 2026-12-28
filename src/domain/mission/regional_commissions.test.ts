import { describe, it, expect } from 'vitest';
import { SEEDED_COMMISSIONS, SEEDED_ITEMS } from '../../server/db/gameData';
import { UnifiedMissionEngine } from './unifiedMissionEngine';
import { createCharacter } from '../character/character';

describe('Regional Repeatable Commissions Test Suite (24 Commissions across 3 Regions)', () => {
  const character = {
    ...createCharacter('雷納德', 'human', 'noble'),
    level: 10,
    attributes: { STR: 30, AGI: 25, VIT: 30, INT: 20, DEX: 25, LUK: 15, SPR: 20 }
  };

  it('should verify all 42+ commissions (legacy/story + regional + Ankala 3x3) are seeded', () => {
    expect(SEEDED_COMMISSIONS.length).toBeGreaterThanOrEqual(42);
    
    // Check 3 Regions
    const plainsComms = SEEDED_COMMISSIONS.filter(c => c.regionId === 'ankala_plains' || c.regionId === 'ankala_sewers');
    const oasisComms = SEEDED_COMMISSIONS.filter(c => c.regionId === 'sios_oasis' || c.regionId === 'timeyara_desert');
    const forestComms = SEEDED_COMMISSIONS.filter(c => c.regionId === 'mist_forest');

    expect(plainsComms.length).toBeGreaterThanOrEqual(17);
    expect(oasisComms.length).toBeGreaterThanOrEqual(8);
    expect(forestComms.length).toBeGreaterThanOrEqual(8);
  });

  it('should verify all 14 new monster drop materials are in SEEDED_ITEMS', () => {
    const requiredItemKeys = [
      'MT41005', 'MT41003', 'MT31003', 'MT91002',
      'MT31004', 'MT41002', 'MT41001',
      'MT21008', 'MT31002', 'MT21009',
      'MT31001', 'MT21010', 'MT22002', 'MT32001'
    ];

    for (const key of requiredItemKeys) {
      const item = SEEDED_ITEMS.find(i => i.id === key);
      expect(item).toBeDefined();
      expect(item?.itemType).toBe('MATERIAL');
    }
  });

  it('should execute Region 1 Plains & Sewers Gathering, Hunting, and Escort commissions', () => {
    // 1. Gathering
    const gatherComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40201')!;
    expect(gatherComm).toBeDefined();
    const gatherRes = UnifiedMissionEngine.executeCommission(gatherComm, character, []);
    expect(gatherRes.success).toBe(true);
    expect(gatherRes.totalTicks).toBe(4);

    // 2. Hunting (Ants)
    const huntComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40205')!;
    expect(huntComm).toBeDefined();
    const huntRes = UnifiedMissionEngine.executeCommission(huntComm, character, []);
    expect(huntRes.success).toBe(true);
    expect(huntRes.totalTicks).toBe(6);

    // 3. Escort (Blacksmith Cart)
    const escortComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40208')!;
    expect(escortComm).toBeDefined();
    const escortRes = UnifiedMissionEngine.executeCommission(escortComm, character, []);
    expect(escortRes.success).toBe(true);
    expect(escortRes.totalTicks).toBe(7);
  });

  it('should execute Region 2 Sios Oasis & Desert Gathering, Hunting, and Escort commissions', () => {
    // 1. Gathering (Reed)
    const gatherComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40209')!;
    expect(gatherComm).toBeDefined();
    const gatherRes = UnifiedMissionEngine.executeCommission(gatherComm, character, []);
    expect(gatherRes.success).toBe(true);

    // 2. Hunting (Scorpions & Sandworms)
    const huntComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40213')!;
    expect(huntComm).toBeDefined();
    const huntRes = UnifiedMissionEngine.executeCommission(huntComm, character, []);
    expect(huntRes.success).toBe(true);

    // 3. Escort (Caravan)
    const escortComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40216')!;
    expect(escortComm).toBeDefined();
    const escortRes = UnifiedMissionEngine.executeCommission(escortComm, character, []);
    expect(escortRes.success).toBe(true);
  });

  it('should execute Region 3 Qiluya Forest Gathering, Hunting, and Escort commissions', () => {
    // 1. Gathering (Wood & Bark)
    const gatherComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40218')!;
    expect(gatherComm).toBeDefined();
    const gatherRes = UnifiedMissionEngine.executeCommission(gatherComm, character, []);
    expect(gatherRes.success).toBe(true);

    // 2. Hunting (Ghost Wolves & Bears)
    const huntComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40222')!;
    expect(huntComm).toBeDefined();
    const huntRes = UnifiedMissionEngine.executeCommission(huntComm, character, []);
    expect(huntRes.success).toBe(true);
    expect(huntRes.totalTicks).toBe(8);

    // 3. Escort (Lumber Cart)
    const escortComm = SEEDED_COMMISSIONS.find(c => c.id === 'CM40224')!;
    expect(escortComm).toBeDefined();
    const escortRes = UnifiedMissionEngine.executeCommission(escortComm, character, []);
    expect(escortRes.success).toBe(true);
    expect(escortRes.totalTicks).toBe(7);
  });

  it('should verify and execute all 9 Ankala 3x3 repeatable commissions (Rank F, E, D)', () => {
    const ankala3x3Ids = [
      'CM40401',
      'CM40402',
      'CM40403',
      'CM40404',
      'CM40405',
      'CM40406',
      'CM40407',
      'CM40408',
      'CM40409'
    ];

    for (const commId of ankala3x3Ids) {
      const comm = SEEDED_COMMISSIONS.find(c => c.id === commId);
      expect(comm).toBeDefined();
      const numCode = parseInt(comm!.id.slice(2), 10);
      expect(numCode).toBeGreaterThanOrEqual(40401);
      expect(numCode).toBeLessThanOrEqual(40409);
      expect(comm?.phases).toHaveLength(3);

      // Verify reputation invariants: F=0, E=1, D=2
      if (comm?.rank === 'F') {
        expect(comm.rewardReputation).toBe(0);
        expect(comm.recommendedMembers).toBe(1);
        const totalTicks = comm.phases?.reduce((sum, p) => sum + p.ticksCount, 0);
        expect(totalTicks).toBe(4);
      } else if (comm?.rank === 'E') {
        expect(comm.rewardReputation).toBe(1);
        expect(comm.recommendedMembers).toBe(3);
        const totalTicks = comm.phases?.reduce((sum, p) => sum + p.ticksCount, 0);
        expect(totalTicks).toBe(6);
      } else if (comm?.rank === 'D') {
        expect(comm.rewardReputation).toBe(2);
        const totalTicks = comm.phases?.reduce((sum, p) => sum + p.ticksCount, 0);
        expect(totalTicks).toBe(6);
      }

      // Execute via UnifiedMissionEngine
      const res = UnifiedMissionEngine.executeCommission(comm!, character, []);
      expect(res.success).toBe(true);
      expect(res.logEvents.length).toBeGreaterThan(0);
    }
  });
});

