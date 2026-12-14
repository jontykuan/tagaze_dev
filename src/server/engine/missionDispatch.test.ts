import { describe, it, expect } from 'vitest';
import type { D1Store, MissionSessionRow } from '../db/d1Store';
import { dispatchParty } from './missionDispatch';
import type { Party } from '../../domain/mission/types';

function createMockStore(initialParty: Party, isReady = true) {
  let savedParty: Party = { ...initialParty };
  let savedSession: MissionSessionRow | null = null;
  const store = {
    async getPartySettings() {
      return { isReady };
    },
    async saveParty(p: Party) {
      savedParty = { ...p };
    },
    async createMissionSession(row: MissionSessionRow) {
      savedSession = { ...row };
    },
  } as unknown as D1Store;
  return { store, getParty: () => savedParty, getSession: () => savedSession };
}

function makeParty(overrides: Partial<Party> = {}): Party {
  return {
    id: 'party_test_1',
    leaderId: 'user_1',
    destination: '草原邊境',
    commissionId: 'CM40201',
    status: 'recruiting',
    rule: { type: 'open', minLevel: 1, maxMembers: 4 },
    members: [{ id: 'user_1', characterId: 'char_1', name: 'A', role: 'vanguard', isBot: false }],
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe('dispatchParty', () => {
  it('throws MIN_MEMBERS_NOT_MET and leaves party recruiting in D1 for 1-member CM40201 party', async () => {
    const party = makeParty();
    const { store, getParty } = createMockStore(party);

    await expect(dispatchParty(store, party, 'mission_1', 'CM40201')).rejects.toThrow('MIN_MEMBERS_NOT_MET');
    expect(getParty().status).toBe('recruiting');
  });

  it('uses commission.title, maxTicks=4, and phase 1 spawnMatrix pool for valid 2-member [vanguard, scout] CM40201 party', async () => {
    const party = makeParty({
      members: [
        { id: 'user_1', characterId: 'char_1', name: 'A', role: 'vanguard', isBot: false },
        { id: 'user_2', characterId: 'char_2', name: 'B', role: 'scout', isBot: true },
      ],
    });
    const { store, getParty } = createMockStore(party);

    const res = await dispatchParty(store, party, 'mission_2', 'CM40201');
    expect(res.session.maxTicks).toBe(4);
    expect(res.session.logs[0]).toContain('平原初階甘草與碎石採集');
    expect(res.session.poolSnapshot.entity + res.session.poolSnapshot.environment).toBeGreaterThan(0);
    expect(getParty().status).toBe('in_mission');
  });
});
