import { describe, it, expect, beforeEach } from 'vitest';
import { TickScheduler } from './tickScheduler';
import { db, resetDatabase } from '../db/inMemoryDb';
import type { Party } from '../../domain/mission/types';

describe('TickScheduler Domain Integration (Slice A5)', () => {
  beforeEach(() => {
    resetDatabase();

    // Seed test character and party
    db.characters.set('char_leader', {
      id: 'char_leader',
      name: '隊長艾爾文',
      level: 1,
      attributes: { STR: 12, AGI: 10, VIT: 12, INT: 8, DEX: 10, LUK: 10, SPR: 8 },
      combatStats: { maxHp: 120, maxMp: 50 },
      skills: { 'SK10102': 10 },
      skillThresholdMode: 'simple',
      skillThresholds: {
        'SK10102': { type: 'ALWAYS' }
      },
      formulaSlots: [null, null, null]
    } as any);

    const testParty: any = {
      id: 'party_test_01',
      leaderId: 'char_leader',
      members: [
        {
          characterId: 'char_leader',
          name: '隊長艾爾文',
          role: 'vanguard',
          stance: 'offensive'
        }
      ],
      recruitmentPolicy: {
        minLevel: 1,
        allowedRoles: ['vanguard', 'support', 'scout', 'dps'],
        autoAccept: true
      },
      lootPolicy: 'need_greed',
      status: 'recruiting'
    };

    db.parties.set('party_test_01', testParty);
  });

  it('creates and advances a mission tick without legacy gambit errors', () => {
    const session = TickScheduler.createMissionSession('party_test_01', '迷霧沙原', 3);
    expect(session).toBeDefined();
    expect(session.status).toBe('in_progress');
    expect(session.currentTick).toBe(0);

    // Advance Tick 1
    const result1 = TickScheduler.advanceTick(session);
    expect(result1.tick).toBe(1);
    expect(result1.completed).toBe(false);
    expect(result1.logs.length).toBeGreaterThan(0);

    // Advance Tick 2 and Tick 3
    TickScheduler.advanceTick(session);
    const result3 = TickScheduler.advanceTick(session);

    expect(result3.tick).toBe(3);
    expect(result3.completed).toBe(true);
    expect(session.status).toBe('completed');
  });

  it('marks mission as failed and sets 2-hour restUntil cooldown when party is defeated', () => {
    const session = TickScheduler.createMissionSession('party_test_01', '死寂深淵', 3);
    session.pool.addToken({
      id: 'enemy_boss_lethal',
      category: 'entity',
      subType: 'enemy_initiative',
      name: '深淵滅團魔獸',
      hp: 9999,
      attackPower: 9999,
      damage: 9999
    });
    const result = TickScheduler.advanceTick(session);

    expect(result.completed).toBe(true);
    expect(session.status).toBe('failed');
    expect(session.restUntil).toBeDefined();
    expect(new Date(session.restUntil!).getTime()).toBeGreaterThan(Date.now() + 1000 * 60 * 60);
    expect(session.logs.some(l => l.includes('[休養]'))).toBe(true);
  });

  it('dispatches work for gathering pool and returns personalScores.hpLost', () => {
    const session = TickScheduler.createMissionSession('party_test_01', '迷霧沙原', 3);
    session.pool.getEnemies().forEach(e => session.pool.removeToken(e.id));
    session.pool.addToken({ id: 'res_1', category: 'entity', subType: 'revealed_resource', name: '鐵礦脈', hp: 10 });
    session.pool.addToken({ id: 'en_1', category: 'entity', subType: 'enemy_initiative', name: '沙蟲', hp: 100, attackPower: 15 });

    const party = db.parties.get('party_test_01')!;
    const result = TickScheduler.advanceTickWithData(session, party, db.characters);

    expect(result.settlementTokens.diligence).toBeGreaterThan(0);
    expect((result as any).personalScores['char_leader'].hpLost).toBe(15);
  });

  it('wiring-01c: TickScheduler passes equippedSkills from snapshot/character into TickPipeline and emits [技能] logs', () => {
    const leader = db.characters.get('char_leader')!;
    leader.equippedSkills = ['SK10101'];
    const session = TickScheduler.createMissionSession('party_test_01', '迷霧沙原', 3);
    const party = db.parties.get('party_test_01')!;
    const result = TickScheduler.advanceTickWithData(session, party, db.characters);

    expect(result.logs.some((l) => l.includes('[技能]'))).toBe(true);
  });
});
