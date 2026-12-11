export type ScopedActionNamespace = 'tab' | 'facility' | 'npc' | 'choose' | 'forum' | 'equip' | 'unequip' | 'use';
export interface ParsedScopedAction { namespace: ScopedActionNamespace; target: string; fullAction: string; }

const VALID_NAMESPACES = new Set<ScopedActionNamespace>([
  'tab', 'facility', 'npc', 'choose', 'forum', 'equip', 'unequip', 'use'
]);

export function parseScopedAction(raw: string): ParsedScopedAction | null {
  if (!raw || typeof raw !== 'string') return null;
  const idx = raw.indexOf(':');
  if (idx <= 0 || idx >= raw.length - 1) return null;
  const ns = raw.slice(0, idx) as ScopedActionNamespace;
  return VALID_NAMESPACES.has(ns) ? { namespace: ns, target: raw.slice(idx + 1), fullAction: raw } : null;
}
