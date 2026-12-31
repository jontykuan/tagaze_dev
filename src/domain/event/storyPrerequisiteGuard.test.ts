import { describe, expect, it } from 'vitest';
import {
    validateStoryOrderAndChoice,
    validateStoryAdvance,
    NON_REPEATABLE_SIDEQUEST_TERMINAL_ACTS,
} from './storyPrerequisiteGuard';
import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { SEEDED_SKILLS, formatSkillUsageSpec } from '../../data/skills';
import { findManualEntry } from '../../data/mcpManual';

const makeAct = (id: string, nodeCount = 2) => ({
    id,
    nodes: Array.from({ length: nodeCount }, (_, i) => ({ id: `${id}_n${i}` })),
});

describe('validateStoryOrderAndChoice', () => {
    const acts = [
        makeAct('act_10000_00'),
        makeAct('act_10000_01'),
        makeAct('act_10010_01'),
        makeAct('act_10030_02'),
        makeAct('act_10030_03b'),
    ];

    it('enforces predecessor stage only when stage N-1 exists in acts', () => {
        const res1 = validateStoryOrderAndChoice(acts[1], acts, []);
        expect(res1.allowed).toBe(false);
        if (!res1.allowed) {
            expect(res1.blockedBy.code).toBe('PREREQUISITE_ACT_INCOMPLETE');
        }

        const res2 = validateStoryOrderAndChoice(acts[2], acts, []);
        expect(res2).toEqual({ allowed: true });

        const res3 = validateStoryOrderAndChoice(acts[4], acts, ['act_10030_02']);
        expect(res3).toEqual({ allowed: true });
    });

    it('rejects out-of-range or non-integer choiceIndex', () => {
        const res = validateStoryOrderAndChoice(acts[0], acts, [], 99);
        expect(res.allowed).toBe(false);
        if (!res.allowed) {
            expect(res.blockedBy.code).toBe('INVALID_CHOICE');
        }

        const neg = validateStoryOrderAndChoice(acts[0], acts, [], -1);
        expect(neg.allowed).toBe(false);
        if (!neg.allowed) {
            expect(neg.blockedBy.code).toBe('INVALID_CHOICE');
        }

        const valid = validateStoryOrderAndChoice(acts[0], acts, [], 1);
        expect(valid).toEqual({ allowed: true });
    });
});

