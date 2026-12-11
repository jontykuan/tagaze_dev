export interface CompanionPartySlot {
  characterId: string;
  name: string;
  position: string;
  status: string;
  isCompanion: boolean;
  stats: Record<string, any>;
  equippedSkills: string[];
  [key: string]: any;
}

export function reassignCompanionPosition<T extends CompanionPartySlot>(
  slot: T,
  newPosition: 'vanguard' | 'guerrilla' | 'aider' | 'rearguard' | string
): T {
  return {
    ...slot,
    position: newPosition
  };
}
