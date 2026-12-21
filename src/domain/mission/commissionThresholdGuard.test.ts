import { describe, it, expect } from 'vitest';
import { SEEDED_COMMISSIONS, type MasterCommission } from '../../data/commissions';
import type { Party } from './types';
import { validateCommissionDispatch } from './commissionThresholdGuard';

function makeParty(roles: Array<'vanguard' | 'support' | 'scout' | 'aider' | 'guerrilla'>): Party {
  return {
    id: 'party-1',
    leaderId: 'char-1',
    destination: 'TW10101',
    status: 'recruiting',
    rule: { type: 'open', maxMembers: 4, requiredRoles: {} },
    members: roles.map((role, i) => ({
      characterId: `char-${i + 1}`,
      name: `Member ${i + 1}`,
      role: role as Party['members'][number]['role'],
      isLeader: i === 0,
    })),
    createdAt: '2026-01-01T00:00:00Z',
  };
}

describe('validateCommissionDispatch', () => {
  it('rejects 1-member party for CM40201 (minMembers 2)', () => {
    const cm40201 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40201') as MasterCommission;
    const party = makeParty(['vanguard']);
    const result = validateCommissionDispatch(party, cm40201);
    expect(result.allowed).toBe(false);
    expect(result.errorCode).toBe('MIN_MEMBERS_NOT_MET');
  });

  it('allows CM40001 with [vanguard, support] matching lockedPositionsQuota { vanguard: 1, aider: 1 }', () => {
    const cm40001 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40001') as MasterCommission;
    const party = makeParty(['vanguard', 'support']);
    const result = validateCommissionDispatch(party, cm40001, { requireReady: false });
    expect(result.allowed).toBe(true);
  });

  it('rejects when party exceeds maxMembers', () => {
    const cm40001 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40001') as MasterCommission;
    const party = makeParty(['vanguard', 'support', 'scout', 'vanguard', 'support']);
    const result = validateCommissionDispatch(party, cm40001);
    expect(result.allowed).toBe(false);
    expect(result.errorCode).toBe('MAX_MEMBERS_EXCEEDED');
  });

  it('rejects when required role is missing (accounting for injected story NPCs)', () => {
    const cm40001 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40001') as MasterCommission;
    // Hiruru (NP05001) covers aider, so two guerrillas still miss vanguard
    const party = makeParty(['guerrilla', 'guerrilla']);
    const result = validateCommissionDispatch(party, cm40001);
    expect(result.allowed).toBe(false);
    expect(result.errorCode).toBe('REQUIRED_ROLE_MISSING');
  });

  it('counts injected story NPCs for CM40101 (2 players + 1 NPC = 3) and CM40102 (2 players + 2 NPCs = 4)', () => {
    const cm40101 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40101') as MasterCommission;
    const cm40102 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40102') as MasterCommission;
    expect(validateCommissionDispatch(makeParty(['vanguard']), cm40101).errorCode).toBe('MIN_MEMBERS_NOT_MET');
    expect(validateCommissionDispatch(makeParty(['vanguard', 'guerrilla']), cm40101).allowed).toBe(true);
    expect(validateCommissionDispatch(makeParty(['vanguard']), cm40102).errorCode).toBe('MIN_MEMBERS_NOT_MET');
    expect(validateCommissionDispatch(makeParty(['vanguard', 'guerrilla']), cm40102).allowed).toBe(true);
  });

  it('rejects when requireReady is true and isReady is not true', () => {
    const cm40001 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40001') as MasterCommission;
    const party = makeParty(['vanguard', 'support']);
    const result = validateCommissionDispatch(party, cm40001, { requireReady: true, isReady: false });
    expect(result.allowed).toBe(false);
    expect(result.errorCode).toBe('PARTY_NOT_READY');
  });

  it('PT-306: allows 1-member solo dispatch on F/E solo-friendly commissions (CM40401, CM40204) even when party rule has default requiredRoles', () => {
    const cm40401 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40401') as MasterCommission;
    const cm40204 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40204') as MasterCommission;
    const soloParty = makeParty(['vanguard']);
    soloParty.rule.requiredRoles = { vanguard: 1, guerrilla: 1 };
    expect(validateCommissionDispatch(soloParty, cm40401).allowed).toBe(true);
    expect(validateCommissionDispatch(soloParty, cm40204).allowed).toBe(true);
  });
});