describe('validateStoryAdvance', () => {
    const acts: Array<{ id: string; nodes: Array<{ id: string; eventLock?: import('./eventLock').EventLockDefinition }> }> = [
        { id: 'act_10000_00', nodes: [{ id: 'n0' }] },
        {
            id: 'act_10000_01',
            nodes: [{ id: 'n1', eventLock: { target: { facilityId: 'FC00105' }, promptText: '前往冒險者公會' } }],
        },
        { id: 'act_10000_04', nodes: [{ id: 'n4' }] },
        {
            id: 'act_10000_05',
            nodes: [
                {
                    id: 'n5',
                    eventLock: {
                        target: { facilityId: 'FC00105' },
                        condition: { type: 'SWITCH_TAB' as const, tabName: 'party' },
                        promptText: '切換至隊伍頁籤',
                    },
                },
            ],
        },
    ];

    it('enforces facilityId match (FACILITY_MISMATCH)', () => {
        const res = validateStoryAdvance(acts[1], acts, ['act_10000_00'], undefined, {
            currentFacilityId: 'FC00101',
            visitedNpcs: {},
            equippedItemIds: [],
            equippedSkills: [],
            completedMissionsCount: 0,
        });
        expect(res.allowed).toBe(false);
        if (!res.allowed) {
            expect(res.blockedBy.code).toBe('FACILITY_MISMATCH');
        }
    });

    it('evaluates evaluateEventLock including SWITCH_TAB (EVENT_LOCK_UNMET)', () => {
        const res = validateStoryAdvance(acts[3], acts, ['act_10000_04'], undefined, {
            currentFacilityId: 'FC00105',
            visitedNpcs: { NP50070: true },
            equippedItemIds: [],
            equippedSkills: [],
            completedMissionsCount: 0,
            visitedTabs: {},
        });
        expect(res.allowed).toBe(false);
        if (!res.allowed) {
            expect(res.blockedBy.code).toBe('EVENT_LOCK_UNMET');
            expect(res.blockedBy.unlockAction).toBeTruthy();
        }
    });

    it('returns allowed: true when order, facilityId, and eventLock are satisfied', () => {
        const res = validateStoryAdvance(acts[3], acts, ['act_10000_04'], undefined, {
            currentFacilityId: 'FC00105',
            visitedNpcs: { NP50070: true },
            equippedItemIds: [],
            equippedSkills: [],
            completedMissionsCount: 0,
            visitedTabs: { party: true },
        });
        expect(res).toEqual({ allowed: true });
    });

    it('blocks non-repeatable choose-one skill sidequests with SIDEQUEST_ALREADY_COMPLETED', () => {
        for (const terminalId of NON_REPEATABLE_SIDEQUEST_TERMINAL_ACTS) {
            const act = SEEDED_QUEST_ACTS.find((a) => a.id === terminalId);
            expect(act, `expected ${terminalId} to exist in SEEDED_QUEST_ACTS`).toBeDefined();
            const res = validateStoryOrderAndChoice(act!, SEEDED_QUEST_ACTS, [terminalId]);
            expect(res.allowed).toBe(false);
            if (!res.allowed) {
                expect(res.blockedBy.code).toBe('SIDEQUEST_ALREADY_COMPLETED');
            }
        }
    });

    it('previews MT21004 deduction on act_10030_01 and MT21006 deduction on act_10020_03', () => {
        const act30 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_10030_01')!;
        const res30 = validateStoryAdvance(act30, SEEDED_QUEST_ACTS, ['act_10020_07'], undefined, {
            currentFacilityId: 'FC00108',
            visitedNpcs: { NP50130: true },
            equippedItemIds: [],
            equippedSkills: [],
            completedMissionsCount: 0,
            inventory: [],
            isInParty: false,
        });
        expect(res30.allowed).toBe(false);
        if (!res30.allowed) {
            expect(res30.blockedBy.reason).toContain('扣除');
            expect(res30.blockedBy.reason).toContain('晨星淚');
            expect(res30.blockedBy.deductsItems).toEqual([{ itemId: 'MT21004', name: '晨星淚', quantity: 1 }]);
        }

        const act20 = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_10020_03')!;
        const res20 = validateStoryAdvance(act20, SEEDED_QUEST_ACTS, ['act_10020_02'], undefined, {
            currentFacilityId: 'FC00104',
            visitedNpcs: { NP50030: true },
            equippedItemIds: [],
            equippedSkills: [],
            completedMissionsCount: 0,
            inventory: [],
        });
        expect(res20.allowed).toBe(false);
        if (!res20.allowed) {
            expect(res20.blockedBy.reason).toContain('扣除');
            expect(res20.blockedBy.reason).toContain('菌菇');
            expect(res20.blockedBy.deductsItems).toEqual([{ itemId: 'MT21006', name: '菌菇', quantity: 15 }]);
            expect(res20.blockedBy.reason).toContain('尚需約 2 趟');
        }
    });

    it('strictly enforces act_10030_02 branch choice on act_10030_03a and act_10030_03b', () => {
        const act03a = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_10030_03a')!;
        const act03b = SEEDED_QUEST_ACTS.find((a) => a.id === 'act_10030_03b')!;
        const baseCtx = {
            currentFacilityId: 'FC00101',
            visitedNpcs: { NP50040: true },
            equippedItemIds: [],
            equippedSkills: [],
            completedMissionsCount: 0,
        };

        const blocked03a = validateStoryAdvance(act03a, SEEDED_QUEST_ACTS, ['act_10030_02'], undefined, {
            ...baseCtx,
            chosenChoices: { act_10030_02: 'stir_report_totoro' },
        });
        expect(blocked03a.allowed).toBe(false);
        if (!blocked03a.allowed) {
            expect(blocked03a.blockedBy.code).toBe('BRANCH_MUTUALLY_EXCLUSIVE');
            expect(blocked03a.blockedBy.suggestedCall).toEqual({ tool: 'game_advance_story', args: { actId: 'act_10030_03b' } });
        }

        const allowed03b = validateStoryAdvance(act03b, SEEDED_QUEST_ACTS, ['act_10030_02'], undefined, {
            ...baseCtx,
            chosenChoices: { act_10030_02: 'stir_report_totoro' },
        });
        if (!allowed03b.allowed) {
            expect(allowed03b.blockedBy.code).not.toBe('BRANCH_MUTUALLY_EXCLUSIVE');
        }

        const blocked03b = validateStoryAdvance(act03b, SEEDED_QUEST_ACTS, ['act_10030_02'], undefined, {
            ...baseCtx,
            chosenChoices: { act_10030_02: 'stir_answer_call' },
        });
        expect(blocked03b.allowed).toBe(false);
        if (!blocked03b.allowed) {
            expect(blocked03b.blockedBy.code).toBe('BRANCH_MUTUALLY_EXCLUSIVE');
            expect(blocked03b.blockedBy.suggestedCall).toEqual({ tool: 'game_advance_story', args: { actId: 'act_10030_03a' } });
        }
    });

    it('produces non-empty 3-element usageSpec for every skill in SEEDED_SKILLS', () => {
        expect(SEEDED_SKILLS.length).toBeGreaterThan(0);
        for (const skill of SEEDED_SKILLS) {
            const spec = formatSkillUsageSpec(skill);
            expect(spec.allowedPositions.length, skill.id).toBeGreaterThanOrEqual(1);
            expect(spec.allowedActions.length, skill.id).toBeGreaterThanOrEqual(1);
            expect(spec.effectSummary.length, skill.id).toBeGreaterThan(0);
        }
    });

    it('documents game_auth, game_get_quest_summary, and skills topic in mcpManual', () => {
        const quickstart = findManualEntry('mcp_quickstart');
        expect(quickstart?.body).toContain('game_auth');
        expect(quickstart?.body).toContain('game_get_quest_summary');
        const skillsEntry = findManualEntry('skills');
        expect(skillsEntry).toBeDefined();
        expect(skillsEntry?.body).toContain('usageSpec');
    });

    it('Issue #3: provides suggested commission source hints for hard leather, metal scrap, ant acid, ore, meat, tuber in HAVE_ITEM_QTY locks', () => {
        const testItems: Array<{ itemId: string; expectedComm: string }> = [
            { itemId: 'MT31005', expectedComm: 'CM40204' },
            { itemId: 'MT11004', expectedComm: 'CM40203' },
            { itemId: 'MT41005', expectedComm: 'CM40205' },
            { itemId: 'MT11001', expectedComm: 'CM40208' },
            { itemId: 'MT31006', expectedComm: 'CM40204' },
            { itemId: 'MT21011', expectedComm: 'CM40201' },
            { itemId: 'MT21004', expectedComm: 'CM40207' },
        ];
        for (const { itemId, expectedComm } of testItems) {
            const act = {
                id: `act_test_mat_${itemId}`,
                nodes: [
                    {
                        eventLock: {
                            id: `lock_${itemId}`,
                            condition: { type: 'HAVE_ITEM_QTY', itemId, minQty: 5 },
                            promptText: `收集素材 ${itemId}`,
                        },
                    },
                ],
            };
            const res = validateStoryAdvance(act as any, [act as any], [], undefined, {
                visitedNpcs: {},
                equippedItemIds: [],
                equippedSkills: [],
                completedMissionsCount: 0,
                inventory: [],
            });
            expect(res.allowed, itemId).toBe(false);
            if (!res.allowed) {
                expect(res.blockedBy.reason, itemId).toContain(expectedComm);
                expect(res.blockedBy.suggestedCall, itemId).toBeDefined();
            }
        }
    });
});
