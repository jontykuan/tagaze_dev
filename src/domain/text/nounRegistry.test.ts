import { describe, it, expect } from 'vitest';
import { createNounRegistry } from './nounRegistry';

describe('NounRegistry Core', () => {
  it('registers and resolves canonical names by category, id, and language', () => {
    const registry = createNounRegistry();
    registry.registerNoun('npc', 'hiruru', { 'zh-TW': '希魯魯', en: 'Hiruru' });

    expect(registry.resolveNoun('npc', 'hiruru', 'zh-TW')).toBe('希魯魯');
    expect(registry.resolveNoun('npc', 'hiruru', 'en')).toBe('Hiruru');
  });

  it('returns undefined for unregistered category or id', () => {
    const registry = createNounRegistry();
    expect(registry.resolveNoun('item', 'unknown', 'zh-TW')).toBeUndefined();
  });
});
