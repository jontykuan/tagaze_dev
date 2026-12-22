import type { Party } from '../../domain/mission/types';
import { POSITION_LABELS } from '../../domain/party/partyWizard';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { findCombatNpcPrototype } from '../../data/combatPrototypes';

/**
 * 分工適配度（A 案第 6 步；K 2026-12-11 11:01 定案）
 *
 * - 適配度由系統算；呈現粒度為覆蓋／部分／未覆蓋＋缺口說明，不顯示成功率。
 * - 適配度是能力評估，不是成功率預測，不預告分支（K 10:12 不可預見規則）。
 * - 隊長看全隊彙總，成員看自己的部分（scopeFitSummary 依請求者切範圍）。
 *
 * 需求來源（按優先順序；取得到哪層用哪層，不編造）：
 * 1. 委託（若解析得到）：requiredRoles／lockedPositionsQuota（崗位需求）、
 *    minLevel／levelRequirement（等級需求）、recommendedMembers（建議人數）。
 * 2. 隊伍規則 requiredRoles（成立時設定；現行固定 {vanguard:1, scout:1}）。
 * 3. 人數：僅在委託有 recommendedMembers 時才列為需求（建議值，非硬性）。
 *
 * 限制：隊伍 destination 是自由文字，現行種子委託以 id／title／regionId
 * 辨識，兩者沒有對應表，故 findCommissionForDestination 目前解析不到
 * 任何委託（回 undefined），適配度以隊伍規則為準。目的地與委託的對應
 * 是資料層缺口（後續步驟補），本模組已留 commission 可選參數接上。
 */

export type FitCoverage = 'covered' | 'partial' | 'uncovered';

export interface FitRequirement {
  /** 需求識別：`role:<崗位>`、`level`、`size`。 */
  id: string;
  /** 需求說明，例如「前鋒至少 1 名」。 */
  label: string;
  coverage: FitCoverage;
  /** 缺口說明，例如「已有 2 名，滿足」或「尚缺 1 名」。 */
  note: string;
}

export interface FitMemberPart {
  characterId: string;
  name: string;
  role?: string;
  level: number;
  /** 該成員補足的需求 id（其崗位需求、等級需求）。 */
  fills: string[];
}

export interface FitSummary {
  scope: 'party' | 'member';
  requirements: FitRequirement[];
  /** 請求者本人的適配情形。 */
  member: FitMemberPart;
  /** 全隊成員的適配情形；僅 scope=party（隊長）時附上。 */
  members?: FitMemberPart[];
  /** 採用的委託 id（若有解析到）。 */
  commissionId?: string;
}

export interface ApplicantFit {
  characterId: string;
  name: string;
  role?: string;
  level: number;
  /** 加入後可補足的需求 id。 */
  wouldFill: string[];
  /** 缺口說明（每項一則）。 */
  notes: string[];
}

/** 供適配度計算的委託需求子集（取自 MasterCommission 或測試傳入）。 */
export interface CommissionFitInput {
  id: string;
  requiredRoles?: Record<string, number>;
  lockedPositionsQuota?: Record<string, number>;
  requiredNpcIds?: string[];
  minMembers?: number;
  minLevel?: number;
  levelRequirement?: number;
  recommendedMembers?: number;
}

/** 崗位中文名：POSITION_LABELS（前鋒／游擊／輔助／後衛）為正本；
 * scout「斥候」見 GLOSSARY 老斥候、support「支援」見
 * unifiedMissionEngine；midfielder／dps 無出處，沿用原 id，不自創譯名。 */
const ROLE_LABELS: Record<string, string> = {
  ...POSITION_LABELS,
  scout: '斥候',
  support: '支援'
};

const ROLE_ALIASES: Record<string, string> = {
  support: 'aider',
  aider: 'aider',
  scout: 'guerrilla',
  guerrilla: 'guerrilla'
};

function normalizeFitRole(role?: string): string {
  return role ? (ROLE_ALIASES[role] ?? role) : '';
}

function roleLabel(role: string): string {
  return ROLE_LABELS[role] ?? role;
}

/**
 * 以目的地找委託：比對種子委託的 id／title／location（regionId）。
 * 現行隊伍 destination 是自由文字（如「綠洲外圍」），種子無對應項，
 * 故目前回 undefined；對應表由後續資料層工作補。
 */
export function findCommissionForDestination(
  destination: string,
  commissionId?: string
): CommissionFitInput | undefined {
  const found =
    (commissionId ? SEEDED_COMMISSIONS.find((c) => c.id === commissionId) : undefined) ??
    SEEDED_COMMISSIONS.find(
      (c) => c.id === destination || c.title === destination || (c as { location?: string }).location === destination || c.regionId === destination
    );
  if (!found) return undefined;
  return {
    id: found.id,
    requiredRoles: found.requiredRoles as Record<string, number> | undefined,
    lockedPositionsQuota: (found as { storyInjection?: { lockedPositionsQuota?: Record<string, number> } }).storyInjection?.lockedPositionsQuota,
    requiredNpcIds: found.storyInjection?.requiredNpcIds,
    minMembers: found.minMembers,
    minLevel: found.minLevel,
    levelRequirement: found.levelRequirement,
    recommendedMembers: found.recommendedMembers
  };
}

