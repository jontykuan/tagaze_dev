import type { SettlementTokenType } from '../pool/types';

export type MissionLogEventType =
  | 'COMBAT_ATTACK'
  | 'COMBAT_PREEMPTIVE'
  | 'COMBAT_COUNTER'
  | 'SUPPORT_HEAL'
  | 'SUPPORT_DISPEL'
  | 'SEARCH_REVEAL'
  | 'SEARCH_STRIP_INITIATIVE'
  | 'WORK_HARVEST'
  | 'WORK_INTERFERENCE'
  | 'FATIGUE_OVERFLOW'
  | 'LUCKY_DISCOUNT'
  | 'WIPE_RETREAT'
  | 'COMMISSION_COMPLETED';

export interface MissionLogEvent {
  id: string;
  tick: number;
  phaseIndex: number;
  phaseName: string;
  type: MissionLogEventType;
  actorId: string;
  actorName: string;
  targetId?: string;
  targetName?: string;
  actionId?: string;
  damage?: number;
  absorbedDamage?: number;
  remainingHp?: number;
  maxHp?: number;
  healAmount?: number;
  marksGained?: Partial<Record<SettlementTokenType, number>>;
  itemsGained?: Array<{ id: string; name: string; quantity: number }>;
  revealedTokenKind?: 'monster' | 'resource' | 'environment';
  detail?: string;
}
