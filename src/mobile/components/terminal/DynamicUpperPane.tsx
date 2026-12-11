import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TopTab, MenuSubTab, PartyState, PartyRole, RecruitingParty, Commission, ExpeditionState } from '../../store/terminalStore';
import { StoryView } from './StoryView';
import { ActionView } from './ActionView';
import { PartyView } from './PartyView';
import { MenuView } from './MenuView';

interface DynamicUpperPaneProps {
  activeTab: TopTab;
  activeSubTab: MenuSubTab;
  currentRegion: string;
  partyState: PartyState;
  partyRole: PartyRole;
  recruitingParties: RecruitingParty[];
  availableCommissions: Commission[];
  expedition: ExpeditionState | null;
  onCreateParty: (commissionId: string) => void;
  onLeaveParty: () => void;
  onStartExpedition: () => void;
}

export const DynamicUpperPane: React.FC<DynamicUpperPaneProps> = ({
  activeTab,
  activeSubTab,
  currentRegion,
  partyState,
  partyRole,
  recruitingParties,
  availableCommissions,
  expedition,
  onCreateParty,
  onLeaveParty,
  onStartExpedition
}) => {
  return (
    <View style={styles.container}>
      {activeTab === 'story' && <StoryView />}
      {activeTab === 'action' && <ActionView />}
      {activeTab === 'party' && (
        <PartyView
          partyState={partyState}
          partyRole={partyRole}
          currentRegion={currentRegion}
          recruitingParties={recruitingParties}
          availableCommissions={availableCommissions}
          expedition={expedition}
          onCreateParty={onCreateParty}
          onLeaveParty={onLeaveParty}
          onStartExpedition={onStartExpedition}
        />
      )}
      {activeTab === 'menu' && <MenuView activeSubTab={activeSubTab} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  }
});
