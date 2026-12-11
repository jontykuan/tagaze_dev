export type NounNames = Record<string, string>;

export interface NounRegistry {
  registerNoun(category: string, id: string, names: NounNames): void;
  resolveNoun(category: string, id: string, lang?: string): string | undefined;
}

export function createNounRegistry(): NounRegistry {
  const store = new Map<string, NounNames>();
  return {
    registerNoun(category: string, id: string, names: NounNames) {
      store.set(`${category}:${id}`, names);
    },
    resolveNoun(category: string, id: string, lang = 'zh-TW') {
      return store.get(`${category}:${id}`)?.[lang];
    },
  };
}
