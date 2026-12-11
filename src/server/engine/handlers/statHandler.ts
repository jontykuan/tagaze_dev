import type { ClientCommand, AuthoritativeGameState } from '../../../domain/protocol/types';
import { upgradeAttribute, calculateDerivedStats } from '../../../domain/character/character';
import type { AttributeKey } from '../../../domain/character/types';

export async function handleAllocateStat(
  command: ClientCommand<{ characterId: string; statKey: AttributeKey }>,
  state: AuthoritativeGameState
): Promise<AuthoritativeGameState> {
  const { statKey } = command.payload;
  const upgradedChar = upgradeAttribute(state.character, statKey);
  upgradedChar.combatStats = calculateDerivedStats(upgradedChar);

  return {
    ...state,
    character: upgradedChar
  };
}
