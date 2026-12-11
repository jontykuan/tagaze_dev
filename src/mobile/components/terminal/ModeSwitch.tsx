import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';

export type ActiveMode = 'adventure' | 'forum';

export interface ModeSwitchProps {
  currentMode: ActiveMode;
  onSelectMode: (mode: ActiveMode) => void;
}

export const ModeSwitch: React.FC<ModeSwitchProps> = ({
  currentMode,
  onSelectMode
}) => {
  return (
    <View style={styles.container}>
      <Text
        onPress={() => onSelectMode('adventure')}
        style={[
          styles.tabItem,
          currentMode === 'adventure' ? styles.activeTab : styles.inactiveTab
        ]}
      >
        {currentMode === 'adventure' ? '■ [ 冒險 ]' : '  [ 冒險 ]'}
      </Text>

      <Text style={styles.separator}>│</Text>

      <Text
        onPress={() => onSelectMode('forum')}
        style={[
          styles.tabItem,
          currentMode === 'forum' ? styles.activeTab : styles.inactiveTab
        ]}
      >
        {currentMode === 'forum' ? '■ [ 論壇 ]' : '  [ 論壇 ]'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderTopWidth: 1,
    borderTopColor: TERMINAL_COLORS.borderDim,
    paddingVertical: 12
  },
  tabItem: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.base,
    paddingHorizontal: 16
  },
  activeTab: {
    color: TERMINAL_COLORS.cyan,
    fontWeight: 'bold'
  },
  inactiveTab: {
    color: TERMINAL_COLORS.textSecondary
  },
  separator: {
    color: TERMINAL_COLORS.borderDim,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.base
  }
});
