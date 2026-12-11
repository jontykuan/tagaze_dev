import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { TERMINAL_COLORS } from '../../theme/terminal';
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

  return (
    <ScrollView style={styles.container}>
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

      {selectedFacility && selectedNpc && (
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
  }
});
