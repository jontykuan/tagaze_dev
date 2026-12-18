import { evaluateEventLock, type EventLockDefinition } from './eventLock';
import { SEEDED_COMMISSIONS } from '../../data/commissions';

export interface StoryGuardContext {
    currentFacilityId?: string;
    visitedNpcs: Record<string, boolean>;
    equippedItemIds: string[];
    equippedSkills: string[];
    learnedSkills?: string[];
    completedMissionsCount: number;
    completedMissionIds?: string[];
    inventory?: unknown[];
    isInParty?: boolean;
    activePartyId?: string;
    activePartyMemberCount?: number;
    activePartyStatus?: string;
    visitedTabs?: Record<string, boolean>;
    flags?: Record<string, unknown>;
}

export type StoryAdvanceValidation =
    | { allowed: true }
    | {
        allowed: false;
        blockedBy: {
            code: string;
            reason: string;
            unlockAction: string;
            suggestedCall?: { tool: string; args: Record<string, unknown> };
        };
    };

export function validateStoryOrderAndChoice(
    act: { id: string; nodes: readonly unknown[] },
    acts: ReadonlyArray<{ id: string }>,
    completedActs: readonly string[],
    choiceIndex?: number,
): StoryAdvanceValidation {
    const CHAPTER_PREREQ: Record<string, string> = {
        act_10010_01: 'act_10000_06',
        act_10020_01: 'act_10010_06',
        act_10030_01: 'act_10020_07',
    };
    const chapterReq = CHAPTER_PREREQ[act.id];
    if (chapterReq && acts.some((a) => a.id === chapterReq) && !completedActs.includes(chapterReq)) {
        return {
            allowed: false,
            blockedBy: {
                code: 'PREREQUISITE_ACT_INCOMPLETE',
                reason: `需要先完成前置章節 ${chapterReq}`,
                unlockAction: 'game_advance_story',
                suggestedCall: { tool: 'game_advance_story', args: { actId: chapterReq } }
            }
        };
    }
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
            return {
                allowed: false,
                blockedBy: {
                    code: 'FACILITY_MISMATCH',
                    reason: lock.promptText || '所在設施不符',
                    unlockAction: 'game_visit_facility',
                    suggestedCall: { tool: 'game_visit_facility', args: { facilityId: lock.target.facilityId } }
                }
            };
        }
        const ev = evaluateEventLock(lock, ctx);
        if (ev.isLocked) {
            const unlockAction = ev.lockType === 'SWITCH_TAB' && lock.target?.tabLink === 'party'
                ? 'game_form_party'
                : (LOCK_TOOL_MAP[ev.lockType ?? ''] ?? 'RESOLVE_EVENT_LOCK');
            const cond = (lock.condition ?? lock) as Record<string, any>;
            let suggestedCall: { tool: string; args: Record<string, unknown> } | undefined;
            let extraHint = '';
            if (ev.lockType === 'EQUIP_GEAR') {
                const reqItems = Array.isArray(cond.itemIds) ? cond.itemIds : (cond.itemId ? [cond.itemId] : ['WP01001', 'AR04001']);
                suggestedCall = { tool: 'game_act', args: { action: 'equip_gear', itemIds: reqItems } };
            } else if (ev.lockType === 'EQUIP_SKILL') {
                const reqSkills: string[] = Array.isArray(cond.skillIds) ? cond.skillIds : (cond.skillId ? [cond.skillId] : ['SK10101']);
                const learnedMatch = (ctx.learnedSkills ?? []).find((s) => reqSkills.includes(s));
                if (learnedMatch) {
                    suggestedCall = { tool: 'game_act', args: { action: 'equip_skill', skillId: learnedMatch } };
                } else {
                    suggestedCall = { tool: 'game_advance_story', args: { actId: act.id, actionValue: reqSkills[0] } };
                }
            } else if (ev.lockType === 'TALK_NPC') {
                const npcId = cond.npcId || cond.targetKey || lock.target?.npcId;
                if (npcId) suggestedCall = { tool: 'game_interact_npc', args: { npcId } };
            } else if (ev.lockType === 'NOT_IN_PARTY') {
                suggestedCall = { tool: 'game_leave_party', args: {} };
            } else if (ev.lockType === 'SWITCH_TAB') {
                suggestedCall = lock.target?.tabLink === 'party'
                    ? { tool: 'game_form_party', args: { destination: 'CM40201' } }
                    : { tool: 'game_read_board', args: { boardId: 'main_story' } };
            } else if (ev.lockType === 'COMPLETE_STANDARD_MISSION') {
                const commId = cond.commissionId || cond.targetKey || 'CM40201';
                const comm = SEEDED_COMMISSIONS.find((c) => c.id === commId);
                const reqMin = comm?.minMembers ?? 2;
                if (!ctx.activePartyId) {
                    suggestedCall = { tool: 'game_form_party', args: { commissionId: commId } };
                } else if (ctx.activePartyStatus === 'in_mission') {
                    extraHint = '（隊伍正在委託進行中，請等待結算完成）';
                } else if (typeof ctx.activePartyMemberCount === 'number' && ctx.activePartyMemberCount < reqMin) {
                    suggestedCall = { tool: 'game_invite_party', args: { partyId: ctx.activePartyId, characterName: '<隊友名稱>', position: 'guerrilla' } };
                    extraHint = `（此委託至少需 ${reqMin} 人，目前隊伍 ${ctx.activePartyMemberCount} 人，請先邀請隊友再派遣）`;
                } else {
                    suggestedCall = { tool: 'game_dispatch_mission', args: { commissionId: commId, partyId: ctx.activePartyId } };
                }
            } else if (ev.lockType === 'HAVE_ITEM_QTY' || ev.lockType === 'HOLD_ITEM') {
                const itemId = cond.itemId;
                const reqQty = cond.minQty || cond.itemQuantity || cond.requiredCount || 1;
                const curQty = (ctx.inventory ?? []).reduce((sum: number, e: any) => {
                    const eid = typeof e === 'string' ? e : (e?.itemId ?? e?.id);
                    return eid === itemId ? sum + (typeof e === 'string' ? 1 : (e?.quantity ?? 1)) : sum;
                }, 0);
                extraHint = `（目前進度：${curQty}/${reqQty}）`;
                if (itemId === 'MT21006') {
                    suggestedCall = { tool: 'game_form_party', args: { commissionId: 'CM40217' } };
                    extraHint += '（可組隊承接委託 CM40217「巨木林蔭硬木與菌菇採集」取得菌菇）';
                } else if (itemId === 'MT21004') {
                    suggestedCall = { tool: 'game_form_party', args: { commissionId: 'CM40218' } };
                    extraHint += '（可組隊承接森林採集委託 CM40218 取得晨星淚）';
                }
            }
            return {
                allowed: false,
                blockedBy: {
                    code: 'EVENT_LOCK_UNMET',
                    reason: `${ev.promptText || lock.promptText || '事件鎖條件未滿足'}${extraHint}`,
                    unlockAction,
                    ...(suggestedCall ? { suggestedCall } : {})
                }
            };
        }
    }
    return { allowed: true };
}
