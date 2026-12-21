import type { MasterCommission } from '../../data/commissions';
import { findCombatNpcPrototype } from '../../data/combatPrototypes';
import type { Party } from './types';

const ROLE_ALIASES: Record<string, string> = { support: 'aider', aider: 'aider', scout: 'guerrilla', guerrilla: 'guerrilla' };
const normalizeRole = (r?: string) => (r ? ROLE_ALIASES[r] ?? r : '');

export function validateCommissionDispatch(
  party: Party,
  commission: MasterCommission,
  options?: { isReady?: boolean; requireReady?: boolean },
): { allowed: boolean; errorCode?: string; reason?: string } {
  const injectedNpcIds = commission.storyInjection?.requiredNpcIds ?? [];
  const injectedNpcs = injectedNpcIds
    .map((id) => findCombatNpcPrototype(id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const playerCount = party.members.length;
  const totalCount = playerCount + injectedNpcIds.length;
  const minMembers = commission.minMembers ?? 1;
  const maxMembers = party.rule?.maxMembers ?? 8;
  const reqs =
    commission.requiredRoles ??
    commission.storyInjection?.lockedPositionsQuota ??
    (minMembers <= 1 ? {} : (party.rule?.requiredRoles ?? {}));
  const counts: Record<string, number> = {};
  for (const m of party.members) {
    const k = normalizeRole(m.role);
    if (k) counts[k] = (counts[k] ?? 0) + 1;
  }
  for (const npc of injectedNpcs) {
    const k = normalizeRole(npc.position);
    if (k) counts[k] = (counts[k] ?? 0) + 1;
  }
  const missing: string[] = [];
  for (const [role, min] of Object.entries(reqs)) {
    const norm = normalizeRole(role);
    const have = counts[norm] ?? 0;
    if (Number(min) > 0 && have < Number(min)) {
      missing.push(`${norm}(需 ${min} 名，目前 ${have} 名)`);
    }
  }
  const rosterDesc = [
    ...party.members.map((m) => `${m.name}:${m.role ?? '未指定'}`),
    ...injectedNpcs.map((n) => `${n.name}(NPC):${n.position}`)
  ].join(', ');
  const roleHint = missing.length > 0
    ? `缺少必要崗位：${missing.join('、')}。目前隊伍分工：[${rosterDesc}]。請呼叫 game_propose_division 調整崗位（合法崗位：vanguard 前鋒、guerrilla 游擊/scout、aider 輔助/support、rearguard 後衛）。`
    : '';
  if (totalCount < minMembers) {
    const npcNote = injectedNpcIds.length > 0 ? `＋隨隊 NPC ${injectedNpcIds.length} 名＝${totalCount} 名` : '';
    return {
      allowed: false,
      errorCode: 'MIN_MEMBERS_NOT_MET',
      reason: `人數不足（目前玩家 ${playerCount} 名${npcNote}，至少需 ${minMembers} 名）。${roleHint}`
    };
  }
  if (playerCount > maxMembers) {
    return { allowed: false, errorCode: 'MAX_MEMBERS_EXCEEDED', reason: `人數超過上限（目前 ${playerCount} 名，上限 ${maxMembers} 名）。` };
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
