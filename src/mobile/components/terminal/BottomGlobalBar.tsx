import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';
import { GlobalMode } from '../../store/terminalStore';

interface BottomGlobalBarProps {
  currentMode: GlobalMode;
  adventureAlert: boolean;
  forumAlert: boolean;
  onSelectMode: (mode: GlobalMode) => void;
  onHomePress: () => void;
}

export const BottomGlobalBar: React.FC<Partial<BottomGlobalBarProps>> = ({
  currentMode = "adventure",
  adventureAlert = false,
  forumAlert = false,
  onSelectMode = () => {},
  onHomePress = () => {}
}) => {
  return (
    <View style={styles.container}>
      {/* Left: [TAGAZE] Home / Reload / Login */}
      <TouchableOpacity style={styles.leftBtn} onPress={onHomePress}>
        <Text style={styles.brandText}>[TAGAZE]</Text>
      </TouchableOpacity>

      {/* Right: [forum] and [adventure] Mode Switchers */}
      <View style={styles.rightGroup}>
        <TouchableOpacity
          style={[styles.modeBtn, currentMode === 'forum' && styles.modeBtnActive]}
          onPress={() => onSelectMode('forum')}
        >
          <Text
            style={[
              styles.modeText,
              currentMode === 'forum' && styles.modeTextActive,
              forumAlert && styles.alertText
            ]}
          >
            [forum{forumAlert ? '*' : ''}]
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.modeBtn, currentMode === 'adventure' && styles.modeBtnActive]}
          onPress={() => onSelectMode('adventure')}
        >
          <Text
            style={[
              styles.modeText,
              currentMode === 'adventure' && styles.modeTextActive,
              adventureAlert && styles.alertText
            ]}
          >
            [adventure{adventureAlert ? '*' : ''}]
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: TERMINAL_COLORS.bg,
    borderTopWidth: 1,
    borderTopColor: TERMINAL_COLORS.borderDim,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  leftBtn: {
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  brandText: {
    color: TERMINAL_COLORS.cyan,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.sm,
    fontWeight: 'bold',
  },
  rightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modeBtn: {
    marginLeft: 8,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  modeBtnActive: {
    backgroundColor: TERMINAL_COLORS.bgHighlight,
  },
  modeText: {
    color: TERMINAL_COLORS.textSecondary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.sm,
    fontWeight: 'bold',
  },
  modeTextActive: {
    color: TERMINAL_COLORS.green,
  },
  alertText: {
    color: TERMINAL_COLORS.amber,
  }
});
