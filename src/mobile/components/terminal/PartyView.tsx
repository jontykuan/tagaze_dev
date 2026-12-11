import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { TERMINAL_COLORS } from '../../theme/terminal';
import { terminalStore } from '../../store/terminalStore';
import { PartyPosition } from '../../../domain/party/types';
import { PartyBoardSection } from './party/PartyBoardSection';
import { PartyLobbyStage } from './party/PartyLobbyStage';
import { ExpeditionScreen } from './party/ExpeditionScreen';
import { ExpeditionSettlementStage } from './party/ExpeditionSettlementStage';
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
  const expedition = terminalStore.expedition;
  const settlement = terminalStore.expeditionSettlement;
  const gatingCtx = {
    completedCommissionIds: terminalStore.completedCommissionIds,
    completedActs: terminalStore.completedActs,
    currentStoryActId: terminalStore.currentStoryActId,
    currentStoryNodeIndex: terminalStore.currentStoryNodeIndex,
  };
  const isPostTutorial = checkHiruruRescueCompleted(gatingCtx);
  const commissions = filterVisibleCommissions(terminalStore.availableCommissions, gatingCtx);
  const currentCommission = commissions[0] || null;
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
          currentCommission={currentCommission}
          onConfirmCreate={(cfg) => {
            setPositionsQuota(cfg.positionsQuota);
            terminalStore.createParty(cfg.selectedCommission.id);
          }}
        />
      )}

      {partyState === 'lobby' && (
        <PartyLobbyStage
          currentCommission={currentCommission}
          isPostTutorial={isPostTutorial}
          positionsQuota={positionsQuota}
          onStartExpedition={(actions, pos) => terminalStore.startExpedition(currentCommission.id, actions, pos)}
          onLeaveParty={() => terminalStore.leaveParty()}
        />
      )}

      {partyState === 'active' && expedition && (
        <ExpeditionScreen
          expedition={expedition}
          onAccelerate={(type) => terminalStore.accelerateExpeditionWithCrystal(type)}
          onLeave={() => terminalStore.leaveParty()}
        />
      )}

      {partyState === 'settlement' && settlement && (
        <ExpeditionSettlementStage
          settlement={settlement}
          onConfirm={() => terminalStore.confirmExpeditionSettlement()}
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
