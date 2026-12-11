export interface CharacterBusinessCard { id: string; hashId: string; name: string; level: number; title: string; bio: string; }

export function serializeCharacterCard(char: any, title = '', bio = ''): CharacterBusinessCard {
  return { id: char.id, hashId: char.hashId || '', name: char.playerName || char.name || '', level: char.level || 1, title, bio };
}

export function assemblePartyApplication(card: CharacterBusinessCard, targetPosition: string) {
  return { card: { ...card }, targetPosition, appliedAt: Date.now() };
}

export function freezeCombatSnapshot(char: any) {
  return {
    stats: { ...(char.combatStats || {}) },
    equippedItems: [...(char.equippedItems || [])],
    equippedSkills: [...(char.equippedSkills || [])]
  };
}
