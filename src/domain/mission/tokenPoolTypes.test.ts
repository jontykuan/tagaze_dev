import { describe, it, expect } from 'vitest';
import {
  processHostileRemoval,
  type HostileToken
} from './tokenPoolTypes';

describe('TokenPoolTypes & Hostile Removal Filter', () => {
  const dummyHostile: HostileToken = {
    id: 'hostile_1',
    kind: 'hostile',
    name: '暗渠溝鼠',
    hp: 0,
    maxHp: 50,
    lootTableId: 'drop_rat_common'
  };

  it('spawns a carcass token when hostile is defeated', () => {
    const result = processHostileRemoval(dummyHostile, 'defeated');
    expect(result.removedHostileId).toBe('hostile_1');
    expect(result.spawnedCarcass).toBeDefined();
    expect(result.spawnedCarcass?.kind).toBe('carcass');
    expect(result.spawnedCarcass?.originHostileId).toBe('hostile_1');
    expect(result.spawnedCarcass?.lootTableId).toBe('drop_rat_common');
  });

  it('does not spawn a carcass token when hostile is expelled', () => {
    const result = processHostileRemoval({ ...dummyHostile, hp: 30 }, 'expelled');
    expect(result.removedHostileId).toBe('hostile_1');
    expect(result.spawnedCarcass).toBeUndefined();
  });
});
