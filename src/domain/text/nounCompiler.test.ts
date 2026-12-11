import { describe, it, expect } from 'vitest';
import { createNounRegistry } from './nounRegistry';
import { compileNounTemplate, compileNounTree } from './nounCompiler';

describe('NounCompiler Template Pipeline', () => {
  it('replaces known tags with resolved canonical names', () => {
    const registry = createNounRegistry();
    registry.registerNoun('npc', 'hiruru', { 'zh-TW': '希魯魯', en: 'Hiruru' });

    const result = compileNounTemplate('向{{npc:hiruru}}回報任務', registry, 'zh-TW');
    expect(result.text).toBe('向希魯魯回報任務');
    expect(result.unresolvableTags).toEqual([]);
  });

  it('preserves unresolved tags and collects them into unresolvableTags without crashing', () => {
    const registry = createNounRegistry();
    const result = compileNounTemplate('持有{{item:ghost_sword}}前往{{town:nowhere}}', registry, 'zh-TW');
    expect(result.text).toBe('持有{{item:ghost_sword}}前往{{town:nowhere}}');
    expect(result.unresolvableTags).toEqual(['item:ghost_sword', 'town:nowhere']);
  });

  it('compiles nested object and array trees while preserving structures and non-strings', () => {
    const registry = createNounRegistry();
    registry.registerNoun('npc', 'hiruru', { 'zh-TW': '希魯魯', en: 'Hiruru' });
    registry.registerNoun('town', 'ankala_city', { 'zh-TW': '聖都安迦羅', en: 'Holy City of Ankala' });

    const input = {
      title: '前往{{town:ankala_city}}',
      count: 5,
      active: true,
      sub: {
        dialogue: ['見到{{npc:hiruru}}', '取得{{item:unknown_gem}}'],
      },
    };

    const result = compileNounTree(input, registry, 'zh-TW');
    expect(result.data.title).toBe('前往聖都安迦羅');
    expect(result.data.count).toBe(5);
    expect(result.data.active).toBe(true);
    expect(result.data.sub.dialogue).toEqual(['見到希魯魯', '取得{{item:unknown_gem}}']);
    expect(result.unresolvableTags).toEqual(['item:unknown_gem']);
  });
});
