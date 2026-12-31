import { evaluateEventLock, type EventLockDefinition } from './eventLock';
import { SEEDED_COMMISSIONS } from '../../data/commissions';
import { SEEDED_ITEMS } from '../../data/items';

export const NON_REPEATABLE_SIDEQUEST_TERMINAL_ACTS: ReadonlySet<string> = new Set([
    'act_10108_03',
    'act_10109_03',
    'act_10110_03',
    'act_10111_03',
    'act_10112_04',
    'act_10113_03',
    'act_10114_03',
    'act_10115_04',
    'act_10116_04',
    'act_10117_04',
    'act_10118_04',
]);

const NON_REPEATABLE_SIDEQUEST_PREFIXES: ReadonlySet<string> = new Set(
    Array.from(NON_REPEATABLE_SIDEQUEST_TERMINAL_ACTS, (id) => id.replace(/_\d+$/, ''))
);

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
    activePartyIsLeader?: boolean;
    activePartyCommissionId?: string;
    activePartyDestination?: string;
    visitedTabs?: Record<string, boolean>;
    flags?: Record<string, unknown>;
    chosenChoices?: Record<string, string>;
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
            deductsItems?: Array<{ itemId: string; name: string; quantity: number }>;
        };
    };

export function validateStoryOrderAndChoice(
    act: { id: string; nodes: readonly unknown[] },
    acts: ReadonlyArray<{ id: string }>,
    completedActs: readonly string[],
    choiceIndex?: number,
): StoryAdvanceValidation {
    const actPrefix = act.id.replace(/_\d+$/, '');
    if (
        (NON_REPEATABLE_SIDEQUEST_TERMINAL_ACTS.has(act.id) || NON_REPEATABLE_SIDEQUEST_PREFIXES.has(actPrefix)) &&
        completedActs.includes(act.id)
    ) {
        return {
            allowed: false,
            blockedBy: {
                code: 'SIDEQUEST_ALREADY_COMPLETED',
                reason: `支線章節 ${act.id} 已完成且不可重複推進或重選獎勵`,
                unlockAction: 'SELECT_OTHER_ACT',
            },
        };
    }
    const CHAPTER_PREREQ: Record<string, string> = {
        act_10010_01: 'act_10000_06',
        act_10020_01: 'act_10010_06',
        act_10030_01: 'act_10020_07',
        act_30000_01: 'act_20000_05',
        act_40000_01: 'act_30000_08',
        act_50000_01: 'act_40000_03',
        act_60000_01: 'act_50000_03',
        act_70000_01: 'act_60000_03',
        act_10101_01: 'act_10000_06',
        act_10102_01: 'act_10000_06',
        act_10103_01: 'act_10000_06',
        act_10104_01: 'act_10000_06',
        act_10105_01: 'act_10000_06',
        act_10106_01: 'act_10000_06',
        act_10107_01: 'act_10000_06',
        act_10108_01: 'act_10010_06',
        act_10109_01: 'act_10010_06',
        act_10110_01: 'act_10010_06',
        act_10111_01: 'act_10010_06',
        act_10112_01: 'act_10010_06',
        act_10113_01: 'act_10020_07',
        act_10114_01: 'act_10020_07',
        act_10115_01: 'act_10020_07',
        act_10116_01: 'act_10020_07',
        act_10117_01: 'act_10020_07',
        act_10118_01: 'act_10020_07',
    };
    const CHAPTER_PREREQ_ANY: Record<string, string[]> = {
        act_20000_01: ['act_10030_03a', 'act_10030_03b'],
    };
    const chapterReqAny = CHAPTER_PREREQ_ANY[act.id];
    if (chapterReqAny && !chapterReqAny.some((reqId) => completedActs.includes(reqId))) {
        return {
            allowed: false,
            blockedBy: {
                code: 'PREREQUISITE_ACT_INCOMPLETE',
                reason: `需要先完成第一章選邊（${chapterReqAny.join(' 或 ')}）`,
                unlockAction: 'game_advance_story',
                suggestedCall: { tool: 'game_advance_story', args: { actId: 'act_10030_02' } }
            }
        };
    }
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

function suggestCommissionAction(
    commId: string,
    ctx: StoryGuardContext
): { call?: { tool: string; args: Record<string, unknown> }; hint: string } {
    const comm = SEEDED_COMMISSIONS.find((c) => c.id === commId);
    const injectedCount = (comm?.storyInjection?.requiredNpcIds ?? []).length;
    const reqMin = Math.max(1, (comm?.minMembers ?? 2) - injectedCount);
    if (!ctx.activePartyId) {
        if (reqMin >= 2) {
            return {
                call: { tool: 'game_list_parties', args: {} },
                hint: `（此委託至少需 ${comm?.minMembers ?? reqMin} 人，建議先以 game_list_parties 查看並加入現有招募隊伍，避免多人都開單人隊；若無合適隊伍再以 game_form_party({ destination: "${commId}", commissionId: "${commId}" }) 開隊並邀請隊友）`
            };
        }
        return { call: { tool: 'game_form_party', args: { destination: commId, commissionId: commId } }, hint: '' };
    }
    if (ctx.activePartyStatus === 'in_mission') {
        return { hint: '（隊伍正在委託進行中，請等待結算完成）' };
    }
    const partyTarget = ctx.activePartyCommissionId || ctx.activePartyDestination;
    if (partyTarget && partyTarget !== commId) {
        return {
            call: { tool: 'game_leave_party', args: ctx.activePartyId ? { partyId: ctx.activePartyId } : {} },
            hint: `（目前隊伍目標為 ${partyTarget}，與此步驟所需委託 ${commId} 不符，請先離隊再重新開隊）`
        };
    }
    if (ctx.activePartyIsLeader === false) {
        return { hint: '（目前為隊員身分，請先呼叫 game_ready 並等待隊長邀請／派遣）' };
    }
    if (typeof ctx.activePartyMemberCount === 'number' && ctx.activePartyMemberCount < reqMin) {
        const npcNote = injectedCount > 0 ? `（含隨隊 NPC ${injectedCount} 名，玩家至少需 ${reqMin} 名）` : '';
        return {
            hint: `（此委託至少需 ${comm?.minMembers ?? reqMin} 人${npcNote}，目前隊伍玩家 ${ctx.activePartyMemberCount} 人，請先從 game_look 的 nearbyAdventurers 挑選隊友，再以 game_invite_party 邀請入隊）`
        };
    }
    return { call: { tool: 'game_dispatch_mission', args: { commissionId: commId, partyId: ctx.activePartyId } }, hint: '' };
}

export interface MaterialSourceHint {
    itemId: string;
    name: string;
    suggestedCommissions: string[];
    primaryCommissionId?: string;
    hint: string;
}

const MATERIAL_SOURCE_OVERRIDES: Record<string, { commissions: string[]; harvestNote?: string }> = {
    MT21006: { commissions: ['CM40217'] },
    MT21004: { commissions: ['CM40207', 'CM40101', 'CM40102'] },
    MT31005: { commissions: ['CM40204', 'CM40202'], harvestNote: '或於平原／森林對野豬、野豬崽、森林狼、暴熊使用解體取得' },
    MT11004: { commissions: ['CM40203', 'CM40206', 'CM40208'], harvestNote: '或於平原／暗渠對地精、竊鼠、盜賊使用解體取得' },
    MT41005: { commissions: ['CM40205', 'CM40409'], harvestNote: '或於暗渠對工蟻、兵蟻使用解體取得' },
    MT11001: { commissions: ['CM40208'] },
    MT31006: { commissions: ['CM40204'], harvestNote: '或於平原／森林對野豬、森林狼、暴熊、野兔使用解體取得' },
    MT21011: { commissions: ['CM40201'] },
};

export function getMaterialSourceHint(itemId: string): MaterialSourceHint | undefined {
    const itemDef = SEEDED_ITEMS.find((i) => i.id === itemId);
    const name = itemDef?.name ?? itemId;
    const override = MATERIAL_SOURCE_OVERRIDES[itemId];
    const dynamicComms = SEEDED_COMMISSIONS
        .filter((c) => !c.isOneTimeStory && (c.lootTable ?? []).some((l) => l.itemId === itemId))
        .map((c) => c.id);
    const commissions = override
        ? Array.from(new Set([...override.commissions, ...dynamicComms]))
        : dynamicComms;
    if (commissions.length === 0) return undefined;
    const primaryCommissionId = commissions[0];
    const primaryComm = SEEDED_COMMISSIONS.find((c) => c.id === primaryCommissionId);
    const commList = commissions.slice(0, 3).join('／');
    const titlePart = primaryComm ? `（如 ${primaryComm.id}「${primaryComm.title}」）` : '';
    const harvestPart = override?.harvestNote ? `，${override.harvestNote}` : '';
    return {
        itemId,
        name,
        suggestedCommissions: commissions,
        primaryCommissionId,
        hint: `可承接委託 ${commList}${titlePart} 取得 ${name}${harvestPart}`
    };
}

export function validateStoryAdvance(
    act: { id: string; nodes: ReadonlyArray<{ eventLock?: EventLockDefinition }> },
    acts: ReadonlyArray<{ id: string }>,
    completedActs: readonly string[],
    choiceIndex: number | undefined,
    ctx: StoryGuardContext,
): StoryAdvanceValidation {
    const order = validateStoryOrderAndChoice(act, acts, completedActs, choiceIndex);
    if (!order.allowed) return order;
    // [2026-12-31 #1] 嚴格依 act_10030_02 已選陣營鎖定 03a/03b，防止交信組誤推 03a 或喚醒組誤推 03b
    const ch1BranchChoice = ctx.chosenChoices?.['act_10030_02'];
    if (act.id === 'act_10030_03a' && ch1BranchChoice === 'stir_report_totoro') {
        return {
            allowed: false,
            blockedBy: {
                code: 'BRANCH_MUTUALLY_EXCLUSIVE',
                reason: '你於 act_10030_02 已選擇向公會長多多羅通報，不可推進 act_10030_03a，請改推進 act_10030_03b。',
                unlockAction: 'game_advance_story',
                suggestedCall: { tool: 'game_advance_story', args: { actId: 'act_10030_03b' } }
            }
        };
    }
    if (act.id === 'act_10030_03b' && ch1BranchChoice === 'stir_answer_call') {
        return {
            allowed: false,
            blockedBy: {
                code: 'BRANCH_MUTUALLY_EXCLUSIVE',
                reason: '你於 act_10030_02 已選擇回應斯提爾密信，不可推進 act_10030_03b，請改推進 act_10030_03a。',
                unlockAction: 'game_advance_story',
                suggestedCall: { tool: 'game_advance_story', args: { actId: 'act_10030_03a' } }
            }
        };
    }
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
            let deductsItems: Array<{ itemId: string; name: string; quantity: number }> | undefined;
            if (ev.lockType === 'EQUIP_GEAR') {
                const reqItems = Array.isArray(cond.itemIds) ? cond.itemIds : (cond.itemId ? [cond.itemId] : ['WP01001', 'AR04001']);
                const invIds = new Set((ctx.inventory ?? []).map((e: any) => (typeof e === 'string' ? e : String(e?.itemId ?? e?.id ?? ''))));
                if (reqItems.every((id: string) => invIds.has(id))) {
                    suggestedCall = { tool: 'game_act', args: { action: 'equip_gear', itemIds: reqItems } };
                } else {
                    extraHint = '（背包尚未持有對應裝備，請先與相關 NPC 對話領取或至商店購買）';
                }
            } else if (ev.lockType === 'EQUIP_SKILL') {
                const reqSkills: string[] = Array.isArray(cond.skillIds) ? cond.skillIds : (cond.skillId ? [cond.skillId] : ['SK10101']);
                const learnedMatch = (ctx.learnedSkills ?? []).find((s) => reqSkills.includes(s));
                if (learnedMatch) {
                    suggestedCall = { tool: 'game_act', args: { action: 'equip_skill', skillId: learnedMatch } };
                } else if (reqSkills.length === 1) {
                    suggestedCall = { tool: 'game_advance_story', args: { actId: act.id, actionValue: reqSkills[0] } };
                } else {
                    extraHint = `（請從章節選項挑選欲學習之技能：${reqSkills.join(' / ')}，傳入 game_advance_story 的 actionValue）`;
                }
            } else if (ev.lockType === 'TALK_NPC') {
                const npcId = cond.npcId || cond.targetKey || lock.target?.npcId;
                if (npcId) suggestedCall = { tool: 'game_interact_npc', args: { npcId } };
            } else if (ev.lockType === 'NOT_IN_PARTY') {
                suggestedCall = { tool: 'game_leave_party', args: ctx.activePartyId ? { partyId: ctx.activePartyId } : {} };
            } else if (ev.lockType === 'SWITCH_TAB') {
                if (lock.target?.tabLink === 'party') {
                    suggestedCall = ctx.activePartyId
                        ? { tool: 'game_look', args: {} }
                        : { tool: 'game_form_party', args: { destination: 'CM40201' } };
                } else {
                    suggestedCall = { tool: 'game_read_board', args: { boardId: 'main_story' } };
                }
            } else if (ev.lockType === 'COMPLETE_STANDARD_MISSION') {
                const commId = cond.commissionId || cond.targetKey || 'CM40201';
                const res = suggestCommissionAction(commId, ctx);
                suggestedCall = res.call;
                extraHint = res.hint;
            } else if (ev.lockType === 'HAVE_ITEM_QTY' || ev.lockType === 'HOLD_ITEM') {
                const itemId = cond.itemId;
                const reqQty = cond.minQty || cond.itemQuantity || cond.requiredCount || 1;
                const curQty = (ctx.inventory ?? []).reduce((sum: number, e: any) => {
                    const eid = typeof e === 'string' ? e : (e?.itemId ?? e?.id);
                    return eid === itemId ? sum + (typeof e === 'string' ? 1 : (e?.quantity ?? 1)) : sum;
                }, 0);
                extraHint = `（目前進度：${curQty}/${reqQty}）`;
                if (ev.lockType === 'HAVE_ITEM_QTY' && itemId) {
                    const itemDef = SEEDED_ITEMS.find((i) => i.id === itemId);
                    const itemName = itemDef?.name ?? itemId;
                    deductsItems = [{ itemId, name: itemName, quantity: reqQty }];
                    extraHint += `（推進此章節將扣除 [${itemName}] ×${reqQty}）`;
                }
                if (itemId === 'MT21006') {
                    const res = suggestCommissionAction('CM40217', ctx);
                    suggestedCall = res.call;
                    const remain = Math.max(0, reqQty - curQty);
                    const estRuns = Math.max(1, Math.ceil(remain / 8));
                    extraHint += `（可承接委託 CM40217「巨木林蔭硬木與菌菇採集」取得菌菇，每趟約 8–10 個、尚需約 ${estRuns} 趟）${res.hint}`;
                } else if (itemId) {
                    const srcHint = getMaterialSourceHint(itemId);
                    if (srcHint?.primaryCommissionId) {
                        const res = suggestCommissionAction(srcHint.primaryCommissionId, ctx);
                        suggestedCall = res.call;
                        extraHint += `（${srcHint.hint}）${res.hint}`;
                    }
                }
            }
            return {
                allowed: false,
                blockedBy: {
                    code: 'EVENT_LOCK_UNMET',
                    reason: `${ev.promptText || lock.promptText || '事件鎖條件未滿足'}${extraHint}`,
                    unlockAction,
                    ...(suggestedCall ? { suggestedCall } : {}),
                    ...(deductsItems ? { deductsItems } : {})
                }
            };
        }
    }
    return { allowed: true };
}
