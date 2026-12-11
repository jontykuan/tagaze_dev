import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';
import { SEEDED_QUEST_LINES, MasterQuestLine, MasterQuestAct } from '../../../../server/db/gameData';
import { compileNounTemplate } from '../../../../domain/text/nounCompiler';
import { defaultNounRegistry } from '../../../../data/nounDataAggregator';

export const QuestSubTab: React.FC = () => {
  const currentActId = terminalStore.currentStoryActId || 'act_10000_00';
  const completedActs = terminalStore.completedActs || [];
  const allActs: MasterQuestAct[] = terminalStore.dbActs || [];
  const questLines: MasterQuestLine[] = SEEDED_QUEST_LINES;

  const [activeFilter, setActiveFilter] = useState<'all' | 'main' | 'side'>('all');

  // Helper to check whether an act is completed
  const isActFinished = (actId: string) => completedActs.includes(actId);

  // Calculate Quest Line States
  const enrichedQuests = questLines.map(ql => {
    const isExclusiveBranch = ql.id === 'QL10030';
    const totalStages = isExclusiveBranch ? ql.actIds.length - 1 : ql.actIds.length;
    const completedStages = isExclusiveBranch
      ? (isActFinished('act_10030_03a') || isActFinished('act_10030_03b') ? totalStages : ql.actIds.filter(isActFinished).length)
      : ql.actIds.filter(isActFinished).length;
    const isCompleted = isExclusiveBranch
      ? (isActFinished('act_10030_03a') || isActFinished('act_10030_03b'))
      : completedStages >= totalStages;

    // The active stage is the first non-completed act
    const activeActId = ql.actIds.find(id => !isActFinished(id)) || ql.actIds[ql.actIds.length - 1];
    const activeActDef = allActs.find(a => a.id === activeActId) || null;
    const currentStageIndex = ql.actIds.indexOf(activeActId) + 1;

    // Check tracking status
    const isCurrentlyTracked = ql.actIds.includes(currentActId) && !isCompleted;

    // Check unlocked status
    let isUnlocked = false;
    const prologueQuest = questLines.find(q => q.id === 'QL10000');
    const prologueDone = prologueQuest ? prologueQuest.actIds.every(isActFinished) : false;

    if (ql.id === 'QL10000') {
      isUnlocked = true;
    } else if (ql.category === 'MAIN') {
      // Chapter 1 unlocks after prologue completion
      if (ql.id === 'QL10030') {
        const oasisDone = questLines.find(q => q.id === 'QL10010')?.actIds.every(isActFinished);
        const forestDone = questLines.find(q => q.id === 'QL10020')?.actIds.every(isActFinished);
        isUnlocked = !!(oasisDone || forestDone);
      } else {
        isUnlocked = prologueDone;
      }
    } else {
      // Side quest unlocking rules - All sidequests strictly require completing the prologue first
      const hasActivePrefix = (terminalStore.activeSidequestActIds || []).some(id => ql.actIds.includes(id));
      const hasStarted = completedStages > 0;
      const isMumuEligible = ql.id === 'QL20102' && (terminalStore.character?.reputation || 0) >= 5;
      isUnlocked = prologueDone && (
        hasActivePrefix ||
        hasStarted ||
        isMumuEligible ||
        ql.id === 'QL20101' ||
        ql.id === 'QL20103' ||
        ql.id === 'QL20104' ||
        ql.id === 'QL20105' ||
        ql.id === 'QL20106' ||
        ql.id === 'QL20107'
      );
    }

    return {
      ...ql,
      totalStages,
      completedStages,
      isCompleted,
      isUnlocked,
      isCurrentlyTracked,
      activeActId,
      activeActDef,
      currentStageIndex
    };
  });

  // Filtered Quest List
  const displayedQuests = enrichedQuests.filter(q => {
    if (activeFilter === 'main') return q.category === 'MAIN';
    if (activeFilter === 'side') return q.category === 'SIDE';
    return true;
  });

  // Find the currently tracked active quest line
  const activeTrackingQuest = enrichedQuests.find(q => q.isCurrentlyTracked) || enrichedQuests.find(q => !q.isCompleted && q.isUnlocked) || enrichedQuests[0];

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>=== 任務 ===</Text>
      <Text style={styles.subTitle}>以連續篇章綜覽冒險目標，任務卡即時更新替換當前階段。</Text>

      {/* 當前進行中任務卡 (Consolidated Active Quest Card) */}
      {activeTrackingQuest && (
        <View style={styles.activeQuestCard}>
          <View style={styles.activeHeader}>
            <Text style={styles.activeBadge}>[當前追蹤任務]</Text>
            <Text style={styles.activeActTitle}>
              {activeTrackingQuest.category === 'MAIN' ? '[主線] ' : '[支線] '}
              {compileNounTemplate(activeTrackingQuest.title, defaultNounRegistry).text}
            </Text>
          </View>

          {/* 階段指示器 (替換更新，不向下新增) */}
          <View style={styles.stageIndicatorRow}>
            <Text style={styles.stageIndicatorText}>
              {activeTrackingQuest.isCompleted
                ? `[已全線完結] (進度：${activeTrackingQuest.totalStages}/${activeTrackingQuest.totalStages})`
                : `[階段 ${activeTrackingQuest.currentStageIndex}/${activeTrackingQuest.totalStages}] ${compileNounTemplate(activeTrackingQuest.activeActDef?.title || '進行中', defaultNounRegistry).text}`}
            </Text>
          </View>

          {/* 目標摘要：隨階段更新替換 */}
          <Text style={styles.activeSummary}>
            {compileNounTemplate(
              activeTrackingQuest.isCompleted
                ? activeTrackingQuest.summary
                : (activeTrackingQuest.activeActDef?.summary || activeTrackingQuest.summary),
              defaultNounRegistry
            ).text}
          </Text>

          {/* 事件鎖或行動指引提示 */}
          {activeTrackingQuest.activeActDef?.nodes?.some(n => n.eventLock) && (
            <View style={styles.lockBox}>
              <Text style={styles.lockLabel}>
                {compileNounTemplate(
                  activeTrackingQuest.activeActDef.nodes.find(n => n.eventLock)?.eventLock?.promptText ||
                  '[行動指引] 請前往指定地點完成對應行動。',
                  defaultNounRegistry
                ).text}
              </Text>
            </View>
          )}

          {/* 快捷按鈕 */}
          <View style={styles.activeBtnRow}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => {
                terminalStore.switchStoryAct(activeTrackingQuest.activeActId);
                terminalStore.setActiveTopTab('story');
              }}
            >
              <Text style={styles.actionBtnText}>[前往劇情 (Story)]</Text>
            </TouchableOpacity>

            {activeTrackingQuest.category === 'SIDE' && (
              <TouchableOpacity
                style={styles.resumeMainlineBtn}
                onPress={() => {
                  terminalStore.resumeMainlineStory();
                  terminalStore.setActiveTopTab('story');
                }}
              >
                <Text style={styles.resumeMainlineBtnText}>[返回主線]</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}

      {/* 篩選標籤 */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          style={[styles.filterBtn, activeFilter === 'all' && styles.filterBtnActive]}
          onPress={() => setActiveFilter('all')}
        >
          <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>
            [全部 ({enrichedQuests.length})]
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, activeFilter === 'main' && styles.filterBtnActive]}
          onPress={() => setActiveFilter('main')}
        >
          <Text style={[styles.filterText, activeFilter === 'main' && styles.filterTextActive]}>
            [主線篇章 ({enrichedQuests.filter(q => q.category === 'MAIN').length})]
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterBtn, activeFilter === 'side' && styles.filterBtnActive]}
          onPress={() => setActiveFilter('side')}
        >
          <Text style={[styles.filterText, activeFilter === 'side' && styles.filterTextActive]}>
            [常設支線 ({enrichedQuests.filter(q => q.category === 'SIDE').length})]
          </Text>
        </TouchableOpacity>
      </View>

      {/* 篇章任務卡列表 (每個故事線僅有一張卡，內容原地更新) */}
      <ScrollView style={styles.actsList}>
        {displayedQuests.map(quest => {
          const isDone = quest.isCompleted;
          const isCurrent = quest.isCurrentlyTracked;
          const isLocked = !quest.isUnlocked && !isDone;

          return (
            <View
              key={quest.id}
              style={[
                styles.questCard,
                isCurrent && styles.questCardCurrent,
                isDone && styles.questCardDone,
                isLocked && styles.questCardLocked
              ]}
            >
              {/* 卡片標題列 */}
              <View style={styles.cardHeader}>
                <Text style={quest.category === 'MAIN' ? styles.tagMain : styles.tagSide}>
                  {quest.category === 'MAIN' ? '[主線]' : '[支線]'}
                </Text>
                <Text style={[styles.cardTitle, isCurrent && styles.cardTitleCurrent]}>
                  {compileNounTemplate(quest.title, defaultNounRegistry).text}
                </Text>
                <Text style={isDone ? styles.statusDone : isCurrent ? styles.statusActive : isLocked ? styles.statusLocked : styles.statusAvailable}>
                  {isDone ? '[已完成]' : isCurrent ? '[進行中]' : isLocked ? '[未解鎖]' : '[可接洽]'}
                </Text>
              </View>

              {/* 當前階段進度標記 */}
              <View style={styles.cardStageRow}>
                <Text style={styles.cardStageText}>
                  {isDone
                    ? `進度：已全線完結 (${quest.totalStages}/${quest.totalStages})`
                    : isLocked
                    ? `[解鎖條件：${quest.unlockConditionText || '推進冒險歷程'}]`
                    : `進度：階段 ${quest.currentStageIndex}/${quest.totalStages} - ${compileNounTemplate(quest.activeActDef?.title || '進行中', defaultNounRegistry).text}`}
                </Text>
              </View>

              {/* 任務摘要：當前階段內容 (替換式更新) */}
              <Text style={styles.cardSummary}>
                {compileNounTemplate(
                  isDone
                    ? quest.summary
                    : isLocked
                    ? quest.summary
                    : (quest.activeActDef?.summary || quest.summary),
                  defaultNounRegistry
                ).text}
              </Text>

              {/* 結案獎勵說明 */}
              {quest.completionRewardText && (
                <Text style={styles.rewardText}>
                  [篇章獎勵] {quest.completionRewardText}
                </Text>
              )}

              {/* 追蹤交互按鈕 */}
              {!isDone && quest.isUnlocked && (
                <TouchableOpacity
                  style={[styles.trackBtn, isCurrent && styles.trackBtnActive]}
                  onPress={() => {
                    terminalStore.switchStoryAct(quest.activeActId);
                    terminalStore.setActiveTopTab('story');
                  }}
                >
                  <Text style={[styles.trackBtnText, isCurrent && styles.trackBtnTextActive]}>
                    {isCurrent ? '[正在追蹤此篇章 (前往劇情)]' : '[切換追蹤此任務]'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 24,
  },
  headerTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 14,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textSecondary,
    marginBottom: 12,
  },
  activeQuestCard: {
    backgroundColor: '#0a1a12',
    borderColor: TERMINAL_COLORS.primary,
    borderWidth: 1,
    padding: 10,
    marginBottom: 12,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  activeBadge: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#33ff88',
    fontWeight: 'bold',
    marginRight: 6,
  },
  activeActTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 13,
    color: TERMINAL_COLORS.textPrimary,
    fontWeight: 'bold',
    flex: 1,
  },
  stageIndicatorRow: {
    marginBottom: 4,
  },
  stageIndicatorText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#55cc88',
    fontWeight: 'bold',
  },
  activeSummary: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#88bb99',
    marginBottom: 6,
  },
  lockBox: {
    backgroundColor: '#002615',
    padding: 6,
    borderLeftColor: TERMINAL_COLORS.primary,
    borderLeftWidth: 2,
    marginBottom: 8,
  },
  lockLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.primary,
  },
  activeBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: '#003820',
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.primary,
    alignSelf: 'flex-start',
  },
  actionBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  resumeMainlineBtn: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    alignSelf: 'flex-start',
  },
  resumeMainlineBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 10,
  },
  filterBtn: {
    borderColor: '#225533',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  filterBtnActive: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#003820',
  },
  filterText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
  },
  filterTextActive: {
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  actsList: {
    flex: 1,
  },
  questCard: {
    backgroundColor: '#080d0a',
    borderColor: '#15241b',
    borderWidth: 1,
    padding: 10,
    marginBottom: 8,
  },
  questCardCurrent: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#0c1c14',
  },
  questCardDone: {
    borderColor: '#224430',
    opacity: 0.75,
  },
  questCardLocked: {
    borderColor: '#1a1f1a',
    opacity: 0.45,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  tagMain: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#33ff88',
    marginRight: 6,
    fontWeight: 'bold',
  },
  tagSide: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#55ccaa',
    marginRight: 6,
  },
  cardTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 13,
    color: TERMINAL_COLORS.textPrimary,
    flex: 1,
    fontWeight: 'bold',
  },
  cardTitleCurrent: {
    color: TERMINAL_COLORS.primary,
  },
  cardStageRow: {
    marginBottom: 4,
  },
  cardStageText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#66bb88',
  },
  cardSummary: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
    marginBottom: 4,
  },
  rewardText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#44aa77',
    marginBottom: 6,
  },
  statusDone: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#44aa66',
  },
  statusActive: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  statusAvailable: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#88cc88',
  },
  statusLocked: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#666666',
  },
  trackBtn: {
    marginTop: 4,
    paddingVertical: 5,
    paddingHorizontal: 8,
    backgroundColor: '#161b22',
    borderWidth: 1,
    borderColor: '#30363d',
    alignSelf: 'flex-start',
  },
  trackBtnActive: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#0a1a12',
  },
  trackBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
  },
  trackBtnTextActive: {
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
});
