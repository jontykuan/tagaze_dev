/**
 * 劇情影響感知與論壇共創徽記領域模組（純函式，零 server 依賴）
 *
 * 設計原則（BOARD.md 2026-12-28）：
 * 1. 只根據角色「已完成章節」與「已記錄選項」生成 storyImpact，絕不劇透任何未解鎖章節或真相。
 * 2. 論壇獎勵僅限聲望與純展示徽記，嚴禁提供任何戰力／屬性加成。
 */

import { SEEDED_QUEST_ACTS } from '../../data/storyActs';
import { getUnlockedStoryDiscussionPostIds } from '../../data/forumSeedPosts';

export const SYSTEM_DISCUSSION_REPLY_REP_REWARD = 5;
export const MIN_DISCUSSION_REPLY_LENGTH = 8;

export interface ForumBadgeDefinition {
  id: string;
  name: string;
  description: string;
  requiredUniqueSystemReplies: number;
}

export interface ForumBadgeSummary {
  id: string;
  name: string;
  description: string;
}

export const FORUM_BADGE_DEFINITIONS: readonly ForumBadgeDefinition[] = [
  {
    id: 'chronicler_initiate',
    name: '初試推演者',
    description: '於系統劇情討論帖完成 1 篇有效後續推演回帖（純展示徽記，無戰力加成）。',
    requiredUniqueSystemReplies: 1
  },
  {
    id: 'story_theorist',
    name: '伏筆推演師',
    description: '累計於 2 篇不同系統劇情討論帖完成有效回帖（純展示徽記，無戰力加成）。',
    requiredUniqueSystemReplies: 2
  },
  {
    id: 'lore_coauthor',
    name: '安迦羅共創史官',
    description: '累計於 4 篇不同系統劇情討論帖完成有效回帖（純展示徽記，無戰力加成）。',
    requiredUniqueSystemReplies: 4
  }
];

export interface RecordedStoryChoice {
  actId: string;
  actTitle: string;
  choice: string;
}

export interface OpenStoryThread {
  id: string;
  title: string;
  summary: string;
  discussionPostId?: string;
}

export interface StoryImpactForumContribution {
  repliedSystemPostIds: string[];
  unlockedDiscussionPostIds: string[];
  unrepliedDiscussionPostIds: string[];
  badges: ForumBadgeSummary[];
}

export interface StoryImpactSummary {
  notice: string;
  factionStance: 'stir' | 'kingdom' | 'undecided';
  recordedChoices: RecordedStoryChoice[];
  openThreads: OpenStoryThread[];
  completedSideQuestsCount: number;
  completedCommissionsCount: number;
  forumContribution: StoryImpactForumContribution;
}

export interface StoryImpactInput {
  completedActs: readonly string[];
  chosenChoices?: Record<string, string>;
  completedMissionIds?: readonly string[];
  repliedSystemPostIds?: readonly string[];
}

interface OpenThreadRule {
  id: string;
  title: string;
  summary: string;
  requiredAnyCompletedActIds: readonly string[];
  discussionPostId?: string;
}

const OPEN_THREAD_RULES: readonly OpenThreadRule[] = [
  {
    id: 'thread_amnesia_origin',
    title: '失憶甦醒與聖都暗流',
    summary: '你在聖都微光中失憶甦醒，尚未知曉過去身世與災變前後的完整真相。',
    requiredAnyCompletedActIds: ['act_10000_00'],
    discussionPostId: 'post_story_discuss_prologue'
  },
  {
    id: 'thread_oasis_shift',
    title: '希歐司綠洲偏移之謎',
    summary: '商路雖已重開，但綠洲為何異常偏移、上城宅邸為何冷眼旁觀仍有待追查。',
    requiredAnyCompletedActIds: ['act_10010_06'],
    discussionPostId: 'post_story_discuss_oasis'
  },
  {
    id: 'thread_forest_murmurs',
    title: '迷霧森林與祈魯雅舊事',
    summary: '森林線調查暫告一段落，但林間深處與城寨過往的暗流尚未塵埃落定。',
    requiredAnyCompletedActIds: ['act_10020_07'],
    discussionPostId: 'post_story_discuss_forest'
  },
  {
    id: 'thread_faction_aftermath',
    title: '選邊之後的暗流與情報拼圖',
    summary: '你已做出第一章陣營抉擇，兩路冒險者各自握有不同線索，後續走向仍待於論壇交會推演。',
    requiredAnyCompletedActIds: ['act_10030_03a', 'act_10030_03b'],
    discussionPostId: 'post_story_discuss_ch1_branch'
  },
  {
    id: 'thread_ch2_potion_truth',
    title: '第二章拼圖收束：藥水、暗示與二王子疑雲',
    summary: '已確認支援藥水出自王國自身且二王子高度可疑，但最初動機與聖都之外的局勢仍待深入追查。',
    requiredAnyCompletedActIds: ['act_20000_05'],
    discussionPostId: 'post_story_discuss_ch2_end'
  },
  {
    id: 'thread_ch3_regional_currents',
    title: '區域三大異象：改道水源、祭壇汙染與降靈術',
    summary: '綠洲人為改道、祈魯雅古祭壇汙染外溢與獸化人降靈術線索並立，上游改道真正目的仍有待揭開。',
    requiredAnyCompletedActIds: ['act_30000_04'],
    discussionPostId: 'post_story_discuss_ch3_p1'
  },
  {
    id: 'thread_ch3_palace_and_river',
    title: '至高爐毀損、女巫遺骸與假血脈懸案',
    summary: '假斯提爾公開勢力已瓦解，但遁入地下的商人金主、女巫一族去向與身分懸置的假血脈仍牽動北境風雲。',
    requiredAnyCompletedActIds: ['act_30000_08'],
    discussionPostId: 'post_story_discuss_ch3_p2'
  },
  {
    id: 'thread_north_third_party',
    title: '北境匿名委託人與商道第三方操弄',
    summary: '兩路證據互斥證實有第三方假冒雙方發動襲擊，且有一股匿名勢力持續處理裂縫汙染，幕後全貌尚待第三章揭曉。',
    requiredAnyCompletedActIds: ['act_40000_03'],
    discussionPostId: 'post_story_discuss_north'
  },
  {
    id: 'thread_finale_rebirth',
    title: '次元裂縫彼端的魔神與女神轉生',
    summary: '新契約秩序已立，裂縫與魔神真相已明；對抗魔神的最終封印方法仍待累積更強力量或於下一周目探索。',
    requiredAnyCompletedActIds: ['act_70000_03'],
    discussionPostId: 'post_story_discuss_finale'
  }
];