export interface FitMemberInput {
  characterId: string;
  name: string;
  role?: string;
  level: number;
}

function roleRequirements(
  party: Party,
  commission?: CommissionFitInput
): Record<string, number> {
  const fromCommission =
    commission?.requiredRoles ?? commission?.lockedPositionsQuota;
  if (fromCommission && Object.keys(fromCommission).length > 0) {
    return Object.fromEntries(Object.entries(fromCommission).filter(([, v]) => Number(v) > 0));
  }
  if (commission && typeof commission.minMembers === 'number' && commission.minMembers <= 1) {
    return {};
  }
  return (party.rule.requiredRoles ?? {}) as Record<string, number>;
}

/**
 * 算全隊適配摘要（party scope）。assignments 為本次分工
 *（{characterId, role}[]，須覆蓋全部成員）；members 為成員
 *（characterId、name、role、level；level 取自角色列）。
 * 不含成功率、不預告分支。
 */
export function computeFit(
  party: Party,
  assignments: Array<{ characterId: string; role?: string }>,
  members: FitMemberInput[],
  commission?: CommissionFitInput
): FitSummary {
  const requirements: FitRequirement[] = [];
  const requiredRoles = roleRequirements(party, commission);
  const assignedCount = new Map<string, number>();
  for (const a of assignments) {
    const norm = normalizeFitRole(a.role);
    if (!norm) continue;
    assignedCount.set(norm, (assignedCount.get(norm) ?? 0) + 1);
  }
  for (const npcId of commission?.requiredNpcIds ?? []) {
    const proto = findCombatNpcPrototype(npcId);
    const norm = normalizeFitRole(proto?.position);
    if (norm) assignedCount.set(norm, (assignedCount.get(norm) ?? 0) + 1);
  }
  for (const [role, needed] of Object.entries(requiredRoles)) {
    if (needed <= 0) continue;
    const have = assignedCount.get(normalizeFitRole(role)) ?? 0;
    const id = `role:${role}`;
    if (have >= needed) {
      requirements.push({
        id,
        label: `${roleLabel(role)}至少 ${needed} 名`,
        coverage: 'covered',
        note: `已有 ${have} 名，滿足`
      });
    } else if (have > 0) {
      requirements.push({
        id,
        label: `${roleLabel(role)}至少 ${needed} 名`,
        coverage: 'partial',
        note: `已有 ${have} 名，尚缺 ${needed - have} 名`
      });
    } else {
      requirements.push({
        id,
        label: `${roleLabel(role)}至少 ${needed} 名`,
        coverage: 'uncovered',
        note: `尚缺 ${needed} 名`
      });
    }
  }

  const minLevel = commission?.minLevel ?? commission?.levelRequirement;
  if (typeof minLevel === 'number' && minLevel > 0) {
    const ok = members.filter((m) => m.level >= minLevel).length;
    if (ok >= members.length && members.length > 0) {
      requirements.push({
        id: 'level',
        label: `等級至少 Lv.${minLevel}`,
        coverage: 'covered',
        note: `全員達到等級 ${minLevel}`
      });
    } else if (ok > 0) {
      requirements.push({
        id: 'level',
        label: `等級至少 Lv.${minLevel}`,
        coverage: 'partial',
        note: `${ok}/${members.length} 名達到等級 ${minLevel}`
      });
    } else {
      requirements.push({
        id: 'level',
        label: `等級至少 Lv.${minLevel}`,
        coverage: 'uncovered',
        note: `無人達到等級 ${minLevel}`
      });
    }
  }

  const recommended = commission?.recommendedMembers;
  if (typeof recommended === 'number' && recommended > 0) {
    if (members.length >= recommended) {
      requirements.push({
        id: 'size',
        label: `建議人數 ${recommended} 名`,
        coverage: 'covered',
        note: `共 ${members.length} 名，達到建議人數`
      });
    } else {
      requirements.push({
        id: 'size',
        label: `建議人數 ${recommended} 名`,
        coverage: 'partial',
        note: `共 ${members.length} 名，尚缺 ${recommended - members.length} 名（建議值，非硬性）`
      });
    }
  }

  const fillsFor = (member: FitMemberInput): string[] => {
    const fills: string[] = [];
    const memberNorm = normalizeFitRole(member.role);
    if (memberNorm) {
      for (const [reqRole, needed] of Object.entries(requiredRoles)) {
        if (needed > 0 && normalizeFitRole(reqRole) === memberNorm) {
          fills.push(`role:${reqRole}`);
        }
      }
    }
    if (typeof minLevel === 'number' && minLevel > 0 && member.level >= minLevel) {
      fills.push('level');
    }
    return fills;
  };
  const parts: FitMemberPart[] = members.map((m) => ({
    characterId: m.characterId,
    name: m.name,
    role: m.role,
    level: m.level,
    fills: fillsFor(m)
  }));

  return {
    scope: 'party',
    requirements,
    // member 欄位由 scopeFitSummary 依請求者填入；此處先放隊長者。
    member: parts.find((p) => p.characterId === party.leaderId) ?? parts[0] ?? {
      characterId: party.leaderId,
      name: '',
      level: 1,
      fills: []
    },
    members: parts,
    ...(commission ? { commissionId: commission.id } : {})
  };
}

