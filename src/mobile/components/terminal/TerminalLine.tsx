import React from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';

export interface TerminalLineProps {
  children: React.ReactNode;
  tag?: string;
  tagColor?: string;
  textColor?: string;
  style?: TextStyle;
}

export const TerminalLine: React.FC<TerminalLineProps> = ({
  children,
  tag,
  tagColor = TERMINAL_COLORS.amber,
  textColor = TERMINAL_COLORS.textPrimary,
  style
}) => {
  return (
    <Text style={[styles.line, { color: textColor }, style]}>
      {tag && <Text style={{ color: tagColor }}>[{tag}] </Text>}
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  line: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.sm,
    lineHeight: TERMINAL_TYPOGRAPHY.lineHeight.sm,
    marginBottom: 4
  }
});
