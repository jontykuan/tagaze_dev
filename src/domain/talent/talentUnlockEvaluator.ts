import type { MasterTalent } from './types';

export function isTalentUnlocked(talent: MasterTalent, counters: Record<string, number>): boolean {
  const reqCounters = talent.unlock.counters;
  if (!reqCounters) return true;
  for (const [key, threshold] of Object.entries(reqCounters)) {
    if ((counters[key] || 0) < threshold) return false;
  }
  return true;
}
