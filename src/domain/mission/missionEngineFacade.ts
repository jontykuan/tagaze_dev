import type { Character } from '../character/types';
import type { MasterCommission } from '../../data';

import { UnifiedMissionEngine, UnifiedCommissionResult } from './unifiedMissionEngine';
import {
  evaluatePartyTactics,
  validateTacticalAction,
  getAllowedTacticalActions,
  MissionPhaseType,
  PartyPosition,
  TacticalAction,
  PartyTacticsEvaluationInput,
  PartyTacticsEvaluationOutput,
  ValidationResult
} from './tacticsValidator';
import {
  consumeActionGauge,
  TacticalSkill,
  ActionExecutionResult
} from './actionGaugeConsumer';

export interface MissionExecutionRequest {
  commission: MasterCommission;
  playerCharacter: Character;
  learnedSkills?: string[];
  configuredActions?: Record<number, string[]>;
  playerPosition?: PartyPosition;
}

export interface MissionSimulationSummary {
  success: boolean;
  commissionResult: UnifiedCommissionResult;
  isValidTactics: boolean;
  totalLogsCount: number;
}

/**
 * MissionEngineFacade
 *
 * Serves as the single public entry point for mission execution and simulations.
 * Coordinates tactics validation, action gauge processing, and commissionSession runs.
 */
export class MissionEngineFacade {
  /**
   * Validates a single member's action in a phase against their assigned position.
   */
  public validateAction(phase: MissionPhaseType, pos: PartyPosition, action: TacticalAction): ValidationResult {
    return validateTacticalAction(phase, pos, action);
  }

  /**
   * Retrieves allowed tactical actions for a given phase and position.
   */
  public getAllowedActions(phase: MissionPhaseType, pos: PartyPosition): readonly TacticalAction[] {
    return getAllowedTacticalActions(phase, pos);
  }

  /**
   * Evaluates overall party tactics to verify departure eligibility.
   */
  public evaluateTactics(input: PartyTacticsEvaluationInput): PartyTacticsEvaluationOutput {
    return evaluatePartyTactics(input);
  }

  /**
   * Consumes action gauge for tactical skills given weapon gauge modifier.
   */
  public consumeGauge(
    capacity: number,
    action: TacticalAction,
    skills: readonly TacticalSkill[],
    gaugeModifier: number = 0
  ): ActionExecutionResult {
    return consumeActionGauge(capacity, action, skills, gaugeModifier);
  }

  /**
   * Executes a mission simulation given commission and player specifications.
   */
  public runMissionSimulation(request: MissionExecutionRequest): MissionSimulationSummary {
    const {
      commission,
      playerCharacter,
      learnedSkills = [],
      configuredActions = { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] },
      playerPosition = 'vanguard'
    } = request;

    const commissionResult = UnifiedMissionEngine.executeCommission(
      commission,
      playerCharacter,
      learnedSkills,
      configuredActions,
      playerPosition
    );

    return {
      success: commissionResult.success,
      commissionResult,
      isValidTactics: true,
      totalLogsCount: (commissionResult.finalLogs || []).length
    };
  }
}

export const missionEngineFacade = new MissionEngineFacade();
