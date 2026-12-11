import { describe, it, expect } from 'vitest';
import {
  validateTacticalAction,
  getAllowedTacticalActions,
  evaluatePartyTactics,
  type ValidationResult
} from './tacticsValidator';

describe('Slice 32: Tactics Legality Validator', () => {
  it('allows valid actions in move phase', () => {
    expect(validateTacticalAction('move', 'vanguard', 'scout')).toEqual({ isValid: true });
    expect(validateTacticalAction('move', 'vanguard', 'counter')).toEqual({ isValid: true });
    expect(validateTacticalAction('move', 'guerrilla', 'work')).toEqual({ isValid: true });
    expect(validateTacticalAction('move', 'aider', 'support')).toEqual({ isValid: true });
    expect(validateTacticalAction('move', 'rearguard', 'work')).toEqual({ isValid: true });
  });

  it('allows valid actions in execution phase', () => {
    expect(validateTacticalAction('execution', 'vanguard', 'support')).toEqual({ isValid: true });
    expect(validateTacticalAction('execution', 'guerrilla', 'scout')).toEqual({ isValid: true });
    expect(validateTacticalAction('execution', 'aider', 'work')).toEqual({ isValid: true });
    expect(validateTacticalAction('execution', 'rearguard', 'counter')).toEqual({ isValid: true });
  });

  it('rejects forbidden actions with reason', () => {
    const res1: ValidationResult = validateTacticalAction('move', 'vanguard', 'work');
    expect(res1.isValid).toBe(false);
    expect(res1.reason).toBe('FORBIDDEN_ACTION_FOR_POSITION');

    const res2: ValidationResult = validateTacticalAction('execution', 'rearguard', 'work');
    expect(res2.isValid).toBe(false);
    expect(res2.reason).toBe('FORBIDDEN_ACTION_FOR_POSITION');
  });

  describe('evaluatePartyTactics (Slice 44)', () => {
    it('provides allowed actions for each position and phase', () => {
      expect(getAllowedTacticalActions('move', 'vanguard')).toEqual(['scout', 'counter']);
      expect(getAllowedTacticalActions('execution', 'aider')).toEqual(['support', 'work']);
    });

    it('evaluates valid party departure under modern tactical rules', () => {
      const result = evaluatePartyTactics({
        members: [
          {
            id: 'm1',
            position: 'vanguard',
            actions: { move: 'scout', execution: 'counter' }
          },
          {
            id: 'm2',
            position: 'aider',
            actions: { move: 'support', execution: 'support' }
          }
        ]
      });

      expect(result.canDepart).toBe(true);
      expect(result.invalidMemberIds).toEqual([]);
    });

    it('flags members with invalid tactical actions', () => {
      const result = evaluatePartyTactics({
        members: [
          {
            id: 'm1',
            position: 'vanguard',
            actions: { move: 'work', execution: 'counter' }
          }
        ]
      });

      expect(result.canDepart).toBe(false);
      expect(result.invalidMemberIds).toContain('m1');
    });
  });
});
