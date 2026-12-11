import type { MasterSkill } from '../../data/skills';
import type { TacticalAction, PartyPosition } from './tacticsValidator';

export function filterSkillsByMicroStepAndPosition(
  skills: readonly MasterSkill[],
  action: TacticalAction,
  position: PartyPosition
): MasterSkill[] {
  return skills.filter(s => {
    const actionMatches = !s.allowedActions || s.allowedActions.length === 0 || (s.allowedActions as string[]).includes(action);
    const posMatches = !s.allowedPositions || s.allowedPositions.length === 0 || s.allowedPositions.includes(position);
    return actionMatches && posMatches;
  });
}
