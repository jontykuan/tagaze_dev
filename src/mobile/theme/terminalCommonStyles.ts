import { StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from './terminal';

export const commonTerminalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TERMINAL_COLORS.bg,
    padding: 12,
  },
  panelBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgCard,
    padding: 10,
    marginBottom: 12,
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
    marginBottom: 8,
  },
  line: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4,
    lineHeight: 18,
  },
  lineDim: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 4,
  },
  btnRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
  },
  actionBtnDisabled: {
    borderColor: '#30363d',
    backgroundColor: '#161b22',
    opacity: 0.5,
  },
  actionBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  actionBtnTextActive: {
    color: TERMINAL_COLORS.accent,
  },
  actionBtnTextDisabled: {
    color: '#8b949e',
  },
  cancelBtn: {
    borderWidth: 1,
    borderColor: '#8b949e',
    backgroundColor: 'transparent',
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#8b949e',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalBox: {
    width: '100%',
    maxWidth: 500,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: TERMINAL_COLORS.bg,
    padding: 16,
  },
  modalTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 12,
    textAlign: 'center',
  },
  modalActionCol: {
    gap: 8,
    marginTop: 12,
  },
  tagError: {
    borderColor: '#ff7b72',
    backgroundColor: 'rgba(255, 123, 114, 0.1)',
  },
  tagTextError: {
    color: '#ff7b72',
  },
  tagHighlight: {
    borderColor: TERMINAL_COLORS.accent,
  },
  tagTextHighlight: {
    color: TERMINAL_COLORS.accent,
  }
});