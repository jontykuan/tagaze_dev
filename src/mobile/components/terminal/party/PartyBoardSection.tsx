import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import type { MasterCommission as Commission } from '../../../../data/commissions';
import { DepartureMode, LootContract, PartyPosition, PositionAssignmentMode, RecruitmentMode } from '../../../../domain/party/types';
import { terminalStore } from '../../../store/terminalStore';

interface PartyBoardSectionProps {
  isPostTutorial: boolean;
  visibleCommissions: Commission[];
  currentCommission: Commission;
  onConfirmCreate: (config: {
    selectedCommission: Commission;
    recruitmentMode: RecruitmentMode;
    assignmentMode: PositionAssignmentMode;
    departureMode: DepartureMode;
    lootContract: LootContract;
    positionsQuota: Record<PartyPosition, number>;
  }) => void;
}

const POSITION_LABELS: Record<PartyPosition, string> = {
  vanguard: '前鋒',
  guerrilla: '游擊',
  aider: '輔助',
  rearguard: '後衛'
};

export const PartyBoardSection: React.FC<Partial<PartyBoardSectionProps>> = ({
  isPostTutorial = false,
  visibleCommissions,
  currentCommission,
  onConfirmCreate = () => {}
}) => {
  const [selectedCommForModal, setSelectedCommForModal] = useState<Commission | null>(null);

  const completedIds = terminalStore.completedCommissionIds || [];
  const rawCommissions = visibleCommissions || terminalStore.availableCommissions || [];
  const displayCommissions = rawCommissions.filter(c => !(c.isOneTimeStory && completedIds.includes(c.id)));

  const handleAcceptCommission = (comm: Commission) => {
    onConfirmCreate({
      selectedCommission: comm,
      recruitmentMode: 'apply',
      assignmentMode: 'captain_assigned',
      departureMode: 'manual_captain',
      lootContract: 'sorted_contribution',
      positionsQuota: {
        vanguard: 1,
        aider: 1,
        guerrilla: 0,
        rearguard: 0
      }
    });
    setSelectedCommForModal(null);
  };

  return (
    <View style={styles.panelBox}>
      {/* Top Header */}
      <View style={styles.boardHeaderRow}>
        <Text style={styles.sectionHeader}>=== 隊伍 ===</Text>
        {displayCommissions.length > 0 && (
          <TouchableOpacity
            style={styles.createPartyBtn}
            onPress={() => setSelectedCommForModal(displayCommissions[0])}
          >
            <Text style={styles.createPartyBtnText}>[創建隊伍]</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Available Commissions List */}
      <View style={styles.roomList}>
        {displayCommissions.length === 0 ? (
          <Text style={styles.subNote}>
            {isPostTutorial
              ? '目前區域暫無進行中委託（主線委託已全數達成）。'
              : '公會看板暫無委託。請跟隨主線推進劇情與技能啟蒙後解鎖。'}
          </Text>
        ) : (
          displayCommissions.map((comm, idx) => {
            const isSelected = selectedCommForModal?.id === comm.id;

            return (
              <TouchableOpacity
                key={comm.id || idx}
                style={[styles.roomCard, isSelected && styles.roomCardActive]}
                onPress={() => setSelectedCommForModal(comm)}
              >
                <View style={styles.roomHeaderRow}>
                  <Text style={styles.roomTitle}>{idx + 1}. [{comm.title}]</Text>
                  <Text style={styles.roomMeta}>
                    難度：[Rank {comm.rank || 'E'}] | Lv.{comm.levelRequirement || 1} | {comm.recommendedMembers || 2}人
                  </Text>
                </View>
                <Text style={styles.roomDesc}>{comm.description}</Text>
              </TouchableOpacity>
            );
          })
        )}
      </View>

      {/* Accept / Cancel Modal Drawer */}
      {selectedCommForModal && (
        <View style={styles.modalDrawer}>
          <Text style={styles.modalHeader}>
            -- 委託確認：[{selectedCommForModal.title}] --
          </Text>
          <Text style={styles.modalDesc}>{selectedCommForModal.description}</Text>
          <Text style={styles.modalReward}>
            報酬預計：銀幣 {selectedCommForModal.rewardSilver || 100} 枚 | 聲望 {selectedCommForModal.rewardReputation || 10} 點
          </Text>

          <View style={styles.modalBtnRow}>
            <TouchableOpacity
              style={styles.acceptBtn}
              onPress={() => handleAcceptCommission(selectedCommForModal)}
            >
              <Text style={styles.acceptBtnText}>[承接]</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setSelectedCommForModal(null)}
            >
              <Text style={styles.cancelBtnText}>[取消]</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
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
  },
  boardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  createPartyBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.1)',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  createPartyBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  subNote: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 8,
  },
  roomList: {
    gap: 8,
  },
  roomCard: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: TERMINAL_COLORS.bgTertiary,
    padding: 10,
    flexDirection: 'column',
    gap: 6,
  },
  roomHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  roomMeta: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
  },
  roomDesc: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    lineHeight: 16,
  },
  roomActionCol: {
    alignItems: 'flex-end',
  },
  backBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: '#8b949e',
  },
  line: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 8,
  },
  roomCardActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.1)',
  },
  modalDrawer: {
    marginTop: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 6,
  },
  modalDesc: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4,
  },
  modalReward: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 10,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  acceptBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.2)',
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  acceptBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: '#8b949e',
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  cancelBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: '#8b949e',
  }
});