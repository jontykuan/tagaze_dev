import type { MasterCommission } from '../../data/commissions';
import type { Party } from './types';

const ROLE_ALIASES: Record<string, string> = { support: 'aider', aider: 'aider', scout: 'guerrilla', guerrilla: 'guerrilla' };
const normalizeRole = (r?: string) => (r ? ROLE_ALIASES[r] ?? r : '');

export function validateCommissionDispatch(
  party: Party,
  commission: MasterCommission,
  options?: { isReady?: boolean; requireReady?: boolean },
): { allowed: boolean; errorCode?: string; reason?: string } {
  const count = party.members.length;
  if (count < (commission.minMembers ?? 1)) return { allowed: false, errorCode: 'MIN_MEMBERS_NOT_MET' };
  if (count > (party.rule?.maxMembers ?? 8)) return { allowed: false, errorCode: 'MAX_MEMBERS_EXCEEDED' };
  const reqs = commission.requiredRoles ?? commission.storyInjection?.lockedPositionsQuota ?? party.rule?.requiredRoles ?? {};
  const counts = party.members.reduce<Record<string, number>>((acc, m) => {
    const k = normalizeRole(m.role);
    return k ? { ...acc, [k]: (acc[k] ?? 0) + 1 } : acc;
  }, {});
  for (const [role, min] of Object.entries(reqs)) {
    if (Number(min) > 0 && (counts[normalizeRole(role)] ?? 0) < Number(min)) return { allowed: false, errorCode: 'REQUIRED_ROLE_MISSING' };
  }
  if (options?.requireReady && options.isReady !== true) return { allowed: false, errorCode: 'PARTY_NOT_READY' };
  return { allowed: true };
}
