import { describe, it, expect, beforeEach } from 'vitest';
import { server } from '../index';
import { fileDb } from '../db/fileDb';

describe('Character Skill Thresholds & Gambit Eradication (Slice 14 & Slice A2)', () => {
  beforeEach(() => {
    fileDb.reset();
  });

  it('creates a character with skillThresholds instead of gambitRules and saves thresholds', async () => {
    const res = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: {
        userId: 'user_vn_test',
        playerName: '席恩',
        gender: 'male',
        race: 'human'
      }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.payload);
    expect(body.character.skillThresholds).toBeDefined();
    expect(body.character.gambitRules).toBeUndefined();

    const charId = body.character.id;

    const putRes = await server.inject({
      method: 'PUT',
      url: `/api/characters/${charId}/skills/thresholds`,
      payload: {
        skillThresholds: {
          'SK10102': 'ALWAYS',
          'SK30102': 'HP_BELOW_50'
        }
      }
    });

    expect(putRes.statusCode).toBe(200);
    const putBody = JSON.parse(putRes.payload);
    expect(putBody.success).toBe(true);
    expect(putBody.skillThresholds['SK30102']).toBe('HP_BELOW_50');
  });

  it('supports skillThresholdMode and 3 formulaSlots persistence', async () => {
    const res = await server.inject({
      method: 'POST',
      url: '/api/characters',
      payload: {
        userId: 'user_vn_mode_test',
        playerName: '索恩',
        gender: 'male',
        race: 'human'
      }
    });
    const charId = JSON.parse(res.payload).character.id;

    const putRes = await server.inject({
      method: 'PUT',
      url: `/api/characters/${charId}/skills/thresholds`,
      payload: {
        skillThresholdMode: 'advanced',
        skillThresholds: {
          'SK10102': { slot: 1 }
        },
        formulaSlots: [
          [{ metric: 'HP_PCT', op: '<', value: 40 }],
          null,
          null
        ]
      }
    });

    expect(putRes.statusCode).toBe(200);
    const putBody = JSON.parse(putRes.payload);
    expect(putBody.skillThresholdMode).toBe('advanced');
    expect(putBody.formulaSlots[0][0].metric).toBe('HP_PCT');

    const getRes = await server.inject({
      method: 'GET',
      url: `/api/characters/${charId}`
    });
    const getBody = JSON.parse(getRes.payload);
    expect(getBody.character.skillThresholdMode).toBe('advanced');
    expect(getBody.character.formulaSlots[0][0].value).toBe(40);
  });
});
