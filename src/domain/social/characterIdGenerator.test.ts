import { describe, it, expect } from 'vitest';
import { generateCharacterPublicId, isNicknameAvailable } from './characterIdGenerator';

describe('Slice 20: Character Hash ID & Unique Nickname Validation', () => {
  it('generates deterministic 6-char lowercase alphanumeric ID from account and timestamp', () => {
    const id1 = generateCharacterPublicId('usr_123', 1711000000000);
    const id2 = generateCharacterPublicId('usr_123', 1711000000000);
    const id3 = generateCharacterPublicId('usr_456', 1711000000000);

    expect(id1.length).toBe(6);
    expect(id1).toMatch(/^[0-9a-z]{6}$/);
    expect(id1).toBe(id2);
    expect(id1).not.toBe(id3);
  });

  it('validates nickname availability against active nicknames', () => {
    const active = ['艾爾文', '泰納'];
    expect(isNicknameAvailable('艾爾文', active)).toBe(false);
    expect(isNicknameAvailable('泰納', active)).toBe(false);
    expect(isNicknameAvailable('新英雄', active)).toBe(true);
    expect(isNicknameAvailable('', active)).toBe(false);
  });
});
