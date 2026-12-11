import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { isWipeableTable, DYNAMIC_WIPEABLE_TABLES, isUserWhitelisted } from './wipeWhiteList';
import { FileDatabase } from './fileDb';
import path from 'path';
import fs from 'fs';

describe('Slice 07 & Ticket 04: Wipe White-List Verification', () => {
  it('identifies dynamic player tables as wipeable', () => {
    expect(isWipeableTable('users')).toBe(true);
    expect(isWipeableTable('characters')).toBe(true);
    expect(isWipeableTable('character_progress')).toBe(true);
    expect(isWipeableTable('user_mails')).toBe(true);
    expect(isWipeableTable('auction_bids')).toBe(true);
    expect(isWipeableTable('irc_chat_logs')).toBe(true);
  });

  it('strictly protects static master seeds from being wiped', () => {
    expect(isWipeableTable('quests')).toBe(false);
    expect(isWipeableTable('monsters')).toBe(false);
    expect(isWipeableTable('items')).toBe(false);
    expect(isWipeableTable('skills')).toBe(false);
    expect(isWipeableTable('facilities')).toBe(false);
    expect(isWipeableTable('npcs')).toBe(false);
    expect(isWipeableTable('regions')).toBe(false);
  });

  it('exposes immutable set of dynamic table names', () => {
    expect(DYNAMIC_WIPEABLE_TABLES.size).toBeGreaterThan(5);
    expect(DYNAMIC_WIPEABLE_TABLES.has('character_inventory')).toBe(true);
  });

  it('validates whitelisted tester emails properly', () => {
    expect(isUserWhitelisted('alpha_tester1@tagaze.internal')).toBe(true);
    expect(isUserWhitelisted('friend_tester@tagaze.internal')).toBe(true);
    expect(isUserWhitelisted('random_user@gmail.com')).toBe(false);
    expect(isUserWhitelisted('')).toBe(false);
  });

  it('preserves whitelisted users and their characters across resetPreservingWhitelist', () => {
    // Register a whitelisted tester and character
    const testerUser = {
      id: 'u_whitelist_test_1',
      email: 'my_friend@tagaze.internal',
      passwordHash: 'secret123',
      characterIds: ['char_white_1'],
      createdAt: new Date().toISOString()
    };
    const testerChar = {
      id: 'char_white_1',
      userId: 'u_whitelist_test_1',
      name: '神聖騎士',
      gender: 'male',
      race: 'human',
      origin: 'commoner',
      level: 5,
      exp: 1200,
      silver: 1500,
      reputation: 25,
      ancientGold: 0,
      flags: {},
      attributes: { STR: 12, AGI: 8, VIT: 11, INT: 7, DEX: 9, LUK: 7, SPR: 10 },
      skills: { 'SK10101': 1 },
      createdAt: new Date().toISOString()
    } as any;

    // Register a non-whitelisted ephemeral user and character
    const ephemeralUser = {
      id: 'u_ephemeral_test',
      email: 'temp_random@tempmail.com',
      passwordHash: 'pass',
      characterIds: ['char_ephemeral_1'],
      createdAt: new Date().toISOString()
    };
    const ephemeralChar = {
      id: 'char_ephemeral_1',
      userId: 'u_ephemeral_test',
      name: '拋棄式角色',
      gender: 'female',
      race: 'half_elf',
      origin: 'commoner',
      level: 1,
      exp: 0,
      silver: 500,
      reputation: 0,
      ancientGold: 0,
      flags: {},
      attributes: { STR: 5, AGI: 5, VIT: 5, INT: 5, DEX: 5, LUK: 5, SPR: 5 },
      skills: {},
      createdAt: new Date().toISOString()
    } as any;

    const testDbPath = path.join(process.cwd(), '.scratch', 'test_wipe_whitelist_store.json');
    if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);
    const isolatedDb = new FileDatabase(testDbPath);

    isolatedDb.data.users['u_whitelist_test_1'] = testerUser;
    isolatedDb.data.characters['char_white_1'] = testerChar;
    isolatedDb.data.users['u_ephemeral_test'] = ephemeralUser;
    isolatedDb.data.characters['char_ephemeral_1'] = ephemeralChar;

    isolatedDb.resetPreservingWhitelist();

    // Whitelisted user & character must persist
    expect(isolatedDb.data.users['u_whitelist_test_1']).toBeDefined();
    expect(isolatedDb.data.users['u_whitelist_test_1'].email).toBe('my_friend@tagaze.internal');
    expect(isolatedDb.data.characters['char_white_1']).toBeDefined();
    expect(isolatedDb.data.characters['char_white_1'].name).toBe('神聖騎士');

    // Ephemeral user & character must be purged
    expect(isolatedDb.data.users['u_ephemeral_test']).toBeUndefined();
    expect(isolatedDb.data.characters['char_ephemeral_1']).toBeUndefined();

    if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);
  });
});
