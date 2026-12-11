import type { Character } from '../character/types';
export interface InventorySlot { id: string; itemId: string; quantity: number; isEquipped: boolean; equippedSlot?: any; item?: any; }

export const ClientCommandType = {
  EQUIP_ITEM: 'EQUIP_ITEM',
  UNEQUIP_ITEM: 'UNEQUIP_ITEM',
  ADVANCE_STORY: 'ADVANCE_STORY',
  ALLOCATE_STAT: 'ALLOCATE_STAT',
  START_COMMISSION: 'START_COMMISSION',
  CREATE_PARTY: 'CREATE_PARTY',
  JOIN_PARTY: 'JOIN_PARTY',
  SUBMIT_VOTE: 'SUBMIT_VOTE'
} as const;

export type ClientCommandTypeKey = typeof ClientCommandType[keyof typeof ClientCommandType];

export interface ClientCommand<T = any> {
  type: ClientCommandTypeKey | string;
  payload: T;
  nonce?: string;
  timestamp: number;
}

export interface AuthoritativeGameState {
  character: Character;
  inventory: InventorySlot[];
  story: {
    currentActId: string;
    currentNodeIndex: number;
    completedActs: string[];
  };
  activeCommission: any | null;
  unreadMailCount: number;
}

export interface GameStateSnapshot {
  sequenceNumber: number;
  serverTimestamp: number;
  state: AuthoritativeGameState;
}

export function createClientCommand<T>(
  type: ClientCommandTypeKey | string,
  payload: T,
  nonce?: string
): ClientCommand<T> {
  return {
    type,
    payload,
    nonce,
    timestamp: Date.now()
  };
}

export function createGameStateSnapshot(
  sequenceNumber: number,
  state: AuthoritativeGameState
): GameStateSnapshot {
  return {
    sequenceNumber,
    serverTimestamp: Date.now(),
    state
  };
}
