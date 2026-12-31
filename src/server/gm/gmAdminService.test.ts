import { describe, it, expect, beforeEach } from 'vitest';
import { createTestD1 } from '../mcp/testUtils';
import { D1Store } from '../db/d1Store';
import { buildFullCharacter } from '../character/characterFactory';
import {
  listCharactersForGm,
  inspectCharacterForGm,
  patchCharacterForGm,
  sendGmAidMail
} from './gmAdminService';
import worker from '../../worker';
import { generateAuthToken } from '../utils/cryptoAuth';

const TEST_SALT = 'gm-test-salt';
const TEST_SECRET = 'gm-test-secret';

describe('GM Admin Character Intervention Service & Worker Routes', () => {
  let db: D1Database;
  let store: D1Store;
  let charId: string;

  beforeEach(async () => {
    db = createTestD1();
    store = new D1Store(db);
    const owner = await store.createUser('target@example.com', 'pbkdf2-sha256$100000$salt$hash');
    const char = buildFullCharacter({
      userId: owner.id,
      playerName: '測試冒險者',
      race: 'human',
      gender: 'male',
      origin: 'commoner'
    });
    char.userId = owner.id;
    await store.saveCharacter(char);
    charId = char.id;
  });

  it('lists and inspects characters with acts, skills, party, and mails', async () => {
    const list = await listCharactersForGm(store, '測試');
    expect(list.count).toBe(1);
    expect(list.characters[0].id).toBe(charId);

    const detail = await inspectCharacterForGm(store, charId);
    expect(detail?.character.playerName).toBe('測試冒險者');
    expect(detail?.completedActs).toEqual([]);
    expect(detail?.learnedSkills).toEqual([]);
  });

  it('patches progression, economy, vitals, stats, story acts, skills, items, and unsticks party', async () => {
    // Create a stuck party containing the character
    const stuckParty = {
      id: 'party_stuck_1',
      leaderId: charId,
      destination: 'ankala_city',
      commissionId: 'CM40101',
      status: 'in_mission' as const,
      rule: { type: 'open' as const, maxMembers: 4 },
      members: [{ characterId: charId, role: 'DPS' as const, isReady: true }],
      pendingApplicants: [],
      pendingInvites: [],
      createdAt: Date.now()
    };
    await store.createParty(stuckParty as any);

    const res = await patchCharacterForGm(store, charId, {
      level: 10,
      silverDelta: 2500,
      reputationDelta: 120,
      ancientGold: 5,
      stats: { str: 25, int: 18 },
      maxHp: 500,
      hp: 10,
      fullHeal: true,
      currentRegion: 'northland',
      currentStoryActId: 'act_20000_01',
      addCompletedActs: ['act_10000_00', 'act_10000_01'],
      setStoryChoices: { ch1_faction: 'noble' },
      addSkills: ['SK30101'],
      grantItems: [{ itemId: 'CS11001', quantity: 5 }],
      forceLeaveParty: true,
      rawExtraPatch: { id: 'HACKED', customFlag: 'beta_recovered' }
    });

    expect(res).not.toBeNull();
    expect(res!.character.id).toBe(charId); // immutable id protected
    expect(res!.character.level).toBe(10);
    expect(res!.character.reputation).toBeGreaterThanOrEqual(120);
    expect(res!.character.ancientGold).toBe(5);
    expect(res!.character.hp).toBe(500);
    expect(res!.character.attributes.STR).toBe(25);
    expect(res!.character.attributes.INT).toBe(18);
    expect(res!.completedActs).toEqual(['act_10000_00', 'act_10000_01']);
    expect(res!.learnedSkills).toContain('SK30101');
    expect(res!.partyAction).toBe(`disbanded:${stuckParty.id}`);
    expect((res!.character as any).customFlag).toBe('beta_recovered');
    expect(res!.character.inventory?.some((i: any) => i.itemId === 'CS11001' && i.quantity === 5)).toBe(true);

    // Verify removal of acts, skills, and items
    const res2 = await patchCharacterForGm(store, charId, {
      removeCompletedActs: ['act_10000_01'],
      removeSkills: ['SK30101'],
      removeItems: [{ itemId: 'CS11001', quantity: 2 }]
    });
    expect(res2!.completedActs).toEqual(['act_10000_00']);
    expect(res2!.learnedSkills).not.toContain('SK30101');
    expect(res2!.character.inventory?.find((i: any) => i.itemId === 'CS11001')?.quantity).toBe(3);
  });

  it('sends GM aid mail with silver and item rewards', async () => {
    const mail = await sendGmAidMail(store, charId, {
      title: '[GM 補償]',
      content: '封測卡點補償物資',
      rewardSilver: 500,
      rewardItemId: 'CS11001',
      rewardItemQty: 3
    });
    expect(mail).not.toBeNull();
    const inbox = await store.getMailsForCharacter(charId);
    expect(inbox.length).toBe(1);
    expect(inbox[0].rewardSilver).toBe(500);
    expect(inbox[0].rewardItemId).toBe('CS11001');
    expect(inbox[0].rewardItemQty).toBe(3);
  });

  it('enforces fail-closed GM_OWNER_IDS authorization on Worker routes', async () => {
    const gmToken = await generateAuthToken('owner_gm_1', TEST_SECRET);
    const normalToken = await generateAuthToken('owner_regular_2', TEST_SECRET);
    const baseEnv = {
      DB: db,
      ASSETS: { fetch: async () => new Response('ok') },
      AUTH_SALT: TEST_SALT,
      AUTH_SECRET: TEST_SECRET,
      GAME_ROOM: {} as any,
      CHAT_HUB: {} as any
    };

    // 1. No GM_OWNER_IDS configured -> 503
    const r503 = await worker.fetch(
      new Request('https://tagaze.test/api/admin/gm/characters', {
        headers: { Authorization: `Bearer ${gmToken}` }
      }),
      baseEnv as any
    );
    expect(r503.status).toBe(503);

    const gmEnv = { ...baseEnv, GM_OWNER_IDS: 'owner_gm_1' };

    // 2. Missing token -> 401
    const r401 = await worker.fetch(new Request('https://tagaze.test/api/admin/gm/characters'), gmEnv as any);
    expect(r401.status).toBe(401);

    // 3. Non-GM owner -> 403
    const r403 = await worker.fetch(
      new Request(`https://tagaze.test/api/admin/gm/characters/${charId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${normalToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ silverDelta: 99999 })
      }),
      gmEnv as any
    );
    expect(r403.status).toBe(403);

    // 4. GM owner -> 200
    const r200 = await worker.fetch(
      new Request(`https://tagaze.test/api/admin/gm/characters/${charId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${gmToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ silverDelta: 1000, fullHeal: true })
      }),
      gmEnv as any
    );
    expect(r200.status).toBe(200);
    const body = (await r200.json()) as any;
    expect(body.success).toBe(true);
    expect(body.appliedFields).toContain('silverDelta');
    expect(body.appliedFields).toContain('fullHeal');

    // 5. GM can removeChosenChoices and clearCompletedActs for branch re-testing
    const rReset = await worker.fetch(
      new Request(`https://tagaze.test/api/admin/gm/characters/${charId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${gmToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          setStoryChoices: { act_10030_02: 'stir_report_totoro' },
          addCompletedActs: ['act_10030_02']
        })
      }),
      gmEnv as any
    );
    expect(rReset.status).toBe(200);
    const rUndo = await worker.fetch(
      new Request(`https://tagaze.test/api/admin/gm/characters/${charId}`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${gmToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          removeChosenChoices: ['act_10030_02'],
          removeCompletedActs: ['act_10030_02']
        })
      }),
      gmEnv as any
    );
    expect(rUndo.status).toBe(200);
    const undoBody = (await rUndo.json()) as any;
    expect(undoBody.completedActs).not.toContain('act_10030_02');
    expect(undoBody.character.flags?.chosen_choices?.act_10030_02).toBeUndefined();

    // 6. Non-GM DELETE -> 403; GM DELETE -> 200 and removes character
    const rDel403 = await worker.fetch(
      new Request(`https://tagaze.test/api/admin/gm/characters/${charId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${normalToken}` }
      }),
      gmEnv as any
    );
    expect(rDel403.status).toBe(403);

    const rDel200 = await worker.fetch(
      new Request(`https://tagaze.test/api/admin/gm/characters/${charId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${gmToken}` }
      }),
      gmEnv as any
    );
    expect(rDel200.status).toBe(200);
    const delBody = (await rDel200.json()) as any;
    expect(delBody.deletedCharacterId).toBe(charId);
    expect(await store.getCharacterById(charId)).toBeUndefined();
  });
});