const SIDE_ACT_PREFIX_RE = /^(act_101\d\d)_/;

/**
 * 依角色累計回覆過的不重複系統討論帖清單計算已解鎖之論壇徽記（純展示）
 */
export function evaluateForumBadges(repliedSystemPostIds: readonly string[]): ForumBadgeSummary[] {
  const uniqueCount = new Set(repliedSystemPostIds.filter((id) => typeof id === 'string' && id.length > 0)).size;
  return FORUM_BADGE_DEFINITIONS
    .filter((def) => uniqueCount >= def.requiredUniqueSystemReplies)
    .map(({ id, name, description }) => ({ id, name, description }));
}

/**
 * 驗證討論回帖是否達最低有效字數（去除空白後至少 MIN_DISCUSSION_REPLY_LENGTH 字）
 */
export function isValidDiscussionReplyContent(content: string): boolean {
  const compact = content.replace(/\s+/g, '');
  return compact.length >= MIN_DISCUSSION_REPLY_LENGTH;
}

/**
 * 計算角色的劇情影響感知摘要（嚴格不劇透未解鎖章節）
 */
export function buildStoryImpactSummary(input: StoryImpactInput): StoryImpactSummary {
  const completedSet = new Set(input.completedActs);
  const chosenChoices = input.chosenChoices ?? {};
  const actTitleMap = new Map(SEEDED_QUEST_ACTS.map((a) => [a.id, a.title]));

  const recordedChoices: RecordedStoryChoice[] = Object.entries(chosenChoices)
    .filter(([, choice]) => typeof choice === 'string' && choice.length > 0)
    .map(([actId, choice]) => ({
      actId,
      actTitle: actTitleMap.get(actId) ?? actId,
      choice
    }));

  let factionStance: 'stir' | 'kingdom' | 'undecided' = 'undecided';
  if (completedSet.has('act_10030_03a') || chosenChoices['act_10030_02'] === 'stir_answer_call') {
    factionStance = 'stir';
  } else if (completedSet.has('act_10030_03b') || chosenChoices['act_10030_02'] === 'stir_report_totoro') {
    factionStance = 'kingdom';
  }

  const unlockedDiscussionPostIds = getUnlockedStoryDiscussionPostIds(input.completedActs);
  const unlockedDiscussionSet = new Set(unlockedDiscussionPostIds);
  const repliedSystemPostIds = Array.from(
    new Set((input.repliedSystemPostIds ?? []).filter((id) => typeof id === 'string' && id.length > 0))
  );
  const repliedSet = new Set(repliedSystemPostIds);
  const unrepliedDiscussionPostIds = unlockedDiscussionPostIds.filter((id) => !repliedSet.has(id));

  const openThreads: OpenStoryThread[] = OPEN_THREAD_RULES
    .filter((rule) => rule.requiredAnyCompletedActIds.some((actId) => completedSet.has(actId)))
    .map((rule) => ({
      id: rule.id,
      title: rule.title,
      summary: rule.summary,
      ...(rule.discussionPostId && unlockedDiscussionSet.has(rule.discussionPostId)
        ? { discussionPostId: rule.discussionPostId }
        : {})
    }));

  const sideTerminalActsByPrefix = new Map<string, { maxStage: number; actIds: string[] }>();
  for (const act of SEEDED_QUEST_ACTS) {
    const m = SIDE_ACT_PREFIX_RE.exec(act.id);
    if (!m) continue;
    const prefix = m[1];
    const stageMatch = /^act_101\d\d_(\d+)/.exec(act.id);
    const stageNum = stageMatch ? Number(stageMatch[1]) : 0;
    const cur = sideTerminalActsByPrefix.get(prefix);
    if (!cur || stageNum > cur.maxStage) {
      sideTerminalActsByPrefix.set(prefix, { maxStage: stageNum, actIds: [act.id] });
    } else if (stageNum === cur.maxStage) {
      cur.actIds.push(act.id);
    }
  }

  let completedSideQuestsCount = 0;
  for (const { actIds } of sideTerminalActsByPrefix.values()) {
    if (actIds.some((id) => completedSet.has(id))) {
      completedSideQuestsCount += 1;
    }
  }

  const badges = evaluateForumBadges(repliedSystemPostIds);

  return {
    notice:
      '你的選邊、支線抉擇、委託取捨與論壇劇情討論皆會被記錄並影響後續劇情推演；歡迎於 main_story 看板回覆已解鎖的系統討論帖提案後續走向。',
    factionStance,
    recordedChoices,
    openThreads,
    completedSideQuestsCount,
    completedCommissionsCount: Array.isArray(input.completedMissionIds) ? input.completedMissionIds.length : 0,
    forumContribution: {
      repliedSystemPostIds,
      unlockedDiscussionPostIds,
      unrepliedDiscussionPostIds,
      badges
    }
  };
}
