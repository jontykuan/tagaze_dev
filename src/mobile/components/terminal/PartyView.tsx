import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { TERMINAL_COLORS } from '../../theme/terminal';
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
  }
});
