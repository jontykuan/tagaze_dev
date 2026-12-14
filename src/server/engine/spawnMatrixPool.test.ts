import { describe, expect, it } from 'vitest';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { spawnMatrixToPoolTokens } from './spawnMatrixPool';

describe('spawnMatrixToPoolTokens', () => {
  it('converts CM40201 phase 2 spawnMatrix and blankTokens into PoolTokens with unique _p2_ IDs', () => {
    const cm40201 = SEEDED_COMMISSIONS.find((c) => c.id === 'CM40201');
    expect(cm40201).toBeDefined();

    const tokens = spawnMatrixToPoolTokens(cm40201!.phases![1].spawnMatrix, 2);
    const enemies = tokens.filter((t) => t.category === 'entity' && (t.subType === 'enemy_initiative' || t.subType === 'enemy_normal'));
    const resources = tokens.filter((t) => t.category === 'entity' && t.subType === 'revealed_resource');

    expect(enemies).toHaveLength(1);
    expect(enemies[0].category === 'entity' && typeof enemies[0].attackPower === 'number' && enemies[0].attackPower > 0).toBe(true);
    expect(resources).toHaveLength(2);

    const ids = tokens.map((t) => t.id);
    expect(ids.every((id) => id.includes('_p2_'))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('expands blankTokens and environmentHazards into EnvironmentTokens', () => {
    const tokens = spawnMatrixToPoolTokens(
      {
        environmentHazards: ['env_darkness'],
        blankTokens: [{ revealedKind: 'resource', count: 2 }],
      },
      1
    );

    const hazards = tokens.filter((t) => t.category === 'environment' && t.subType === 'env_negative');
    const whiteboards = tokens.filter((t) => t.category === 'environment' && t.subType === 'whiteboard');

    expect(hazards).toHaveLength(1);
    expect(whiteboards).toHaveLength(2);
    expect(tokens.every((t) => t.id.includes('_p1_'))).toBe(true);
    expect(new Set(tokens.map((t) => t.id)).size).toBe(tokens.length);
  });
});
