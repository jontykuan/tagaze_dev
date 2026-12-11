import { describe, it, expect } from 'vitest';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';

describe('Terminal Design System & Typographic Alignment Tests', () => {
  it('should define monospace typography and strict scaling', () => {
    expect(TERMINAL_TYPOGRAPHY.fontFamily).toBe('monospace');
    expect(TERMINAL_TYPOGRAPHY.fontSize.xs).toBe(11);
    expect(TERMINAL_TYPOGRAPHY.fontSize.base).toBe(15);
  });

  it('should provide the required terminal status colors with comfortable eye-friendly values', () => {
    expect(TERMINAL_COLORS.bg).toBe('#0e0e0e');
    expect(TERMINAL_COLORS.yellow).toBe('#f1c40f');
    expect(TERMINAL_COLORS.green).toBe('#2ecc71');
    expect(TERMINAL_COLORS.textPrimary).toBe('#d0d0d0');
  });
});
