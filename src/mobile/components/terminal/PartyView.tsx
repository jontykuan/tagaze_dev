import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';
import { terminalStore } from '../../store/terminalStore';
import { PartyPosition } from '../../../domain/party/types';
import { PartyBoardSection } from './party/PartyBoardSection';
import { PartyLobbyStage } from './party/PartyLobbyStage';
import { CommissionSessionScreen } from './party/CommissionSessionScreen';
import { CommissionSettlementStage } from './party/CommissionSettlementStage';
import { checkHiruruRescueCompleted, filterVisibleCommissions } from '../../../domain/party/commissionGating';

export const PartyView: React.FC<any> = () => {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = terminalStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return () => unsubscribe();
  }, []);

  const partyState = terminalStore.partyState;
  const commissionSession = terminalStore.commissionSession;
  const settlement = terminalStore.commissionSessionSettlement;
  const gatingCtx = {
    completedCommissionIds: terminalStore.completedCommissionIds,
    completedActs: terminalStore.completedActs,
    currentStoryActId: terminalStore.currentStoryActId,
    currentStoryNodeIndex: terminalStore.currentStoryNodeIndex,
  };
  const isPostTutorial = checkHiruruRescueCompleted(gatingCtx);
  const commissions = filterVisibleCommissions(terminalStore.availableCommissions, gatingCtx);
  const boardPreviewCommission = commissions[0] || null;
  const lobbyCommission = terminalStore.currentCommissionId
    ? (terminalStore.availableCommissions.find(c => c.id === terminalStore.currentCommissionId) || null)
    : null;
  const [positionsQuota, setPositionsQuota] = useState<Record<PartyPosition, number>>({
    vanguard: 1,
    aider: 1,
    guerrilla: 0,
    rearguard: 0
  });

  if (terminalStore.isReadOnlySpectator) {
    const party = terminalStore.spectatorFeed?.activeParty;
    const mission = terminalStore.spectatorFeed?.activeMission;
    return (
      <ScrollView style={styles.container}>
        <View style={styles.readOnlyCard}>
          <Text style={styles.readOnlyHeader}>[隊伍觀戰 — 唯讀模式]</Text>
          {mission ? (
            <Text style={styles.readOnlyText}>
              {`委託進行中：${mission.destination} | Tick ${mission.currentTick}/${mission.maxTicks}`}
            </Text>
          ) : party ? (
            <Text style={styles.readOnlyText}>
              {`隊伍目標：${party.destination} | 人數：${party.memberCount}/${party.maxMembers} | 崗位：${party.role}`}
            </Text>
          ) : (
            <Text style={styles.readOnlyText}>目前尚未加入任何隊伍，組隊與出發由 MUSE 自主執行。</Text>
          )}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {partyState === 'none' && (
        <PartyBoardSection
          isPostTutorial={isPostTutorial}
          visibleCommissions={commissions}
          currentCommission={boardPreviewCommission}
          onConfirmCreate={(cfg) => {
            setPositionsQuota(cfg.positionsQuota);
            terminalStore.createParty(cfg.selectedCommission.id);
          }}
        />
      )}

      {partyState === 'lobby' && (
        <PartyLobbyStage
          currentCommission={lobbyCommission || undefined}
          isPostTutorial={isPostTutorial}
          positionsQuota={positionsQuota}
          onStartCommission={(actions, pos) => terminalStore.startCommission(lobbyCommission?.id, actions, pos)}
          onLeaveParty={() => terminalStore.leaveParty()}
        />
      )}

      {partyState === 'active' && commissionSession && (
        <CommissionSessionScreen
          commissionSession={commissionSession}
          onAccelerate={(type) => terminalStore.accelerateCommissionWithCrystal(type)}
          onLeave={() => terminalStore.leaveParty()}
        />
      )}

      {partyState === 'settlement' && settlement && (
        <CommissionSettlementStage
          settlement={settlement}
          onConfirm={() => terminalStore.confirmCommissionSettlement()}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TERMINAL_COLORS.bgPrimary,
    padding: 12,
  },
  readOnlyCard: {
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    padding: 12,
  },
  readOnlyHeader: {
    color: TERMINAL_COLORS.amber,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 13,
    marginBottom: 6,
  },
  readOnlyText: {
    color: TERMINAL_COLORS.textPrimary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    lineHeight: 18,
  }
});
