/**
 * 轉生領域模組（純函式，零 server 依賴；依 BOARD.md 與裁定 14A）
 *
 * - 經驗值保留率：首轉 50%、每次再轉 ×0.8、下限 10%。
 * - 主支線進度與陣營選邊全重來，同一 muse_id 繼承轉生次數（rebirthCount + 1）。
 * - 二周目僅提供體驗第一章選邊另一面之劇情，不設記憶專屬分支台詞。
 */

export function computeRebirthExpRetention(previousRebirthCount: number): number {
  const count = Math.max(0, Math.floor(previousRebirthCount || 0));
  const rate = 0.5 * Math.pow(0.8, count);
  return Math.max(0.1, Number(rate.toFixed(4)));
}

export interface RebirthResult {
  newRebirthCount: number;
  retentionRate: number;
  retainedExp: number;
}

export function applyRebirthToCharacter(character: any): RebirthResult {
  const prevCount = Math.max(0, Number(character.rebirthCount ?? 0));
  const retentionRate = computeRebirthExpRetention(prevCount);
  const retainedExp = Math.floor(Math.max(0, Number(character.exp ?? 0)) * retentionRate);
  const newRebirthCount = prevCount + 1;

  character.rebirthCount = newRebirthCount;
  character.rebirthQuestUnlocked = true;
  character.exp = retainedExp;
  character.completedActs = [];
  character.currentStoryActId = 'act_10000_00';
  character.currentStoryNodeIndex = 0;
  character.stirSecretKey = false;

  const flags = ((character.flags ??= {}) as Record<string, unknown>);
  flags.chosen_choices = {};
  delete flags.stir_secret_unlocked;
  delete flags.stir_awakened_key;
  flags.rebirth_count = newRebirthCount;

  return { newRebirthCount, retentionRate, retainedExp };
}
