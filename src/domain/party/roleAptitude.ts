import { normalizeCanonicalRole, type CanonicalPartyRole } from '../mission/commissionSettlement';

export type RoleAptitudeAttributes = Partial<
  Record<'STR' | 'AGI' | 'VIT' | 'INT' | 'DEX' | 'LUK' | 'SPR' | 'str' | 'agi' | 'vit' | 'int' | 'dex' | 'luk' | 'spr', number>
>;

const TIE_BREAK_ORDER: readonly CanonicalPartyRole[] = ['guerrilla', 'vanguard', 'aider', 'rearguard'];

function readAttr(attrs: RoleAptitudeAttributes, upper: 'STR' | 'AGI' | 'VIT' | 'INT' | 'DEX' | 'SPR'): number {
  const lower = upper.toLowerCase() as 'str' | 'agi' | 'vit' | 'int' | 'dex' | 'spr';
  const raw = attrs[upper] ?? attrs[lower] ?? 0;
  return Number.isFinite(raw) ? raw : 0;
}

function scoreRole(role: CanonicalPartyRole, attrs: RoleAptitudeAttributes): number {
  switch (role) {
    case 'vanguard':
      return readAttr(attrs, 'STR') + readAttr(attrs, 'VIT');
    case 'guerrilla':
      return readAttr(attrs, 'AGI') + readAttr(attrs, 'DEX');
    case 'aider':
      return readAttr(attrs, 'SPR') + readAttr(attrs, 'VIT');
    case 'rearguard':
      return readAttr(attrs, 'INT') + readAttr(attrs, 'DEX');
  }
}

export function inferBestRoleForCharacter(
  attributes: RoleAptitudeAttributes,
  preferredRoles?: CanonicalPartyRole[]
): CanonicalPartyRole {
  const allowedSet =
    preferredRoles && preferredRoles.length > 0
      ? new Set(preferredRoles.map((r) => normalizeCanonicalRole(r)))
      : undefined;
  const candidates = allowedSet
    ? TIE_BREAK_ORDER.filter((r) => allowedSet.has(r))
    : TIE_BREAK_ORDER;
  const pool = candidates.length > 0 ? candidates : TIE_BREAK_ORDER;

  let bestRole = pool[0];
  let bestScore = scoreRole(bestRole, attributes);
  for (let i = 1; i < pool.length; i++) {
    const role = pool[i];
    const score = scoreRole(role, attributes);
    if (score > bestScore) {
      bestScore = score;
      bestRole = role;
    }
  }
  return bestRole;
}

export function computeOpenRolesForParty(
  requiredRoles: Record<string, number> | undefined,
  members: ReadonlyArray<{ role?: string }>
): CanonicalPartyRole[] {
  if (!requiredRoles) return [];
  const needed = new Map<CanonicalPartyRole, number>();
  for (const [rawRole, count] of Object.entries(requiredRoles)) {
    const qty = Number(count);
    if (!Number.isFinite(qty) || qty <= 0) continue;
    const role = normalizeCanonicalRole(rawRole);
    needed.set(role, (needed.get(role) ?? 0) + qty);
  }
  for (const mem of members) {
    const role = normalizeCanonicalRole(mem.role);
    const cur = needed.get(role) ?? 0;
    if (cur > 0) needed.set(role, cur - 1);
  }
  return TIE_BREAK_ORDER.filter((role) => (needed.get(role) ?? 0) > 0);
}
