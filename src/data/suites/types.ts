export interface VNChoice { label: string; jumpToScene?: string; actionValue?: string; }
export interface VNLine { speaker: string; text: string; narrative?: string; choices?: VNChoice[]; eventLock?: any; grantItems?: string[]; }
export interface VNScene { id: string; title?: string; lines: VNLine[]; }
export interface CompanionAvatar { id: string; baseNpcId: string; name: string; skillset: string[]; }
export interface QuestSuite { id: string; title: string; category: 'MAIN' | 'SIDE'; summary: string; scenes: VNScene[]; commissions?: string[]; companionAvatars?: CompanionAvatar[]; }

export function validateQuestSuiteSchema(suite: QuestSuite): boolean {
  if (!suite?.id?.startsWith('Q') || !Array.isArray(suite.scenes)) return false;
  const ids = new Set<string>();
  for (const s of suite.scenes) {
    if (!s?.id || ids.has(s.id)) return false;
    ids.add(s.id);
  }
  for (const s of suite.scenes) {
    for (const l of s.lines || []) {
      for (const c of l.choices || []) {
        if (c.jumpToScene && !ids.has(c.jumpToScene)) return false;
      }
    }
  }
  return true;
}
