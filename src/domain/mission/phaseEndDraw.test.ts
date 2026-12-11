import { describe, it, expect } from 'vitest';
import { executePhaseDraw, calculatePhaseDrawCapacity } from './phaseDraw';
import type { MissionMemberRuntime } from './unifiedMissionEngine';

describe('Slice 05: Phase-End Draw via Action Gauge', () => {
  it('should calculate draw capacity based on available action gauge', () => {
    const memberA = {
      maxActionGauge: 150,
      currentActionGauge: 30
    } as MissionMemberRuntime;
    // available = 120 -> capacity = floor(120 / 40) = 3
    expect(calculatePhaseDrawCapacity(memberA)).toBe(3);

    const memberB = {
      maxActionGauge: 100,
      currentActionGauge: 60
    } as MissionMemberRuntime;
    // available = 40 -> capacity = floor(40 / 40) = 1
    expect(calculatePhaseDrawCapacity(memberB)).toBe(1);
  });

  it('should allow members to draw positive marks up to their capacity and leave remaining marks in shared pool', () => {
    const memberA = {
      characterId: 'mem_a',
      name: '亞倫',
      maxActionGauge: 150,
      currentActionGauge: 30,
      contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 }
    } as MissionMemberRuntime;

    const memberB = {
      characterId: 'mem_b',
      name: '希露露',
      maxActionGauge: 100,
      currentActionGauge: 60,
      contributionMarks: { might: 0, mercy: 0, vigilance: 0, diligence: 0, harvest: 0, endurance: 0, greed: 0, temperance: 0 }
    } as MissionMemberRuntime;

    const sharedPool = {
      might: 5,
      vigilance: 0,
      greed: 2
    };

    const remaining = executePhaseDraw([memberA, memberB], sharedPool);

    // Member A drew 3 might marks
    expect(memberA.contributionMarks.might).toBe(3);
    // Member B drew 1 might mark
    expect(memberB.contributionMarks.might).toBe(1);
    // 1 might mark remains un-drawn in pool
    expect(remaining.might).toBe(1);
    // Non-positive or greed marks are not drawn by capacity
    expect(remaining.greed).toBe(2);
  });
});
