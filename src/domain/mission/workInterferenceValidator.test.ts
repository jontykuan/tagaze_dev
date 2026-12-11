import { describe, it, expect } from 'vitest';
import { evaluateWorkInterference, type ThreatUnit } from './workInterferenceValidator';

describe('Slice 35: Work Interference Validator', () => {
  it('blocks work conversion when living untargeted enemy exists', () => {
    const enemies: ThreatUnit[] = [
      { id: 'm1', isAlive: true, isTargeted: false },
      { id: 'm2', isAlive: true, isTargeted: true }
    ];
    expect(evaluateWorkInterference(enemies)).toEqual({ isInterfered: true });
  });

  it('allows work conversion when all living enemies are targeted or dead', () => {
    const enemies: ThreatUnit[] = [
      { id: 'm1', isAlive: true, isTargeted: true },
      { id: 'm2', isAlive: false, isTargeted: false }
    ];
    expect(evaluateWorkInterference(enemies)).toEqual({ isInterfered: false });
  });

  it('allows work conversion when no enemies exist', () => {
    expect(evaluateWorkInterference([])).toEqual({ isInterfered: false });
  });
});
