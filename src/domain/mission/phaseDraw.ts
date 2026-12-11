import type { MissionMemberRuntime } from './unifiedMissionEngine';

export const POSITIVE_DRAW_MARKS = ['might', 'endurance', 'mercy', 'vigilance', 'diligence', 'harvest', 'temperance'] as const;

export function calculatePhaseDrawCapacity(member: Pick<MissionMemberRuntime, 'maxActionGauge' | 'currentActionGauge'>): number {
  return Math.max(1, Math.floor(Math.max(0, member.maxActionGauge - member.currentActionGauge) / 40));
}

export function executePhaseDraw(members: MissionMemberRuntime[], sharedPool: Record<string, number>): Record<string, number> {
  const remaining = { ...sharedPool };
  for (const m of members) {
    let capacity = calculatePhaseDrawCapacity(m);
    for (const mark of POSITIVE_DRAW_MARKS) {
      const available = remaining[mark] || 0;
      if (available > 0 && capacity > 0) {
        const drawn = Math.min(available, capacity);
        (m.contributionMarks as any)[mark] = ((m.contributionMarks as any)[mark] || 0) + drawn;
        remaining[mark] -= drawn;
        capacity -= drawn;
      }
    }
  }
  return remaining;
}
