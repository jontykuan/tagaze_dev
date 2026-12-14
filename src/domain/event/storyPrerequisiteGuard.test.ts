import { describe, expect, it } from 'vitest';
import { validateStoryOrderAndChoice } from './storyPrerequisiteGuard';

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
