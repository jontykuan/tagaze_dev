import React, { useState } from 'react';
import { Text, StyleSheet, TextStyle } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';

export interface TextLinkProps {
  children: React.ReactNode;
  onPress: () => void;
  color?: string;
  style?: TextStyle;
  disabled?: boolean;
  prefix?: string;
}

export const TextLink: React.FC<TextLinkProps> = ({
  children,
  onPress,
  color = TERMINAL_COLORS.cyan,
  style,
  disabled = false,
  prefix = '> '
}) => {
  const [isPressed, setIsPressed] = useState(false);

  return (
    <Text
      onPress={disabled ? undefined : onPress}
      onPressIn={() => setIsPressed(true)}
      onPressOut={() => setIsPressed(false)}
      style={[
        styles.link,
        { color: disabled ? TERMINAL_COLORS.textDim : color },
        isPressed && styles.pressed,
        style
      ]}
    >
      {prefix}{children}
    </Text>
  );
};

const styles = StyleSheet.create({
  link: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.base,
    lineHeight: TERMINAL_TYPOGRAPHY.lineHeight.base
  },
  pressed: {
    backgroundColor: TERMINAL_COLORS.textPrimary,
    color: TERMINAL_COLORS.bg
  }
});
