/**
 * 委託結算引擎（每人基準獎池 × 多崗位協作 × 超額達成獎勵）
 *
 * 設計定案（2026-12-21）：
 * - 取消原 (rewardSilver * coopFactor) / partySize 的人數平分倒掛。
 * - F / E 級（1–2 人低階）：單人維持 1.00x（不懲罰新手），2 崗位給 1.10x–1.15x。
 * - D 級（2–3 人中階）：單人封頂 0.75x / 80% 達成率；3 崗位 1.20x 且可觸發超額戰利品。
 * - C 級以上（3–4 人高階）：單人／雙崗位難以達標；3–4 崗位 1.15x–1.35x 並解鎖雙額外戰利品。
 */

export type CanonicalPartyRole = 'vanguard' | 'guerrilla' | 'aider' | 'rearguard';

const ROLE_ALIAS_MAP: Record<string, CanonicalPartyRole> = {
  vanguard: 'vanguard',
  guerrilla: 'guerrilla',
  scout: 'guerrilla',
  aider: 'aider',
  support: 'aider',
  rearguard: 'rearguard'
};

export function normalizeCanonicalRole(role: string | undefined): CanonicalPartyRole {
  if (!role) return 'vanguard';
  return ROLE_ALIAS_MAP[role.toLowerCase()] ?? 'vanguard';
}

export interface CommissionSettlementInput {
  rank: string;
  baseSilver: number;
  baseExp: number;
  partySize: number;
  memberRoles: string[];
  remainingHostileOrUnknown: number;
  settlementTokens: Record<string, number>;
}

export interface CommissionSettlementResult {
  perMemberSilver: number;
  perMemberExp: number;
  partyMultiplier: number;
  achievementRate: number;
  achievementCap: number;
  distinctRoles: number;
  bonusLootDraws: number;
  tierLabel: 'low_tier_friendly' | 'mid_tier_coop' | 'high_tier_full_coop';
  summaryNote: string;
}

export function calculateCommissionSettlement(
  input: CommissionSettlementInput
): CommissionSettlementResult {
  const rank = (input.rank || 'E').toUpperCase();
  const partySize = Math.max(1, Math.floor(input.partySize || 1));
  const canonicalSet = new Set<CanonicalPartyRole>(
    (input.memberRoles.length > 0 ? input.memberRoles : ['vanguard']).map(normalizeCanonicalRole)
  );
  const distinctRoles = Math.max(1, canonicalSet.size);

  let tierLabel: CommissionSettlementResult['tierLabel'];
  let partyMultiplier: number;
  let achievementCap: number;

  if (rank === 'F') {
    tierLabel = 'low_tier_friendly';
    partyMultiplier = partySize <= 1 ? 1.0 : distinctRoles >= 2 ? 1.1 : 1.05;
    achievementCap = distinctRoles >= 2 ? 1.1 : 1.0;
  } else if (rank === 'E') {
    tierLabel = 'low_tier_friendly';
    partyMultiplier = partySize <= 1 ? 1.0 : distinctRoles >= 2 ? 1.15 : 1.05;
    achievementCap = distinctRoles >= 3 ? 1.2 : distinctRoles >= 2 ? 1.15 : 1.0;
  } else if (rank === 'D') {
    tierLabel = 'mid_tier_coop';
    if (distinctRoles <= 1) {
      partyMultiplier = 0.75;
      achievementCap = 0.8;
    } else if (distinctRoles === 2) {
      partyMultiplier = 1.0;
      achievementCap = 1.15;
    } else if (distinctRoles === 3) {
      partyMultiplier = 1.2;
      achievementCap = 1.3;
    } else {
      partyMultiplier = 1.3;
      achievementCap = 1.4;
    }
  } else if (rank === 'C') {
    tierLabel = 'high_tier_full_coop';
    if (distinctRoles <= 1) {
      partyMultiplier = 0.65;
      achievementCap = 0.7;
    } else if (distinctRoles === 2) {
      partyMultiplier = 0.9;
      achievementCap = 0.85;
    } else if (distinctRoles === 3) {
      partyMultiplier = 1.15;
      achievementCap = 1.3;
    } else {
      partyMultiplier = 1.35;
      achievementCap = 1.45;
    }
  } else if (rank === 'B') {
    tierLabel = 'high_tier_full_coop';
    if (distinctRoles <= 1) {
      partyMultiplier = 0.55;
      achievementCap = 0.65;
    } else if (distinctRoles === 2) {
      partyMultiplier = 0.85;
      achievementCap = 0.85;
    } else if (distinctRoles === 3) {
      partyMultiplier = 1.2;
      achievementCap = 1.35;
    } else {
      partyMultiplier = 1.45;
      achievementCap = 1.55;
    }
  } else {
    // A, S
    tierLabel = 'high_tier_full_coop';
    if (distinctRoles <= 1) {
      partyMultiplier = 0.5;
      achievementCap = 0.6;
    } else if (distinctRoles === 2) {
      partyMultiplier = 0.8;
      achievementCap = 0.8;
    } else if (distinctRoles === 3) {
      partyMultiplier = 1.25;
      achievementCap = 1.4;
    } else {
      partyMultiplier = 1.55;
      achievementCap = 1.65;
    }
  }

  const tokens = input.settlementTokens ?? {};
  const positiveMarks =
    (tokens.vigilance ?? 0) +
    (tokens.endurance ?? 0) +
    (tokens.might ?? 0) +
    (tokens.mercy ?? 0) +
    (tokens.diligence ?? 0) +
    (tokens.harvest ?? 0) +
    (tokens.temperance ?? 0) +
    (tokens.glory ?? 0);
  const markBonus = Math.min(0.45, Math.max(0, positiveMarks) * 0.08);
  const residualPenalty = Math.min(0.3, Math.max(0, input.remainingHostileOrUnknown) * 0.05);
  const rawAchievement = Math.max(0.5, 1.0 + markBonus - residualPenalty);
  const achievementRate = Math.min(achievementCap, Number(rawAchievement.toFixed(2)));

  let bonusLootDraws = 0;
  if (tierLabel === 'mid_tier_coop') {
    if (distinctRoles >= 4 && achievementRate >= 1.3) bonusLootDraws = 2;
    else if (distinctRoles >= 3 && achievementRate >= 1.15) bonusLootDraws = 1;
  } else if (tierLabel === 'high_tier_full_coop') {
    if (distinctRoles >= 4 && achievementRate >= 1.25) bonusLootDraws = 2;
    else if (distinctRoles >= 3 && achievementRate >= 1.15) bonusLootDraws = 1;
  }

  const perMemberSilver = Math.max(1, Math.floor((input.baseSilver ?? 0) * partyMultiplier * achievementRate));
  const perMemberExp = Math.max(1, Math.floor((input.baseExp ?? 0) * partyMultiplier * achievementRate));

  const pct = Math.round(achievementRate * 100);
  const capPct = Math.round(achievementCap * 100);
  const bonusText = bonusLootDraws > 0 ? `、超額戰利品 +${bonusLootDraws} 份` : '';
  const summaryNote = `${rank}級委託｜${partySize}人/${distinctRoles}崗位（協作 ${partyMultiplier.toFixed(2)}x）｜達成率 ${pct}%（上限 ${capPct}%）${bonusText}`;

  return {
    perMemberSilver,
    perMemberExp,
    partyMultiplier,
    achievementRate,
    achievementCap,
    distinctRoles,
    bonusLootDraws,
    tierLabel,
    summaryNote
  };
}
