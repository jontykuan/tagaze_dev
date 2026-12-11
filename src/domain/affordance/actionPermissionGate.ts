import { parseScopedAction } from './scopedActionParser';

export interface ActionGateResult {
  allowed: boolean;
  code?: 'ACTION_NOT_AFFORDED';
}

export function checkActionAffordance(actionKey: string, allowedKeys: string[]): ActionGateResult {
  if (!actionKey || !parseScopedAction(actionKey)) {
    return { allowed: false, code: 'ACTION_NOT_AFFORDED' };
  }
  return allowedKeys.includes(actionKey)
    ? { allowed: true }
    : { allowed: false, code: 'ACTION_NOT_AFFORDED' };
}
