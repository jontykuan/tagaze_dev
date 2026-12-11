import type { ClientCommand, GameStateSnapshot, AuthoritativeGameState } from '../../domain/protocol/types';
import { createGameStateSnapshot } from '../../domain/protocol/types';
import { db } from '../db/inMemoryDb';
import { handleEquipItem, handleUnequipItem } from './handlers/equipHandler';
import { handleAdvanceStory } from './handlers/storyHandler';
import { handleAllocateStat } from './handlers/statHandler';
import { agentPermissionGate } from './security/agentPermissionGate';
import type { AgentCaller } from './security/agentPermissionGate';

export type CommandHandler = (
  command: ClientCommand,
  currentState: AuthoritativeGameState
) => Promise<AuthoritativeGameState>;

export class CommandGateway {
  private handlers: Map<string, CommandHandler> = new Map();
  private sequenceMap: Map<string, number> = new Map();

  constructor() {
    this.registerHandler('EQUIP_ITEM', handleEquipItem as any);
    this.registerHandler('UNEQUIP_ITEM', handleUnequipItem as any);
    this.registerHandler('ADVANCE_STORY', handleAdvanceStory as any);
    this.registerHandler('ALLOCATE_STAT', handleAllocateStat as any);
  }

  public registerHandler(type: string, handler: CommandHandler): void {
    this.handlers.set(type, handler);
  }

  public async handleCommand(
    characterId: string,
    command: ClientCommand,
    caller?: AgentCaller
  ): Promise<{ success: boolean; snapshot?: GameStateSnapshot; error?: string }> {
    if (caller && caller.isAgent) {
      const perm = agentPermissionGate.checkPermission(caller, command.type);
      if (!perm.allowed) {
        return { success: false, error: perm.error };
      }
    }

    const handler = this.handlers.get(command.type);
    if (!handler) {
      return { success: false, error: `Unsupported command type: ${command.type}` };
    }

    const char = db.characters.get(characterId);
    const inventory = db.inventory.get(characterId) || [];
    const mails = db.mails.get(characterId) || [];

    const currentState: AuthoritativeGameState = {
      character: char as any,
      inventory,
      story: {
        currentActId: 'act_00',
        currentNodeIndex: 0,
        completedActs: []
      },
      activeCommission: null,
      unreadMailCount: mails.length
    };

    try {
      const nextState = await handler(command, currentState);
      const seq = (this.sequenceMap.get(characterId) || 0) + 1;
      this.sequenceMap.set(characterId, seq);

      return {
        success: true,
        snapshot: createGameStateSnapshot(seq, nextState)
      };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Command execution failed' };
    }
  }
}
