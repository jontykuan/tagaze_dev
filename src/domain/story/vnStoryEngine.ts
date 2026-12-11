import { QuestSuite, VNLine } from '../../data/suites/types';

export interface VNProgressState { suiteId: string; sceneId: string; lineIndex: number; isCompleted: boolean; }

export class VNStoryEngine {
  public static getCurrentLine(suite: QuestSuite, state: VNProgressState): VNLine | null {
    return suite.scenes?.find(s => s.id === state.sceneId)?.lines?.[state.lineIndex] || null;
  }

  public static stepNextLine(suite: QuestSuite, state: VNProgressState): VNProgressState {
    const scene = suite.scenes?.find(s => s.id === state.sceneId);
    const nextIdx = state.lineIndex + 1;
    return { ...state, lineIndex: nextIdx, isCompleted: !scene || nextIdx >= (scene.lines?.length || 0) };
  }

  public static jumpToScene(suite: QuestSuite, state: VNProgressState, targetSceneId: string): VNProgressState {
    return { ...state, sceneId: targetSceneId, lineIndex: 0, isCompleted: false };
  }
}