/**
 * 依請求者切範圍：隊長（leaderId）看全隊彙總（scope=party，
 * 全部需求＋全部成員）；成員看自己的部分（scope=member，僅與自己
 * 相關的需求——其崗位需求與等級需求——＋本人適配情形）。
 * 輸入須為 computeFit 產出的 party scope 摘要。
 */
export function scopeFitSummary(
  summary: FitSummary,
  requesterCharacterId: string,
  leaderId: string
): FitSummary {
  if (requesterCharacterId === leaderId) {
    return { ...summary, scope: 'party' };
  }
  const own = summary.members?.find((m) => m.characterId === requesterCharacterId);
  const ownFills = own?.fills ?? [];
  const matched = summary.requirements.filter((r) => ownFills.includes(r.id));
  const memberRequirements =
    matched.length > 0
      ? matched
      : summary.requirements.filter((r) => r.id === 'size' || r.id === 'level');
  return {
    scope: 'member',
    requirements: memberRequirements,
    member: own ?? {
      characterId: requesterCharacterId,
      name: '',
      level: 1,
      fills: []
    },
    ...(summary.commissionId ? { commissionId: summary.commissionId } : {})
  };
}

/**
 * 招募審核時的申請者適配度（K 2026-12-11 11:01 第 4 點）：針對隊伍
 * 缺口／目標委託，算申請者加入後可補足的需求。currentAssignments 為
 * 隊伍當前分工（membersJson 的 role）；不含成功率、不預告分支。
 */
export function computeApplicantFit(
  party: Party,
  applicant: { characterId: string; name: string; role?: string; level: number },
  commission?: CommissionFitInput
): ApplicantFit {
  const requiredRoles = roleRequirements(party, commission);
  const currentCount = new Map<string, number>();
  for (const m of party.members) {
    const norm = normalizeFitRole(m.role);
    if (!norm) continue;
    currentCount.set(norm, (currentCount.get(norm) ?? 0) + 1);
  }
  for (const npcId of commission?.requiredNpcIds ?? []) {
    const proto = findCombatNpcPrototype(npcId);
    const norm = normalizeFitRole(proto?.position);
    if (norm) currentCount.set(norm, (currentCount.get(norm) ?? 0) + 1);
  }
  const wouldFill: string[] = [];
  const notes: string[] = [];
  const applicantNorm = normalizeFitRole(applicant.role);
  const matchedReq = applicantNorm
    ? Object.entries(requiredRoles).find(([r, n]) => n > 0 && normalizeFitRole(r) === applicantNorm)
    : undefined;
  if (applicant.role && matchedReq) {
    const [reqRole, needed] = matchedReq;
    const have = currentCount.get(applicantNorm) ?? 0;
    const id = `role:${reqRole}`;
    if (have < needed) {
      wouldFill.push(id);
      notes.push(
        `${roleLabel(reqRole)}尚缺 ${needed - have} 名，加入後由 ${have} 名增至 ${have + 1} 名` +
          (have + 1 >= needed ? '，滿足需求' : `，仍缺 ${needed - have - 1} 名`)
      );
    } else {
      notes.push(`${roleLabel(reqRole)}已滿足（已有 ${have} 名），加入不補缺口`);
    }
  } else if (applicant.role) {
    notes.push(`${roleLabel(applicant.role)}非本次委託需求崗位`);
  }
  const minLevel = commission?.minLevel ?? commission?.levelRequirement;
  if (typeof minLevel === 'number' && minLevel > 0) {
    if (applicant.level >= minLevel) {
      wouldFill.push('level');
      notes.push(`等級達到要求（Lv.${applicant.level} ≥ Lv.${minLevel}）`);
    } else {
      notes.push(`等級未達要求（Lv.${applicant.level} < Lv.${minLevel}）`);
    }
  }
  if (wouldFill.length === 0 && notes.length === 0) {
    notes.push('無可對照的委託需求（目前僅以隊伍規則評估）');
  }
  return {
    characterId: applicant.characterId,
    name: applicant.name,
    role: applicant.role,
    level: applicant.level,
    wouldFill,
    notes
  };
}
