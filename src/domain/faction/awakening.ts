import type {
  FactionChoice,
  PlayerFactionState,
  AwakeningResolutionResult
} from './types';

export function initPlayerFactionState(characterId: string): PlayerFactionState {
  return {
    characterId,
    faction: 'angaro_loyalist',
    stirToken: null,
    isStirForumUnlocked: false,
    voluntaryTagDisplay: true
  };
}

export function resolveAwakeningChoice(
  state: PlayerFactionState,
  choice: FactionChoice
): AwakeningResolutionResult {
  if (choice === 'report') {
    return {
      factionState: {
        ...state,
        faction: 'angaro_loyalist',
        stirToken: null,
        isStirForumUnlocked: false
      },
      bountySilverAwarded: 2000,
      message: '你選擇向安迦羅執政官舉報異動訊息，獲得安迦羅官方 2,000 銀幣懸賞。'
    };
  }

  const token = `STIR_TOKEN_${Date.now()}_${state.characterId}`;

  return {
    factionState: {
      ...state,
      faction: 'stir_awakened',
      stirToken: token,
      isStirForumUnlocked: true
    },
    bountySilverAwarded: 0,
    message: '你選擇響應斯提爾古王室的召喚，《甦醒吧》。權牌已發放至帳號，解鎖論壇【復國版】地下分區。'
  };
}

export function toggleVoluntaryFactionTag(state: PlayerFactionState): PlayerFactionState {
  return {
    ...state,
    voluntaryTagDisplay: !state.voluntaryTagDisplay
  };
}
