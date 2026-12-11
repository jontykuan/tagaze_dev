import type { NounRegistry } from './nounRegistry';

export interface CompilationResult {
  text: string;
  unresolvableTags: string[];
}

export function compileNounTemplate(text: string, registry: NounRegistry, lang = 'zh-TW'): CompilationResult {
  const unresolvableTags: string[] = [];
  if (!text) return { text: text ?? '', unresolvableTags };
  const compiled = text.replace(/\{\{([a-zA-Z0-9_]+):([a-zA-Z0-9_]+)\}\}/g, (match, cat, id) => {
    const resolved = registry.resolveNoun(cat, id, lang);
    if (resolved !== undefined) return resolved;
    unresolvableTags.push(`${cat}:${id}`);
    return match;
  });
  return { text: compiled, unresolvableTags };
}

export function compileNounTree<T>(data: T, registry: NounRegistry, lang = 'zh-TW'): { data: T; unresolvableTags: string[] } {
  const unresolvable = new Set<string>();
  function traverse(val: any): any {
    if (typeof val === 'string') {
      const res = compileNounTemplate(val, registry, lang);
      res.unresolvableTags.forEach(t => unresolvable.add(t));
      return res.text;
    }
    if (Array.isArray(val)) return val.map(traverse);
    if (val && typeof val === 'object') {
      const out: any = {};
      for (const [k, v] of Object.entries(val)) out[k] = traverse(v);
      return out;
    }
    return val;
  }
  return { data: traverse(data), unresolvableTags: Array.from(unresolvable) };
}
