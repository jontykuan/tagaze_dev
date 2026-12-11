import React, { useState, useEffect } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { TERMINAL_COLORS } from '../../theme/terminal';
import { MenuSubTab, terminalStore } from '../../store/terminalStore';
import { StatusSubTab } from './menu/StatusSubTab';
import { EquipSubTab } from './menu/EquipSubTab';
import { InventorySubTab } from './menu/InventorySubTab';
import { SkillSubTab } from './menu/SkillSubTab';
import { BoundSubTab } from './menu/BoundSubTab';
import { QuestSubTab } from './menu/QuestSubTab';
import { MailSubTab } from './menu/MailSubTab';
import { SetupSubTab } from './menu/SetupSubTab';

interface MenuViewProps {
  activeSubTab: MenuSubTab;
}

export const MenuView: React.FC<MenuViewProps> = ({ activeSubTab }) => {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = terminalStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return () => unsubscribe();
  }, []);

  return (
    <ScrollView style={styles.container}>
      {activeSubTab === 'status' && <StatusSubTab />}
      {activeSubTab === 'equip' && <EquipSubTab />}
      {activeSubTab === 'item' && <InventorySubTab />}
      {activeSubTab === 'inventory' && <InventorySubTab />}
      {activeSubTab === 'skill' && <SkillSubTab />}
      {activeSubTab === 'bound' && <BoundSubTab />}
      {activeSubTab === 'quest' && <QuestSubTab />}
      {activeSubTab === 'mail' && <MailSubTab />}
      {activeSubTab === 'setup' && <SetupSubTab />}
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
