import { describe, it, expect } from 'vitest';
import {
  sortTurnOrder,
  resolveEnemyDefaultTarget,
  markEntityTargeted,
  type CombatEntity
} from './combatTurnOrderEngine';

describe('Slice 34: Combat Turn Order and Fallback Targeting', () => {
  it('sorts acting entities by speed descending', () => {
    const entities: CombatEntity[] = [
      { id: 'e1', speed: 120, role: 'vanguard' },
      { id: 'e2', speed: 150, role: 'enemy' },
      { id: 'e3', speed: 90, role: 'aider' }
    ];
    const sorted = sortTurnOrder(entities);
    expect(sorted.map(e => e.id)).toEqual(['e2', 'e1', 'e3']);
  });

  it('moves entities with slow to the end, ordered by slowStacks descending', () => {
    const entities: CombatEntity[] = [
      { id: 'e1', speed: 200, role: 'vanguard', slowStacks: 2 },
      { id: 'e2', speed: 100, role: 'enemy' },
      { id: 'e3', speed: 180, role: 'aider', slowStacks: 1 }
    ];
    const sorted = sortTurnOrder(entities);
    // e2 has no slow -> first.
    // e3 has 1 stack slow -> before e1.
    // e1 has 2 stacks slow -> last.
    expect(sorted.map(e => e.id)).toEqual(['e2', 'e3', 'e1']);
  });

  it('enemy selects default target following vanguard > rearguard > guerrilla > aider', () => {
    expect(resolveEnemyDefaultTarget(['aider', 'rearguard'])).toBe('rearguard');
    expect(resolveEnemyDefaultTarget(['aider', 'guerrilla'])).toBe('guerrilla');
    expect(resolveEnemyDefaultTarget(['aider', 'vanguard'])).toBe('vanguard');
  });

  it('marks entity as targeted', () => {
    const entity: CombatEntity = { id: 'm1', speed: 100, role: 'enemy' };
    const updated = markEntityTargeted(entity);
    expect(updated.isTargeted).toBe(true);
  });
});
