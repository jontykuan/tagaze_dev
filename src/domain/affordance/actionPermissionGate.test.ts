import { describe, it, expect } from 'vitest';
import { checkActionAffordance } from './actionPermissionGate';

describe('Slice 16: Semantic Affordance Invariant Gate', () => {
  it('permits action present in allowed whitelist', () => {
    const whitelist = ['tab:story', 'choose:1', 'npc:foca:talk'];
    const res = checkActionAffordance('choose:1', whitelist);
    expect(res).toEqual({ allowed: true });
  });

  it('rejects action absent from whitelist with ACTION_NOT_AFFORDED', () => {
    const whitelist = ['tab:story', 'choose:1'];
    const res = checkActionAffordance('choose:5', whitelist);
    expect(res).toEqual({ allowed: false, code: 'ACTION_NOT_AFFORDED' });
  });

  it('rejects empty or malformed actions', () => {
    const whitelist = ['tab:story'];
    expect(checkActionAffordance('', whitelist)).toEqual({ allowed: false, code: 'ACTION_NOT_AFFORDED' });
    expect(checkActionAffordance('hack', whitelist)).toEqual({ allowed: false, code: 'ACTION_NOT_AFFORDED' });
  });
});
