import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { TERMINAL_COLORS } from '../theme/terminal';
import { terminalStore, TerminalState } from '../store/terminalStore';
import { TopTabBar } from '../components/terminal/TopTabBar';
import { DynamicUpperPane } from '../components/terminal/DynamicUpperPane';
import { IrcChatPane } from '../components/terminal/IrcChatPane';
import { RegionModal } from '../components/terminal/RegionModal';

export const GameScreen: React.FC = () => {
  const [, setTick] = useState<number>(0);

  useEffect(() => {
    const unsubscribe = terminalStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!terminalStore.authToken) {
      return;
    }
    void terminalStore.fetchSpectatorFeed();
    const timer = setInterval(() => {
      if (terminalStore.authToken) {
        void terminalStore.fetchSpectatorFeed();
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [terminalStore.authToken]);

  return (
    <View style={styles.container}>
      {/* Dynamic Upper Viewport */}
      <View style={styles.upperViewport}>
        <DynamicUpperPane
          activeTab={terminalStore.activeTopTab}
          activeSubTab={terminalStore.activeMenuSubTab}
          currentRegion={terminalStore.currentRegion}
          partyState={terminalStore.partyState}
          partyRole={terminalStore.partyRole}
          recruitingParties={terminalStore.recruitingParties}
          availableCommissions={terminalStore.availableCommissions}
          commissionSession={terminalStore.commissionSession}
          onCreateParty={(commId) => terminalStore.createParty(commId)}
          onLeaveParty={() => terminalStore.leaveParty()}
          onStartCommission={() => terminalStore.startCommission()}
        />
      </View>

      {/* Primary & Secondary Navigation Bar (Placed directly above Chat Room) */}
      <TopTabBar
        activeTab={terminalStore.activeTopTab}
        activeSubTab={terminalStore.activeMenuSubTab}
        alerts={terminalStore.alerts}
        onSelectTab={(tab) => terminalStore.setActiveTopTab(tab)}
        onSelectSubTab={(subTab) => terminalStore.setActiveMenuSubTab(subTab)}
      />

      {/* Lower IRC Communications Viewport */}
      <View style={styles.lowerViewport}>
        <IrcChatPane
          activeChannel={terminalStore.activeIrcChannel}
          messages={terminalStore.messages}
          onSelectChannel={(channel: any) => terminalStore.setActiveIrcChannel(channel)}
          onSendMessage={(content: any) => terminalStore.sendIrcMessage(content)}
          onNavigateTab={(tab: any) => terminalStore.setActiveTopTab(tab)}
          readOnly={terminalStore.isReadOnlySpectator}
        />
      </View>

      {/* Region Selection Modal Overlay */}
      {terminalStore.regionModalOpen && (
        <RegionModal
          currentRegion={terminalStore.currentRegion}
          unlockedRegions={terminalStore.unlockedRegions}
          onSelectRegion={(reg) => terminalStore.selectRegion(reg)}
          onClose={() => terminalStore.closeRegionModal()}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TERMINAL_COLORS.bg,
  },
  upperViewport: {
    flex: 6,
    borderBottomWidth: 1,
    borderBottomColor: TERMINAL_COLORS.borderDim,
  },
  lowerViewport: {
    flex: 4,
  }
});
