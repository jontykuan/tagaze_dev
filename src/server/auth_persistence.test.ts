import { describe, it, expect, beforeEach } from 'vitest';
import Fastify from 'fastify';
import { authRoutes } from './routes/auth';
import { fileDb } from './db/fileDb';

// [STEP9] Legacy 路由讀 process.env；AUTH_SALT 須與 fileDb 種子帳號
// 預算雜湊的測試 pepper 一致（'tagaze-test-salt'），否則種子登入失敗。
// 測試專用值，只在測試行程內有效。
process.env.AUTH_SALT = 'tagaze-test-salt';
process.env.AUTH_SECRET = 'tagaze-test-secret';

describe('Auth & Multi-Account Save Isolation Test Suite', () => {
  let server: any;

  beforeEach(() => {
    fileDb.reset();
    server = Fastify({ logger: false });
    server.register(authRoutes);
  });

  it('1. rejects login with invalid credentials', async () => {
    const res = await server.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        email: 'non_existent@tagaze.internal',
        password: 'wrong_password'
      }
    });

    expect(res.statusCode).toBe(401);
    const body = JSON.parse(res.body);
    expect(body.error).toBe('Unauthorized');
  });

  it('2. successfully logs in tester account with empty character list (ready for custom creation)', async () => {
    const res = await server.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        email: 'alpha_tester1@tagaze.internal',
        password: 'tagaze2026'
      }
    });

    expect(res.statusCode).toBe(200);
    const body = JSON.parse(res.body);
    expect(body.success).toBe(true);
    expect(body.token).toBeDefined();
    expect(body.user.email).toBe('alpha_tester1@tagaze.internal');
    // Accounts start with 0 pre-made characters so testers create their own
    expect(body.characters.length).toBe(0);
  });

  it('3. isolates save data across different tester accounts when custom characters are created', async () => {
    // Tester 1 creates custom character "艾爾文"
    fileDb.saveCharacter({
      id: 'char_custom_1',
      userId: 'user_tester_1',
      playerName: '艾爾文',
      gender: 'male',
      race: 'human',
      background: 'ronin',
      isInitialized: true,
      level: 3,
      exp: 100,
      unassignedExp: 0,
      silver: 8888,
      reputation: 50,
      stats: { str: 5, agi: 5, vit: 5, int: 5, dex: 5, luk: 5, spr: 5 },
      allocatedStats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0, spr: 0 },
      gambitRules: [],
      skills: {},
      flags: {}
    } as any);

    // Tester 2 creates custom character "席琳娜"
    fileDb.saveCharacter({
      id: 'char_custom_2',
      userId: 'user_tester_2',
      playerName: '席琳娜',
      gender: 'female',
      race: 'half_elf',
      background: 'noble',
      isInitialized: true,
      level: 1,
      exp: 0,
      unassignedExp: 0,
      silver: 500,
      reputation: 10,
      stats: { str: 5, agi: 5, vit: 5, int: 5, dex: 5, luk: 5, spr: 5 },
      allocatedStats: { str: 0, agi: 0, vit: 0, int: 0, dex: 0, luk: 0, spr: 0 },
      gambitRules: [],
      skills: {},
      flags: {}
    } as any);

    // Tester 2 logs in and verifies their isolated character
    const res2 = await server.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        email: 'alpha_tester2@tagaze.internal',
        password: 'tagaze2026'
      }
    });

    const body2 = JSON.parse(res2.body);
    expect(body2.characters.length).toBe(1);
    expect(body2.characters[0].playerName).toBe('席琳娜');
    expect(body2.characters[0].silver).toBe(500);

    // Tester 1 logs in and verifies their isolated character
    const res1 = await server.inject({
      method: 'POST',
      url: '/api/auth/login',
      payload: {
        email: 'alpha_tester1@tagaze.internal',
        password: 'tagaze2026'
      }
    });
    const body1 = JSON.parse(res1.body);
    expect(body1.characters.length).toBe(1);
    expect(body1.characters[0].playerName).toBe('艾爾文');
    expect(body1.characters[0].silver).toBe(8888);
  });

  it('4. persists and restores full snapshot schema (inventory, equipped, skills, story act, node index, completed acts)', async () => {
    const fullSnapshot = {
      id: 'char_full_snap_1',
      userId: 'user_tester_1',
      playerName: '亞瑟',
      name: '亞瑟',
      gender: 'male',
      race: 'human',
      origin: 'noble',
      level: 5,
      exp: 1200,
      silver: 15000,
      reputation: 80,
      inventory: [
        { id: 'inv_1', itemId: 'CS11001', quantity: 5, isEquipped: false }
      ],
      equippedItems: [
        { id: 'inv_2', itemId: 'item_starter_sword', quantity: 1, isEquipped: true, equippedSlot: 'mainHand' }
      ],
      learnedSkills: ['SK10102', 'SK30102', 'SK10101'],
      equippedSkills: [{ slot: 0, skillId: 'SK10101' }],
      currentRegion: '希歐司綠洲',
      currentTownId: 2001,
      currentStoryActId: 'act_10010_02',
      currentStoryNodeIndex: 2,
      completedActs: ['act_10000_00', 'act_10000_01', 'act_10000_02', 'act_10010_01'],
      title: '綠洲探險家',
      gambitRules: [],
      skills: { 'SK10102': 1, 'SK10101': 1 }
    };

    const saveRes = await server.inject({
      method: 'POST',
      url: '/api/auth/save-character',
      payload: { character: fullSnapshot }
    });

    expect(saveRes.statusCode).toBe(200);
    expect(JSON.parse(saveRes.body).success).toBe(true);

    // Retrieve via fileDb
    const retrieved = fileDb.getCharacterById('char_full_snap_1')!;
    expect(retrieved).toBeDefined();
    expect(retrieved.currentRegion).toBe('希歐司綠洲');
    expect(retrieved.currentStoryActId).toBe('act_10010_02');
    expect(retrieved.currentStoryNodeIndex).toBe(2);
    expect(retrieved.completedActs).toContain('act_10010_01');
    expect(retrieved.inventory).toHaveLength(1);
    expect(retrieved.equippedSkills).toHaveLength(1);
    expect(retrieved.title).toBe('綠洲探險家');

    // Delete character
    const delOk = fileDb.deleteCharacter('char_full_snap_1');
    expect(delOk).toBe(true);
    expect(fileDb.getCharacterById('char_full_snap_1')).toBeUndefined();
  });
});
