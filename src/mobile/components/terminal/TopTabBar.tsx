import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';
import { TopTab, MenuSubTab, TerminalState, terminalStore } from '../../store/terminalStore';
import { getPrimaryNavigationTabs, getMenuNavigationSubTabs } from '../../../data';

interface TopTabBarProps {
  activeTab: TopTab;
  activeSubTab: MenuSubTab;
  alerts: TerminalState['alerts'];
  onSelectTab: (tab: TopTab) => void;
  onSelectSubTab: (subTab: MenuSubTab) => void;
}

export const TopTabBar: React.FC<Partial<TopTabBarProps>> = ({
  activeTab = terminalStore.activeTopTab || 'story',
  activeSubTab = terminalStore.activeMenuSubTab || 'status',
  alerts = terminalStore.alerts || {},
  onSelectTab = (tab) => terminalStore.setActiveTopTab(tab),
  onSelectSubTab = (subTab) => terminalStore.setActiveMenuSubTab(subTab),
}) => {
  const currentLocale = terminalStore.locale || 'zh';
  const primaryTabs = getPrimaryNavigationTabs(currentLocale);
  const menuSubTabs = getMenuNavigationSubTabs(currentLocale);

  return (
    <View style={styles.container}>
      {/* Line 1: Primary Tabs */}
      <View style={styles.primaryRow}>
        {primaryTabs.map((tab) => {
          const tabKey = tab.key as TopTab;
          const isActive = activeTab === tabKey;
          const hasAlert = alerts[tabKey];
          const displayLabel = hasAlert ? `[${tab.label}*]` : `[${tab.label}]`;

          return (
            <TouchableOpacity
              key={tabKey}
              style={[styles.primaryTabItem, isActive && styles.primaryTabItemActive]}
              onPress={() => onSelectTab(tabKey)}
            >
              <Text
                style={[
                  styles.primaryTabText,
                  isActive && styles.primaryTabTextActive,
                  hasAlert && styles.primaryTabTextAlert,
                ]}
              >
                {displayLabel}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Line 2: Secondary Tabs (Only visible when activeTab === 'menu') */}
      {activeTab === 'menu' && (
        <View style={styles.secondaryRow}>
          {menuSubTabs.map((subTab) => {
            const subTabKey = subTab.key as MenuSubTab;
            const isSubActive = activeSubTab === subTabKey;
            return (
              <TouchableOpacity
                key={subTabKey}
                style={[styles.subTabItem, isSubActive && styles.subTabItemActive]}
                onPress={() => onSelectSubTab(subTabKey)}
              >
                <Text
                  style={[
                    styles.subTabText,
                    isSubActive && styles.subTabTextActive,
                  ]}
                >
                  [{subTab.label}]
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: TERMINAL_COLORS.bg,
    borderBottomWidth: 1,
    borderBottomColor: TERMINAL_COLORS.border,
  },
  primaryRow: {
    flexDirection: 'row',
    height: 36,
    borderBottomWidth: 1,
    borderBottomColor: TERMINAL_COLORS.border,
  },
  primaryTabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: TERMINAL_COLORS.border,
  },
  primaryTabItemActive: {
    backgroundColor: TERMINAL_COLORS.highlightBg,
  },
  primaryTabText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.md,
    color: TERMINAL_COLORS.dim,
    fontWeight: 'bold',
  },
  primaryTabTextActive: {
    color: TERMINAL_COLORS.text,
  },
  primaryTabTextAlert: {
    color: TERMINAL_COLORS.alert,
  },
  secondaryRow: {
    flexDirection: 'row',
    height: 28,
    backgroundColor: TERMINAL_COLORS.bg,
  },
  subTabItem: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: TERMINAL_COLORS.border,
  },
  subTabItemActive: {
    backgroundColor: TERMINAL_COLORS.highlightBg,
  },
  subTabText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.sm,
    color: TERMINAL_COLORS.dim,
  },
  subTabTextActive: {
    color: TERMINAL_COLORS.text,
    fontWeight: 'bold',
  },
});
