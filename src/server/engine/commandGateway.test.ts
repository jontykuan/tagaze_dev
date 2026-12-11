import { describe, it, expect, beforeEach } from 'vitest';
import { CommandGateway } from './commandGateway';
import { createClientCommand } from '../../domain/protocol/types';
import { db, resetDatabase } from '../db/inMemoryDb';
import { createCharacter } from '../../domain/character/character';

describe('Slice 02: Server Command Gateway Router Specification', () => {
  let gateway: CommandGateway;

  beforeEach(() => {
    resetDatabase();
    gateway = new CommandGateway();
    const char = createCharacter('艾爾文', 'human', 'commoner');
    db.characters.set(char.id, char as any);
  });

  it('should dispatch valid registered command and return authoritative snapshot', async () => {
    gateway.registerHandler('TEST_ECHO', async (cmd, state) => {
      return {
        ...state,
        unreadMailCount: 99
      };
    });

    const command = createClientCommand('TEST_ECHO', { characterId: 'char_test' });
    const result = await gateway.handleCommand('char_test', command);

    expect(result.success).toBe(true);
    expect(result.snapshot?.state.unreadMailCount).toBe(99);
    expect(result.snapshot?.sequenceNumber).toBe(1);
  });

  it('should reject unknown command types with error message', async () => {
    const command = createClientCommand('UNKNOWN_ACTION', {});
    const result = await gateway.handleCommand('char_test', command);

    expect(result.success).toBe(false);
    expect(result.error).toContain('Unsupported command type');
    expect(result.snapshot).toBeUndefined();
  });
});
