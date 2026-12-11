import type { ClientCommand, AuthoritativeGameState } from '../../../domain/protocol/types';
import { CHAPTER_1_ACTS } from '../../../domain/story/engine';

const ACT_TRANSITIONS: Record<string, { nextActId: string; rewardExp: number }> = {
  act_10000_00: { nextActId: 'act_10000_01', rewardExp: 0 },
  act_10000_01: { nextActId: 'act_10000_02', rewardExp: 30 },
  act_10000_02: { nextActId: 'act_10000_03', rewardExp: 30 },
  act_10000_03: { nextActId: 'act_10000_04', rewardExp: 40 },
  act_10000_04: { nextActId: 'act_10000_05', rewardExp: 50 },
  act_10000_05: { nextActId: 'act_10010_01', rewardExp: 160 },
  act_00: { nextActId: 'act_10000_01', rewardExp: 0 },
  act_01: { nextActId: 'act_10000_02', rewardExp: 30 },
  act_02: { nextActId: 'act_10000_03', rewardExp: 30 },
  act_03: { nextActId: 'act_10000_04', rewardExp: 40 },
  act_04: { nextActId: 'act_10000_05', rewardExp: 50 },
  act_05: { nextActId: 'act_10010_01', rewardExp: 160 },
};

export async function handleAdvanceStory(
  command: ClientCommand<{ characterId: string; actId: string; nodeIndex: number }>,
  state: AuthoritativeGameState
): Promise<AuthoritativeGameState> {
  const { actId, nodeIndex } = command.payload;
  const script = CHAPTER_1_ACTS[actId];
  if (!script) {
    throw new Error(`Act script for ${actId} not found`);
  }

  const isLastNode = nodeIndex >= script.nodes.length - 1;

  if (isLastNode) {
    const transition = ACT_TRANSITIONS[actId] || { nextActId: 'act_300', rewardExp: 50 };
    const updatedCompleted = state.story.completedActs.includes(actId)
      ? state.story.completedActs
      : [...state.story.completedActs, actId];

    const updatedChar = {
      ...state.character,
      exp: state.character.exp + transition.rewardExp
    };

    return {
      ...state,
      character: updatedChar,
      story: {
        currentActId: transition.nextActId,
        currentNodeIndex: 0,
        completedActs: updatedCompleted
      }
    };
  }

  return {
    ...state,
    story: {
      ...state.story,
      currentNodeIndex: nodeIndex + 1
    }
  };
}
