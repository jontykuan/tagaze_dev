import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';
import { SEEDED_REGIONS } from '../../../data/regionsAndTowns';
import { terminalStore } from '../../store/terminalStore';

const CANONICAL_TOWN_IDS = new Set(['TW01001', 'TW01003', 'TW01004']);
const CANONICAL_TOWNS = SEEDED_REGIONS.filter((r) => CANONICAL_TOWN_IDS.has(r.id));

interface RegionModalProps {
  currentRegion: string;
  unlockedRegions: string[];
  onSelectRegion: (region: string) => void;
  onClose: () => void;
}

export const RegionModal: React.FC<Partial<RegionModalProps>> = ({
  currentRegion = CANONICAL_TOWNS[0]?.name ?? '',
  unlockedRegions,
  onSelectRegion = () => {},
  onClose = () => {}
}) => {
  const isReadOnly = terminalStore.isReadOnlySpectator;
  const canonicalNames = CANONICAL_TOWNS.map((t) => t.name);
  const displayRegions = isReadOnly
    ? canonicalNames
    : (unlockedRegions && unlockedRegions.length > 0 ? unlockedRegions : canonicalNames);

  return (
    <View style={styles.overlay}>
      <View style={styles.modalBox}>
        <View style={styles.headerRow}>
          <Text style={styles.titleText}>=== 區域 ===</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeText}>[X 關閉]</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.descText}>
          {isReadOnly
            ? '[唯讀觀戰模式] 目前城鎮與大陸據點一覽（移動由 MUSE 執行）：'
            : '選擇目標目的地。傳送後將自動前往該城鎮設施列表 [行動]：'}
        </Text>

        <View style={styles.regionList}>
          {displayRegions.map((region) => {
            const isCurrent = currentRegion === region;
            if (isReadOnly) {
              return (
                <View
                  key={region}
                  style={[styles.regionItem, isCurrent && styles.regionItemCurrent]}
                >
                  <Text style={[styles.regionText, isCurrent && styles.regionTextCurrent]}>
                    {isCurrent ? `* ${region} [當前駐紮]` : `  ${region} [唯讀檢視]`}
                  </Text>
                </View>
              );
            }
            return (
              <TouchableOpacity
                key={region}
                style={[styles.regionItem, isCurrent && styles.regionItemCurrent]}
                onPress={() => onSelectRegion(region)}
              >
                <Text style={[styles.regionText, isCurrent && styles.regionTextCurrent]}>
                  {isCurrent ? `* [前往 ${region} (當前駐紮)]` : `  [前往 ${region}]`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 100,
    padding: 16,
  },
  modalBox: {
    width: '100%',
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.cyan,
    padding: 14,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: TERMINAL_COLORS.borderDim,
    paddingBottom: 8,
    marginBottom: 10,
  },
  titleText: {
    color: TERMINAL_COLORS.cyan,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.sm,
    fontWeight: 'bold',
  },
  closeText: {
    color: TERMINAL_COLORS.red,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
  },
  descText: {
    color: TERMINAL_COLORS.textSecondary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
    marginBottom: 12,
    lineHeight: 18,
  },
  regionList: {
    marginTop: 4,
  },
  regionItem: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginBottom: 4,
    backgroundColor: TERMINAL_COLORS.bg,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderDim,
  },
  regionItemCurrent: {
    borderColor: TERMINAL_COLORS.green,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
  },
  regionText: {
    color: TERMINAL_COLORS.cyan,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.sm,
  },
  regionTextCurrent: {
    color: TERMINAL_COLORS.green,
    fontWeight: 'bold',
  }
});
