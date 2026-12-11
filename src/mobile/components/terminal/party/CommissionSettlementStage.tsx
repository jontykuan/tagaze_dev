import { compileNounTemplate } from '../../../../domain/text/nounCompiler';
import { defaultNounRegistry } from '../../../../data/nounDataAggregator';
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { UnifiedCommissionResult } from '../../../../domain/mission/unifiedMissionEngine';

interface CommissionSettlementStageProps {
  settlement: UnifiedCommissionResult;
  onConfirm: () => void;
}

export const CommissionSettlementStage: React.FC<CommissionSettlementStageProps> = ({
  settlement,
  onConfirm
}) => {
  return (
    <View style={styles.panelBox}>
      <Text style={styles.sectionHeader}>=== 隊伍 ===</Text>

      {/* Result Status & Rewards */}
      <View style={styles.summaryBox}>
        <Text style={settlement.success ? styles.statusSuccess : styles.statusFailure}>
          [任務狀態：{settlement.success ? '成功達成 (COMPLETED)' : '任務中止 (隊伍全滅/失敗)'}]
        </Text>
        {settlement.restUntil && (
          <Text style={styles.restNoticeText}>
            [休養狀態：全員進入 2 小時休養期，預計至 {new Date(settlement.restUntil).toLocaleTimeString()} 恢復]
          </Text>
        )}
        <Text style={styles.rewardLine}>
          獲得獎勵：銀幣 +{settlement.rewardSilver} 枚 | 經驗值 +{settlement.rewardExp} EXP | 聲望 +{settlement.rewardReputation} 點
        </Text>
        <Text style={styles.lootLine}>
          採集戰利品：
          {settlement.gatheredItems.map(item => `[${item.name}] x${item.quantity}`).join('  ')}
        </Text>
      </View>

      {/* Contribution Ranking */}
      <View style={styles.rankingBox}>
        <Text style={styles.rankingHeader}>-- 全隊貢獻度結算排行 (契約：貢獻排序) --</Text>
        {settlement.contributionRanking.map((rank, idx) => (
          <Text key={idx} style={styles.rankingItem}>
            #{idx + 1} [{rank.name}] - 貢獻標記: {rank.totalMarks} 枚 ({rank.role})
          </Text>
        ))}
      </View>

      {/* Settlement NPC Dialogue */}
      {settlement.settlementDialogue && (
        <View style={styles.dialogueBox}>
          <Text style={styles.rankingHeader}>-- 【{settlement.settlementDialogue.speaker}】的評價 --</Text>
          <Text style={styles.dialogueText}>「{compileNounTemplate(settlement.settlementDialogue.text, defaultNounRegistry).text}」</Text>
        </View>
      )}

      {/* Complete Action Logs */}
      <View style={styles.logBox}>
        <Text style={styles.logHeader}>-- 完整任務行動日誌 --</Text>
        <ScrollView style={styles.logScrollView} nestedScrollEnabled>
          {settlement.finalLogs.map((log, idx) => (
            <Text key={idx} style={styles.logItem}>{log}</Text>
          ))}
        </ScrollView>
      </View>

      {/* Confirm Button */}
      <TouchableOpacity style={styles.confirmBtn} onPress={onConfirm}>
        <Text style={styles.confirmBtnText}>[確認結算並完成回報]</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  panelBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: TERMINAL_COLORS.bgSecondary,
    padding: 10,
    marginBottom: 12,
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
    marginBottom: 8,
  },
  summaryBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: '#0a0d12',
    padding: 8,
    marginBottom: 8,
    gap: 4,
  },
  statusSuccess: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  statusFailure: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: '#ff6666',
  },
  restNoticeText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#ff9999',
    marginTop: 2,
  },
  rewardLine: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  lootLine: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: '#e3b341',
  },
  rankingBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: '#0a0d12',
    padding: 8,
    marginBottom: 8,
  },
  rankingHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
    marginBottom: 4,
  },
  rankingItem: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 2,
  },
  dialogueBox: {
    borderLeftWidth: 3,
    borderLeftColor: TERMINAL_COLORS.accent,
    backgroundColor: '#121d15',
    padding: 8,
    marginBottom: 8,
  },
  dialogueText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    lineHeight: 16,
  },
  logBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: '#000000',
    padding: 8,
    marginBottom: 10,
  },
  logHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 4,
  },
  logScrollView: {
    maxHeight: 180,
  },
  logItem: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 10,
    color: TERMINAL_COLORS.textDim,
    lineHeight: 14,
    marginBottom: 2,
  },
  confirmBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: '#0d2217',
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 13,
    color: TERMINAL_COLORS.accent,
  },
});
