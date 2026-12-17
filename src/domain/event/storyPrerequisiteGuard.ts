import { evaluateEventLock, type EventLockDefinition } from './eventLock';

export interface StoryGuardContext {
    currentFacilityId?: string;
    visitedNpcs: Record<string, boolean>;
    equippedItemIds: string[];
    equippedSkills: string[];
    completedMissionsCount: number;
    completedMissionIds?: string[];
    inventory?: unknown[];
    isInParty?: boolean;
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
    const branchMatch = /^([a-z]+_\d+_\d+)([ab])$/.exec(act.id);
    if (branchMatch) {
        const siblingId = `${branchMatch[1]}${branchMatch[2] === 'a' ? 'b' : 'a'}`;
        if (completedActs.includes(siblingId)) {
            return { allowed: false, blockedBy: { code: 'BRANCH_MUTUALLY_EXCLUSIVE', reason: '已完成另一條互斥分支', unlockAction: 'SELECT_VALID_CHOICE' } };
        }
    }
    if (choiceIndex !== undefined && (!Number.isInteger(choiceIndex) || choiceIndex < 0 || choiceIndex >= act.nodes.length)) {
        return { allowed: false, blockedBy: { code: 'INVALID_CHOICE', reason: `選項索引無效`, unlockAction: 'SELECT_VALID_CHOICE' } };
    }
    return { allowed: true };
}

const LOCK_TOOL_MAP: Record<string, string> = {
    TALK_NPC: 'game_interact_npc',
    EQUIP_GEAR: 'game_act',
    EQUIP_SKILL: 'game_act',
    HOLD_ITEM: 'game_interact_npc',
    HAVE_ITEM_QTY: 'game_dispatch_mission',
    NOT_IN_PARTY: 'game_leave_party',
    SWITCH_TAB: 'game_read_board',
    COMPLETE_STANDARD_MISSION: 'game_dispatch_mission',
};

export function validateStoryAdvance(
    act: { id: string; nodes: ReadonlyArray<{ eventLock?: EventLockDefinition }> },
    acts: ReadonlyArray<{ id: string }>,
    completedActs: readonly string[],
    choiceIndex: number | undefined,
    ctx: StoryGuardContext,
): StoryAdvanceValidation {
    const order = validateStoryOrderAndChoice(act, acts, completedActs, choiceIndex);
    if (!order.allowed) return order;
    for (const node of act.nodes) {
        const lock = node.eventLock;
        if (!lock) continue;
        if (lock.target?.facilityId && lock.target.facilityId !== ctx.currentFacilityId) {
            return { allowed: false, blockedBy: { code: 'FACILITY_MISMATCH', reason: lock.promptText || '所在設施不符', unlockAction: 'game_visit_facility' } };
        }
        const ev = evaluateEventLock(lock, ctx);
        if (ev.isLocked) {
            const unlockAction = ev.lockType === 'SWITCH_TAB' && lock.target?.tabLink === 'party'
                ? 'game_form_party'
                : (LOCK_TOOL_MAP[ev.lockType ?? ''] ?? 'RESOLVE_EVENT_LOCK');
            return { allowed: false, blockedBy: { code: 'EVENT_LOCK_UNMET', reason: ev.promptText || lock.promptText || '事件鎖條件未滿足', unlockAction } };
        }
    }
    return { allowed: true };
}
