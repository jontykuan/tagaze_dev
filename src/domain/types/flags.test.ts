import { describe, it, expect } from 'vitest';
import {
  makeFlagKey,
  getFlag,
  setFlag,
  CANONICAL_FLAGS,
} from './flags';

describe('Unified Flag Naming Standard & Database Encoding Mappings', () => {
  it('formats canonical flag keys correctly according to domain and numeric id', () => {
    expect(makeFlagKey('NPC', 5005, 'FORGE_ARMOR_UNLOCKED')).toBe(
      'NPC_5005_FORGE_ARMOR_UNLOCKED'
    );
    expect(makeFlagKey('QUEST', 10000, 'COMPLETED')).toBe(
      'QUEST_10000_COMPLETED'
    );
    expect(makeFlagKey('COMM', 40101, 'CLEARED')).toBe(
      'COMM_40101_CLEARED'
    );
    expect(makeFlagKey('TOWN', 1001, 'SEWER_UNLOCKED')).toBe(
      'TOWN_1001_SEWER_UNLOCKED'
    );
    expect(makeFlagKey('SYS', 'STIR', 'SECRET_UNLOCKED')).toBe(
      'SYS_STIR_SECRET_UNLOCKED'
    );
  });

  it('retrieves flag values strictly using canonical keys', () => {
    const flags: Record<string, any> = {
      [CANONICAL_FLAGS.SYS_STIR_SECRET_UNLOCKED]: true,
      [CANONICAL_FLAGS.NPC_5005_FORGE_ARMOR_UNLOCKED]: true,
    };

    expect(getFlag(flags, CANONICAL_FLAGS.SYS_STIR_SECRET_UNLOCKED)).toBe(true);
    expect(getFlag(flags, CANONICAL_FLAGS.NPC_5005_FORGE_ARMOR_UNLOCKED)).toBe(true);
    expect(getFlag(flags, CANONICAL_FLAGS.NPC_5008_MAGIC_UNLOCKED)).toBeUndefined();
  });

  it('sets flag values strictly into canonical keys', () => {
    const flags: Record<string, any> = {};

    setFlag(flags, CANONICAL_FLAGS.NPC_5005_KNIFE_DEPOSIT_PAID, true);
    expect(flags[CANONICAL_FLAGS.NPC_5005_KNIFE_DEPOSIT_PAID]).toBe(true);

    setFlag(flags, CANONICAL_FLAGS.NPC_5013_TRAINING_UNLOCKED, true);
    expect(flags[CANONICAL_FLAGS.NPC_5013_TRAINING_UNLOCKED]).toBe(true);
  });
});
