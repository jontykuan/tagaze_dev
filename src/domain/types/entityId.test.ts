import { describe, it, expect } from 'vitest';
import { parseEntityId, formatEntityId, EntityType } from './entityId';

describe('Canonical Single-Letter Entity Types & ID Resolver (Slice 01)', () => {
  it('parses valid single-letter entity IDs accurately', () => {
    const q = parseEntityId('Q00001');
    expect(q).toEqual({ prefix: 'Q', code: 1, type: 'QUEST_SUITE' });

    const n = parseEntityId('N00102');
    expect(n).toEqual({ prefix: 'N', code: 102, type: 'NPC' });

    const c = parseEntityId('C00005');
    expect(c).toEqual({ prefix: 'C', code: 5, type: 'COMMISSION' });
  });

  it('formats prefix and integer code into standard 5-digit string', () => {
    expect(formatEntityId('Q', 1)).toBe('Q00001');
    expect(formatEntityId('N', 102)).toBe('N00102');
    expect(formatEntityId('I', 99)).toBe('I00099');
  });

  it('returns null for invalid format or unknown prefix', () => {
    expect(parseEntityId('INVALID')).toBeNull();
    expect(parseEntityId('Z00001')).toBeNull();
    expect(parseEntityId('Q1')).toBeNull();
  });
});
