const MAX_SCRATCHPAD_LENGTH = 16384;

export class AgentScratchpadStore {
  private notes = new Map<string, string>();

  public readNotes(characterId: string): string {
    return this.notes.get(characterId) || '';
  }

  public writeNotes(characterId: string, content: string): void {
    if (!characterId) return;
    this.notes.set(characterId, (content || '').slice(0, MAX_SCRATCHPAD_LENGTH));
  }
}

export const globalAgentScratchpad = new AgentScratchpadStore();
