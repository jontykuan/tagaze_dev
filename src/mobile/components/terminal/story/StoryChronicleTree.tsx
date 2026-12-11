import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';
import { SEEDED_QUEST_LINES, MasterQuestLine, MasterQuestAct, SEEDED_QUEST_ACTS } from '../../../../server/db/gameData';
import { compileNounTemplate } from '../../../../domain/text/nounCompiler';
import { defaultNounRegistry } from '../../../../data/nounDataAggregator';

interface StoryChronicleTreeProps {
  onSelectAct?: (actId: string) => void;
  activeActId?: string;
}

export const StoryChronicleTree: React.FC<StoryChronicleTreeProps> = ({ onSelectAct }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [expandedQuestId, setExpandedQuestId] = useState<string | null>(null);

  const actsList: MasterQuestAct[] = terminalStore.questActs && terminalStore.questActs.length > 0
    ? terminalStore.questActs
    : SEEDED_QUEST_ACTS;

  const currentActId = terminalStore.currentStoryActId || 'act_10000_00';
  const completedActs = terminalStore.completedActs || [];
  const questLines: MasterQuestLine[] = SEEDED_QUEST_LINES;

  const isActFinished = (actId: string) => completedActs.includes(actId);

  return (
    <View style={styles.panelBox}>
      <TouchableOpacity
        style={styles.headerToggle}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text style={styles.sectionHeader}>=== 冒險 ===</Text>
        <Text style={styles.toggleBtnText}>{isOpen ? '[劇情回顧：收合]' : '[劇情回顧：展開]'}</Text>
      </TouchableOpacity>

      {isOpen && (
        <View style={styles.questList}>
          {questLines.map((ql) => {
            const totalStages = ql.actIds.length;
            const completedStages = ql.actIds.filter(isActFinished).length;
            const isCompleted = completedStages >= totalStages;
            const isCurrent = ql.actIds.includes(currentActId) && !isCompleted;
            const isExpanded = expandedQuestId === ql.id;

            // Only show if prologue or has started or completed or current
            const isVisible = ql.id === 'QL10000' || completedStages > 0 || isCurrent;
            if (!isVisible) return null;

            return (
              <View
                key={ql.id}
                style={[
                  styles.questCard,
                  isCurrent && styles.questCardCurrent,
                  isCompleted && styles.questCardCompleted
                ]}
              >
                <TouchableOpacity
                  style={styles.questHeaderRow}
                  onPress={() => setExpandedQuestId(isExpanded ? null : ql.id)}
                >
                  <Text style={[styles.questTitle, isCurrent && styles.questTitleCurrent]}>
                    {ql.category === 'MAIN' ? '[主線] ' : '[支線] '}
                    {compileNounTemplate(ql.title, defaultNounRegistry).text} {isCompleted ? '[全線完結]' : `[進行中 - 階段 ${completedStages + 1}/${totalStages}]`}
                  </Text>
                  <Text style={styles.expandHintText}>{isExpanded ? '[-]' : '[+]'}</Text>
                </TouchableOpacity>

                <Text style={styles.questSummary}>{compileNounTemplate(ql.summary, defaultNounRegistry).text}</Text>

                {/* 展開之已完成節點列表 (供回顧閱讀) */}
                {isExpanded && (
                  <View style={styles.subStageList}>
                    {ql.actIds.map((actId, idx) => {
                      const actDef = actsList.find(a => a.id === actId);
                      const isStageDone = isActFinished(actId);
                      const isStageCurrent = actId === currentActId;

                      if (!isStageDone && !isStageCurrent) return null;

                      return (
                        <TouchableOpacity
                          key={actId}
                          style={[
                            styles.subStageItem,
                            isStageCurrent && styles.subStageItemCurrent
                          ]}
                          disabled={!isStageDone}
                          onPress={() => {
                            if (isStageDone && onSelectAct) {
                              onSelectAct(actId);
                            }
                          }}
                        >
                          <Text style={styles.subStageText}>
                            {`第 ${idx + 1} 步：${compileNounTemplate(actDef?.title || actId, defaultNounRegistry).text}`}
                            {isStageCurrent ? ' [當前進度]' : ' [點擊回顧對話]'}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  panelBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgCard,
    padding: 10,
    marginBottom: 12,
  },
  headerToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 13,
    color: TERMINAL_COLORS.accent,
  },
  toggleBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#8b949e',
  },
  questList: {
    gap: 8,
    marginTop: 8,
  },
  questCard: {
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#0a0d12',
    padding: 8,
  },
  questCardCurrent: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.08)',
  },
  questCardCompleted: {
    borderColor: '#445544',
    opacity: 0.9,
  },
  questHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  questTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textDim,
    flex: 1,
  },
  questTitleCurrent: {
    color: TERMINAL_COLORS.accent,
  },
  expandHintText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginLeft: 6,
  },
  questSummary: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
  },
  subStageList: {
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#223322',
    gap: 4,
  },
  subStageItem: {
    paddingVertical: 4,
    paddingHorizontal: 6,
    backgroundColor: '#051008',
    borderLeftWidth: 2,
    borderLeftColor: '#336644',
  },
  subStageItemCurrent: {
    backgroundColor: '#0a2012',
    borderLeftColor: TERMINAL_COLORS.primary,
  },
  subStageText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#aaccbb',
  },
});
