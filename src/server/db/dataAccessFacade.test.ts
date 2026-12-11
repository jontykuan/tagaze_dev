import { describe, it, expect, beforeEach } from 'vitest';
import { DataAccessFacade } from './dataAccessFacade';
import { FileDatabase } from './fileDb';
import path from 'path';
import fs from 'fs';

describe('DataAccessFacade', () => {
  const testDbPath = path.join(process.cwd(), '.scratch', 'test_facade_store.json');
  let testDb: FileDatabase;
  let facade: DataAccessFacade;

  beforeEach(() => {
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
    testDb = new FileDatabase(testDbPath);
    facade = new DataAccessFacade(testDb);
  });

  it('delegates user queries and creation', () => {
    const user = facade.createUser('tester@test.com', 'secret');
    expect(user.id).toBeDefined();
    expect(user.email).toBe('tester@test.com');

    const found = facade.findUserByEmail('tester@test.com');
    expect(found?.id).toBe(user.id);

    const byId = facade.getUserById(user.id);
    expect(byId?.email).toBe('tester@test.com');
  });

  it('delegates character storage operations', () => {
    const user = facade.createUser('char_tester@test.com', 'pass');
    facade.saveCharacter({ background: null, exp: 0, silver: 0, reputation: 0, ancientGold: 0, flags: {}, createdAt: '', 
      id: 'char_facade_1',
      userId: user.id,
      name: '門面戰士',
      level: 5,
      gender: 'male',
      race: 'human',
      skills: {},
      attributes: { STR: 12, AGI: 10, VIT: 12, INT: 8, DEX: 10, LUK: 10, SPR: 10 },
      hp: 100,
      maxHp: 100,
      mp: 50,
      maxMp: 50
    });

    const retrieved = facade.getCharacterById('char_facade_1');
    expect(retrieved?.name).toBe('門面戰士');
    expect(facade.getCharactersForUser(user.id)).toHaveLength(1);

    const delResult = facade.deleteCharacter('char_facade_1');
    expect(delResult).toBe(true);
    expect(facade.getCharacterById('char_facade_1')).toBeUndefined();
  });

  it('delegates mail queries and transmission', () => {
    facade.sendMail({
      id: 'mail_facade_1',
      characterId: 'char_facade_1',
      title: '測試信件',
      content: '門面測試內文',
      rewardSilver: 100,
      isRead: false,
      isClaimed: false,
      createdAt: new Date().toISOString()
    });

    const mails = facade.getMailsForCharacter('char_facade_1');
    expect(mails).toHaveLength(1);
    expect(mails[0].rewardSilver).toBe(100);
  });
});
