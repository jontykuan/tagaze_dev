export interface StoryGuardContext {
    currentFacilityId?: string;
    visitedNpcs: Record<string, boolean>;
    equippedItemIds: string[];
    equippedSkills: string[];
    completedMissionsCount: number;
    visitedTabs?: Record<string, boolean>;
    flags?: Record<string, unknown>;
}

export type StoryAdvanceValidation =
    | { allowed: true }
    | { allowed: false; blockedBy: { code: string; reason: string; unlockAction: string } };

export function validateStoryOrderAndChoice(
    act: { id: string; nodes: readonly unknown[] },
    acts: ReadonlyArray<{ id: string }>,
    completedActs: readonly string[],
    choiceIndex?: number,
): StoryAdvanceValidation {
    const match = /^([a-z]+_\d+)_(\d+)/.exec(act.id);
    if (match) {
        const prevStage = Number(match[2]) - 1;
        const prevActs = acts.filter((a) => {
            const m = /^([a-z]+_\d+)_(\d+)/.exec(a.id);
            return m !== null && m[1] === match[1] && Number(m[2]) === prevStage;
        });
        if (prevActs.length > 0 && !prevActs.some((a) => completedActs.includes(a.id))) {
            return { allowed: false, blockedBy: { code: 'PREREQUISITE_ACT_INCOMPLETE', reason: `需要先完成前置階段`, unlockAction: 'COMPLETE_PREREQUISITE_ACT' } };
        }
    }
    if (choiceIndex !== undefined && (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= act.nodes.length)) {
        return { allowed: false, blockedBy: { code: 'INVALID_CHOICE', reason: `選項索引無效`, unlockAction: 'SELECT_VALID_CHOICE' } };
    }
    return { allowed: true };
}
