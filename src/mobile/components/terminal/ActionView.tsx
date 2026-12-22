import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';
import { terminalStore } from '../../store/terminalStore';
import { TownFacilityDirectory } from './action/TownFacilityDirectory';
import { NpcInteractionPanel } from './action/NpcInteractionPanel';
import { MasterFacility, MasterNpcEntry } from '../../../server/db/gameData';

export const ActionView: React.FC<any> = () => {
  const [, setTick] = useState(0);
  const [selectedDistrict, setSelectedDistrict] = useState<string>('lower');
  const [selectedFacility, setSelectedFacility] = useState<MasterFacility | null>(null);
  const [selectedNpc, setSelectedNpc] = useState<MasterNpcEntry | null>(null);

  useEffect(() => {
    const unsubscribe = terminalStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return () => unsubscribe();
  }, []);

  const isReadOnly = terminalStore.isReadOnlySpectator;

  return (
    <ScrollView style={styles.container}>
      {isReadOnly && (
        <View style={styles.readOnlyBanner}>
          <Text style={styles.readOnlyBannerText}>
            [城鎮設施 — 唯讀觀戰模式] 買賣、鍛造與 NPC 互動由 MUSE 自主執行。
          </Text>
        </View>
      )}
      <TownFacilityDirectory
        selectedDistrict={selectedDistrict}
        onSelectDistrict={(d) => {
          setSelectedDistrict(d);
          setSelectedFacility(null);
          setSelectedNpc(null);
        }}
        selectedFacility={selectedFacility}
        onSelectFacility={(fac) => {
          setSelectedFacility(fac);
          setSelectedNpc(null);
        }}
        selectedNpc={selectedNpc}
        onSelectNpc={(npc) => setSelectedNpc(npc)}
      />

      {!isReadOnly && selectedFacility && selectedNpc && (
        <NpcInteractionPanel
          selectedFacility={selectedFacility}
          selectedNpc={selectedNpc}
          onClose={() => setSelectedNpc(null)}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TERMINAL_COLORS.bg,
    padding: 12,
  },
  readOnlyBanner: {
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    padding: 8,
    marginBottom: 10,
  },
  readOnlyBannerText: {
    color: TERMINAL_COLORS.amber,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
  }
});
