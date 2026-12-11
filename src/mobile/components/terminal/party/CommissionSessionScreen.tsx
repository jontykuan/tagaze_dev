import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { CommissionSessionState, terminalStore } from '../../../store/terminalStore';
import { CANONICAL_MARK_LABELS } from '../../../../data';

interface CommissionSessionScreenProps {
  commissionSession: CommissionSessionState;
  onAccelerate: (type: 'shard' | 'crystal' | 'concentrated') => void;
  onLeave: () => void;
}

export const CommissionSessionScreen: React.FC<Partial<CommissionSessionScreenProps>> = ({
  commissionSession = terminalStore.commissionSession || {
    questId: 'CM40001',
    questTitle: '委託進行中',
    currentTick: 1,
    totalTicks: 3,
    tokenPool: { environmentTokens: 0, entityTokens: 0, settlementMarks: {} },
    tickLogs: ['[時間帶：1/3 - 移動]'],
    members: []
  },
  onAccelerate = () => {},
  onLeave = () => {}
}) => {
  const [showItemDrawer, setShowItemDrawer] = useState<boolean>(false);
  const activeVoting = terminalStore.activeVotingEvent;

  const handleVote = (optionId: string) => {
    terminalStore.castIncidentVote(optionId);
  };

  const handleResolveVote = () => {
    terminalStore.resolveIncidentVoting();
  };

  return (
    <View style={styles.panelBox}>
      <Text style={styles.sectionHeader}>=== 隊伍 ===</Text>
      <Text style={styles.line}>委託名稱：{commissionSession.questTitle}</Text>
      <Text style={styles.line}>
        當前進度：時間帶 [{commissionSession.currentTick} / {commissionSession.totalTicks}]
      </Text>

      {/* 突發事件非同步投票面板 */}
      {activeVoting && (
        <View style={styles.votingBox}>
          <Text style={styles.votingTitle}>[！突發事件警報！] {activeVoting.title}</Text>
          <Text style={styles.votingDesc}>{activeVoting.description}</Text>
          <Text style={styles.votingPrompt}>-- 請隊伍成員進行探索方針投票 --</Text>
          <View style={styles.optionsList}>
            {activeVoting.options.map((opt: any) => (
              <TouchableOpacity
                key={opt.id}
                style={styles.optionBtn}
                onPress={() => handleVote(opt.id)}
              >
                <Text style={styles.optionBtnText}>
                  • {opt.text} (當前票數: {opt.voteCount})
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.resolveVoteBtn} onPress={handleResolveVote}>
            <Text style={styles.resolveVoteBtnText}>[結算多數決方針]</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 探索情勢與標記池 */}
      <View style={styles.tokenPoolBox}>
        <Text style={styles.tokenHeader}>-- 當前探索情勢與標記池 --</Text>
        <Text style={styles.tokenLine}>
          環境情勢：{commissionSession.tokenPool.environmentTokens} 處  |  目標實體：{commissionSession.tokenPool.entityTokens} 處
        </Text>
        <Text style={styles.tokenLine}>
          結算標記累積：
          {Object.entries(commissionSession.tokenPool.settlementMarks).length === 0
            ? '（尚未產生標記）'
            : Object.entries(commissionSession.tokenPool.settlementMarks)
                .map(([name, count]) => `[${CANONICAL_MARK_LABELS[name] || name}] x${count}`)
                .join(' ')}
        </Text>
      </View>

      {/* Member HP/MP & Attachments overview */}
      <View style={styles.memberStatusBox}>
        <Text style={styles.memberStatusHeader}>-- 全員狀態 --</Text>
        <View style={styles.memberStatusRow}>
          {commissionSession.members.map((m, idx) => (
            <View key={idx} style={styles.memberStatusCol}>
              <Text style={styles.memberStatusItem}>
                [{m.name}] HP: {m.hpPercent}%
              </Text>
              {((m as any).activeAttachments && (m as any).activeAttachments.length > 0) && (
                <Text style={styles.memberAttachmentItem}>
                  {(m as any).activeAttachments.map((a: any) => `[${a.name || a.id}]${a.stacks > 1 ? `x${a.stacks}` : ''}`).join(' ')}
                </Text>
              )}
            </View>
          ))}
        </View>
      </View>

      {/* Commission Logs */}
      <View style={styles.logBox}>
        <Text style={styles.logHeader}>-- 委託日誌 --</Text>
        <ScrollView style={styles.logScrollView} nestedScrollEnabled>
          {commissionSession.tickLogs.map((log, idx) => (
            <Text key={idx} style={styles.logItem}>{log}</Text>
          ))}
        </ScrollView>
      </View>

      {/* Actions & Items */}
      <View style={styles.controlBox}>
        <TouchableOpacity
          style={[styles.itemDrawerBtn, showItemDrawer && styles.itemDrawerBtnActive]}
          onPress={() => setShowItemDrawer(!showItemDrawer)}
        >
          <Text style={[styles.itemDrawerBtnText, showItemDrawer && styles.itemDrawerBtnTextActive]}>
            [使用物資{showItemDrawer ? ' ▲' : ' ▼'}]
          </Text>
        </TouchableOpacity>

        {showItemDrawer && (
          <View style={styles.itemDrawerBox}>
            <Text style={styles.itemDrawerHeader}>-- 攜帶補給與道具 (點擊使用) --</Text>
            {commissionSession.canAccelerate !== false && !commissionSession.isMultiplayer ? (
              <View style={{ gap: 6 }}>
                <TouchableOpacity
                  style={styles.crystalItemBtn}
                  onPress={() => {
                    setShowItemDrawer(false);
                    onAccelerate('shard');
                  }}
                >
                  <Text style={styles.crystalItemBtnText}>[時間水晶碎片 (加速 1 小時)]</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.crystalItemBtn}
                  onPress={() => {
                    setShowItemDrawer(false);
                    onAccelerate('crystal');
                  }}
                >
                  <Text style={styles.crystalItemBtnText}>[時間水晶 (加速 3 小時)]</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.crystalItemBtn}
                  onPress={() => {
                    setShowItemDrawer(false);
                    onAccelerate('concentrated');
                  }}
                >
                  <Text style={styles.crystalItemBtnText}>[濃縮時間水晶 (加速 5 小時)]</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={styles.line}>[提示] 多人玩家連線委託不可使用時間水晶加速。</Text>
            )}
          </View>
        )}

        <TouchableOpacity style={styles.leaveBtn} onPress={onLeave}>
          <Text style={styles.leaveBtnText}>[中止委託並返回]</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  panelBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: TERMINAL_COLORS.bgSecondary,
    padding: 10,
    gap: 8,
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 13,
    color: TERMINAL_COLORS.accent,
    fontWeight: 'bold',
  },
  line: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  tokenPoolBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: '#0d1117',
    padding: 8,
    marginVertical: 4,
  },
  tokenHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
    marginBottom: 4,
  },
  tokenLine: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 2,
  },
  memberStatusBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: '#0d1117',
    padding: 8,
    marginVertical: 4,
  },
  memberStatusHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
    marginBottom: 4,
  },
  memberStatusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  memberStatusCol: {
    gap: 2,
  },
  memberStatusItem: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  memberAttachmentItem: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 10,
    color: '#ffbb33',
  },
  logBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: '#0a0d12',
    padding: 8,
    marginVertical: 6,
  },
  logHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
    marginBottom: 4,
  },
  logScrollView: {
    maxHeight: 180,
  },
  logItem: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    lineHeight: 16,
    marginBottom: 2,
  },
  controlBox: {
    marginTop: 6,
    gap: 8,
  },
  itemDrawerBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.1)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  itemDrawerBtnActive: {
    backgroundColor: 'rgba(57, 211, 83, 0.2)',
  },
  itemDrawerBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  itemDrawerBtnTextActive: {
    color: TERMINAL_COLORS.accent,
  },
  itemDrawerBox: {
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#161b22',
    padding: 8,
    gap: 6,
  },
  itemDrawerHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: '#8b949e',
    marginBottom: 4,
  },
  crystalItemBtn: {
    borderWidth: 1,
    borderColor: '#58a6ff',
    backgroundColor: 'rgba(88, 166, 255, 0.1)',
    paddingVertical: 6,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  crystalItemBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#58a6ff',
  },
  leaveBtn: {
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#21262d',
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  leaveBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: '#8b949e',
  },
  votingBox: {
    backgroundColor: '#1c1200',
    borderColor: '#ffaa00',
    borderWidth: 1,
    padding: 10,
    marginVertical: 8,
  },
  votingTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 13,
    color: '#ffbb33',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  votingDesc: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#eedd88',
    marginBottom: 6,
  },
  votingPrompt: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#ffaa00',
    marginBottom: 6,
  },
  optionsList: {
    gap: 6,
    marginBottom: 8,
  },
  optionBtn: {
    backgroundColor: '#2b1d00',
    borderColor: '#cc8800',
    borderWidth: 1,
    padding: 6,
  },
  optionBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#ffeeaa',
  },
  resolveVoteBtn: {
    backgroundColor: '#664400',
    borderColor: '#ffaa00',
    borderWidth: 1,
    paddingVertical: 6,
    alignItems: 'center',
  },
  resolveVoteBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: '#ffffff',
    fontWeight: 'bold',
  },
});
