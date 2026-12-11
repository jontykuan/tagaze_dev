export type MissionPhaseType = 'move' | 'execution';
export type PartyPosition = 'vanguard' | 'guerrilla' | 'aider' | 'rearguard';
export type TacticalAction = 'support' | 'scout' | 'counter' | 'work';
export interface ValidationResult { readonly isValid: boolean; readonly reason?: string; }

const VALID_ACTIONS: Record<MissionPhaseType, Record<PartyPosition, readonly TacticalAction[]>> = {
  move: {
    vanguard: ['scout', 'counter'], guerrilla: ['scout', 'work'],
    aider: ['counter', 'support'], rearguard: ['support', 'work']
  },
  execution: {
    vanguard: ['counter', 'support'], guerrilla: ['scout', 'work'],
    aider: ['support', 'work'], rearguard: ['scout', 'counter']
  }
};

export function getAllowedTacticalActions(phase: MissionPhaseType, pos: PartyPosition): readonly TacticalAction[] {
  return VALID_ACTIONS[phase]?.[pos] || [];
}

export function validateTacticalAction(phase: MissionPhaseType, pos: PartyPosition, action: TacticalAction): ValidationResult {
  const allowed = getAllowedTacticalActions(phase, pos);
  return allowed.includes(action) ? { isValid: true } : { isValid: false, reason: 'FORBIDDEN_ACTION_FOR_POSITION' };
}

export interface PartyTacticsMemberInput {
  id: string;
  position: PartyPosition;
  actions: {
    move?: TacticalAction;
    execution?: TacticalAction;
  };
}

export interface PartyTacticsEvaluationInput {
  members: PartyTacticsMemberInput[];
}

export interface PartyTacticsEvaluationOutput {
  canDepart: boolean;
  invalidMemberIds: string[];
}

export function evaluatePartyTactics(input: PartyTacticsEvaluationInput): PartyTacticsEvaluationOutput {
  const invalidMemberIds: string[] = [];

  for (const member of input.members) {
    const moveValid = !member.actions.move || validateTacticalAction('move', member.position, member.actions.move).isValid;
    const execValid = !member.actions.execution || validateTacticalAction('execution', member.position, member.actions.execution).isValid;
    if (!moveValid || !execValid) {
      invalidMemberIds.push(member.id);
    }
  }

  const canDepart = input.members.length >= 1 && invalidMemberIds.length === 0;
  return { canDepart, invalidMemberIds };
}
