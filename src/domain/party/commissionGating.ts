export interface CommissionGatingContext {
  completedCommissionIds?: string[];
  completedActs?: string[];
  currentStoryActId?: string | null;
  currentStoryNodeIndex?: number;
}

export function checkHiruruRescueCompleted(context: CommissionGatingContext): boolean {
  const completedComms = context.completedCommissionIds || [];
  const completedActs = context.completedActs || [];
  return completedComms.includes('CM40001') || completedActs.includes('act_10000_04');
}

export function checkHiruruRescueStage(context: CommissionGatingContext): boolean {
  if (checkHiruruRescueCompleted(context)) return false;
  return context.currentStoryActId === 'act_10000_04' && (context.currentStoryNodeIndex ?? 0) >= 5;
}

export function filterVisibleCommissions<T extends { id: string; isOneTimeStory?: boolean }>(
  availableCommissions: T[],
  context: CommissionGatingContext
): T[] {
  const completedIds = context.completedCommissionIds || [];
  if (checkHiruruRescueCompleted(context)) {
    return availableCommissions.filter(c => !c.isOneTimeStory && !completedIds.includes(c.id));
  }
  if (checkHiruruRescueStage(context)) {
    return availableCommissions.filter(c => c.id === 'CM40001' && !completedIds.includes(c.id));
  }
  return [];
}
