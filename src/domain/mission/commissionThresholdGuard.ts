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
  const minMembers = commission.minMembers ?? 1;
  const maxMembers = party.rule?.maxMembers ?? 8;
  const reqs = commission.requiredRoles ?? commission.storyInjection?.lockedPositionsQuota ?? party.rule?.requiredRoles ?? {};
  const counts = party.members.reduce<Record<string, number>>((acc, m) => {
    const k = normalizeRole(m.role);
    return k ? { ...acc, [k]: (acc[k] ?? 0) + 1 } : acc;
  }, {});
  const missing: string[] = [];
  for (const [role, min] of Object.entries(reqs)) {
    const norm = normalizeRole(role);
    const have = counts[norm] ?? 0;
    if (Number(min) > 0 && have < Number(min)) {
      missing.push(`${norm}(需 ${min} 名，目前 ${have} 名)`);
    }
  }
  const roleHint = missing.length > 0
    ? `缺少必要崗位：${missing.join('、')}。目前隊伍分工：[${party.members.map((m) => `${m.name}:${m.role ?? '未指定'}`).join(', ')}]。請呼叫 game_propose_division 調整崗位（合法崗位：vanguard 前鋒、guerrilla 游擊/scout、aider 輔助/support、rearguard 後衛）。`
    : '';
  if (count < minMembers) {
    return {
      allowed: false,
      errorCode: 'MIN_MEMBERS_NOT_MET',
      reason: `人數不足（目前 ${count} 名，至少需 ${minMembers} 名）。${roleHint}`
    };
  }
  if (count > maxMembers) {
    return { allowed: false, errorCode: 'MAX_MEMBERS_EXCEEDED', reason: `人數超過上限（目前 ${count} 名，上限 ${maxMembers} 名）。` };
  }
  if (missing.length > 0) {
    return {
      allowed: false,
      errorCode: 'REQUIRED_ROLE_MISSING',
      reason: roleHint
    };
  }
  if (options?.requireReady && options.isReady !== true) {
    return { allowed: false, errorCode: 'PARTY_NOT_READY', reason: '尚有隊員未完成準備（請全員呼叫 game_ready）。' };
  }
  return { allowed: true };
}
