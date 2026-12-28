import { SEEDED_QUEST_ACTS } from '../../data/storyActs';

export interface QuestMajorChoice {
  actId: string;
  choice: string;
}

export interface MainQuestSummary {
  currentActId: string;
  currentActTitle: string;
  completedCount: number;
  totalActs: number;
  completedTitles: string[];
  majorChoices: QuestMajorChoice[];
}

export interface ActiveSideQuestEntry {
  questPrefix: string;
  latestActId: string;
  title: string;
}

export interface SideQuestsSummary {
  completedCount: number;
  active: ActiveSideQuestEntry[];
  completed: string[];
}

export interface QuestProgressSummary {
  mainQuest: MainQuestSummary;
  sideQuests: SideQuestsSummary;
}

export interface QuestSummaryInput {
  completedActs: readonly string[];
  currentStoryActId?: string;
  chosenChoices?: Record<string, string>;
}

const MAIN_ACT_RE = /^act_[1-5]00\d\d_/;
const SIDE_ACT_PREFIX_RE = /^(act_101\d\d)_/;
const BRANCH_SUFFIX_RE = /^([a-z]+_\d+_\d+)([ab])$/;

function isSideQuestLineCompleted(
  actsInLine: ReadonlyArray<{ id: string }>,
  completedSet: ReadonlySet<string>
): boolean {
  const lastAct = actsInLine[actsInLine.length - 1];
  if (!lastAct) return false;
  if (completedSet.has(lastAct.id)) return true;
  const branchMatch = BRANCH_SUFFIX_RE.exec(lastAct.id);
  if (!branchMatch) return false;
  const siblingId = `${branchMatch[1]}${branchMatch[2] === 'a' ? 'b' : 'a'}`;
  return completedSet.has(siblingId);
}

function buildMainQuestSummary(
  completedSet: ReadonlySet<string>,
  currentStoryActId: string | undefined,
  chosenChoices: Record<string, string> | undefined
): MainQuestSummary {
  const mainActs = SEEDED_QUEST_ACTS.filter((a) => MAIN_ACT_RE.test(a.id));
  const completedMain = mainActs.filter((a) => completedSet.has(a.id));
  const currentActId = currentStoryActId || 'act_10000_00';
  const currentActTitle = SEEDED_QUEST_ACTS.find((a) => a.id === currentActId)?.title ?? currentActId;
  const majorChoices: QuestMajorChoice[] = Object.entries(chosenChoices ?? {})
    .filter(([, choice]) => typeof choice === 'string' && choice.length > 0)
    .map(([actId, choice]) => ({ actId, choice }));

  return {
    currentActId,
    currentActTitle,
    completedCount: completedMain.length,
    totalActs: mainActs.length,
    completedTitles: completedMain.map((a) => a.title),
    majorChoices
  };
}

function buildSideQuestsSummary(completedSet: ReadonlySet<string>): SideQuestsSummary {
  const grouped = new Map<string, Array<{ id: string; title: string }>>();
  for (const act of SEEDED_QUEST_ACTS) {
    const m = SIDE_ACT_PREFIX_RE.exec(act.id);
    if (!m) continue;
    const list = grouped.get(m[1]) ?? [];
    list.push({ id: act.id, title: act.title });
    grouped.set(m[1], list);
  }

  const completed: string[] = [];
  const active: ActiveSideQuestEntry[] = [];
  for (const [questPrefix, acts] of grouped.entries()) {
    const doneInLine = acts.filter((a) => completedSet.has(a.id));
    if (doneInLine.length === 0) continue;
    if (isSideQuestLineCompleted(acts, completedSet)) {
      completed.push(questPrefix);
    } else {
      const latest = doneInLine[doneInLine.length - 1];
      active.push({ questPrefix, latestActId: latest.id, title: latest.title });
    }
  }

  return {
    completedCount: completed.length,
    active,
    completed
  };
}

export function buildQuestProgressSummary(input: QuestSummaryInput): QuestProgressSummary {
  const completedSet = new Set(input.completedActs);
  return {
    mainQuest: buildMainQuestSummary(completedSet, input.currentStoryActId, input.chosenChoices),
    sideQuests: buildSideQuestsSummary(completedSet)
  };
}
