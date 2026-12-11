import { describe, it, expect } from 'vitest';
import {
  createClientCommand,
  createGameStateSnapshot,
  ClientCommandType,
  type ClientCommand,
  type GameStateSnapshot
} from './types';

describe('Slice 01: Command Envelope & GameStateSnapshot Protocol Specification', () => {
  it('should create a valid ClientCommand envelope with required fields', () => {
    const payload = { characterId: 'char_001', itemId: 'WP02101', targetSlot: 'right_hand' };
    const command = createClientCommand('EQUIP_ITEM', payload, 'nonce_123');

    expect(command.type).toBe('EQUIP_ITEM');
    expect(command.payload).toEqual(payload);
    expect(command.nonce).toBe('nonce_123');
    expect(typeof command.timestamp).toBe('number');
  });

  it('should create an authoritative GameStateSnapshot envelope with sequence number', () => {
    const mockCharacter = { id: 'char_001', name: '艾爾文', level: 1 } as any;
    const mockInventory = [{ id: 'inv_1', itemId: 'WP02101' }] as any;
    const mockStory = { currentActId: 'act_00', currentNodeIndex: 0, completedActs: [] };

    const snapshot = createGameStateSnapshot(1, {
      character: mockCharacter,
      inventory: mockInventory,
      story: mockStory,
      activeCommission: null,
      unreadMailCount: 0
    });

    expect(snapshot.sequenceNumber).toBe(1);
    expect(snapshot.state.character.name).toBe('艾爾文');
    expect(snapshot.state.inventory.length).toBe(1);
    expect(snapshot.state.story.currentActId).toBe('act_00');
    expect(typeof snapshot.serverTimestamp).toBe('number');
  });
});
