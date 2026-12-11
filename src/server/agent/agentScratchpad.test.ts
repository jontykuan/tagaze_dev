import { describe, it, expect, beforeEach } from 'vitest';
import { AgentScratchpadStore } from './agentScratchpad';

describe('Slice 18: Agent Scratchpad Memory Store', () => {
  let store: AgentScratchpadStore;

  beforeEach(() => {
    store = new AgentScratchpadStore();
  });

  it('reads and writes isolated agent notes per character', () => {
    store.writeNotes('hero_1', 'Target: Find Foca at forge.');
    expect(store.readNotes('hero_1')).toBe('Target: Find Foca at forge.');
    expect(store.readNotes('hero_2')).toBe('');
  });

  it('clamps excess note length to exactly 16,384 characters', () => {
    const longNote = 'A'.repeat(20000);
    store.writeNotes('hero_1', longNote);
    const read = store.readNotes('hero_1');
    expect(read.length).toBe(16384);
  });

  it('handles empty or undefined inputs safely', () => {
    store.writeNotes('hero_1', '');
    expect(store.readNotes('hero_1')).toBe('');
    expect(store.readNotes('')).toBe('');
  });
});
