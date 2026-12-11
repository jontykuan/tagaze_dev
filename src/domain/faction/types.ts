export type FactionChoice = 'report' | 'awaken';

export type FactionIdentity = 'angaro_loyalist' | 'stir_awakened';

export interface PlayerFactionState {
  characterId: string;
  faction: FactionIdentity;
  stirToken: string | null;
  isStirForumUnlocked: boolean;
  voluntaryTagDisplay: boolean;
}

export interface AwakeningResolutionResult {
  factionState: PlayerFactionState;
  bountySilverAwarded: number;
  message: string;
}
