import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';
import {
  AttributeKey,
  RACE_PROFILES,
  calculateAttributeUpgradeCost,
  calculateDerivedStats
} from '../../../../domain/character/character';

const STAT_LABELS: Record<AttributeKey, string> = {
  STR: '力量 (STR)',
  AGI: '敏捷 (AGI)',
  VIT: '體質 (VIT)',
  INT: '智力 (INT)',
  DEX: '靈巧 (DEX)',
  LUK: '幸運 (LUK)',
  SPR: '精神 (SPR)'
};

export const StatusSubTab: React.FC = () => {
  const char = terminalStore.character;
  const staged = terminalStore.stagedStats;
  const isReadOnly = terminalStore.isReadOnlySpectator;
  const talents = terminalStore.spectatorFeed?.characterSnapshot?.talents ?? null;

  const virtualAttributes = { ...char.attributes };
  let totalStagedCost = 0;
  let stagedPointsCount = 0;

  (Object.keys(STAT_LABELS) as AttributeKey[]).forEach((key) => {
    const stagedPts = staged[key] || 0;
    stagedPointsCount += stagedPts;
    for (let i = 0; i < stagedPts; i++) {
      totalStagedCost += calculateAttributeUpgradeCost(char.attributes[key] + i);
    }
    virtualAttributes[key] = char.attributes[key] + stagedPts;
  });

  const availableExp = char.exp - totalStagedCost;
  const virtualChar = {
    ...char,
    attributes: virtualAttributes,
    level: char.level + stagedPointsCount
  };
  const derived = calculateDerivedStats(virtualChar);

  return (
    <View>
      <View style={styles.panelBox}>
        <Text style={styles.sectionHeader}>=== 狀態 ===</Text>
        <Text style={styles.line}>
          角色：{char.name}  |  種族：{char.race ? (RACE_PROFILES[char.race]?.name || char.race) : '未知'}  |  等級：Lv.{virtualChar.level}
        </Text>
        <Text style={styles.line}>
          未分配經驗值 (EXP)：{availableExp.toLocaleString()}
        </Text>
        <Text style={styles.line}>
          生命 (HP)：{derived.maxHp} / {derived.maxHp}  |  魔力 (MP)：{derived.maxMp} / {derived.maxMp}
        </Text>
        <Text style={styles.line}>
          貨幣：銀幣 {char.silver.toLocaleString()} 枚 | 聲望 {char.reputation} 點 | 古金幣 {char.ancientGold} 枚
        </Text>
      </View>

      <View style={styles.panelBox}>
        <Text style={styles.sectionHeader}>[屬性加點]</Text>
        <Text style={styles.subNote}>
          消耗 EXP 提升基礎能力值，每點屬性提升即提升 1 級。
        </Text>

        {(Object.keys(STAT_LABELS) as AttributeKey[]).map((key) => {
          const baseVal = char.attributes[key];
          const stagedPts = staged[key] || 0;
          const currentVirtualVal = baseVal + stagedPts;
          const nextCost = calculateAttributeUpgradeCost(currentVirtualVal);
          const canAfford = availableExp >= nextCost;

          return (
            <View key={key} style={styles.statRow}>
              <Text style={styles.statName}>{STAT_LABELS[key]}</Text>
              <Text style={styles.statValue}>
                {baseVal}
                {stagedPts > 0 ? (
                  <Text style={styles.statStagedText}> +{stagedPts}</Text>
                ) : null}
              </Text>
              {!isReadOnly && (
                <TouchableOpacity
                  disabled={!canAfford}
                  style={[styles.upgradeBtn, !canAfford && styles.upgradeBtnDisabled]}
                  onPress={() => terminalStore.stageStatPoint(key as any)}
                >
                  <Text style={[styles.upgradeBtnText, !canAfford && styles.upgradeBtnTextDisabled]}>
                    [+({nextCost})]
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        {!isReadOnly && stagedPointsCount > 0 && (
          <View style={styles.confirmBox}>
            <Text style={styles.confirmHint}>
              待確認加點：+{stagedPointsCount} 點 | 總消耗：{totalStagedCost} EXP
            </Text>
            <View style={styles.confirmBtnRow}>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={() => terminalStore.confirmStatAllocation()}
              >
                <Text style={styles.confirmBtnText}>[確認加點]</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => terminalStore.resetStagedStats()}
              >
                <Text style={styles.resetBtnText}>[重設]</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>

      {talents && (
        <View style={styles.panelBox}>
          <Text style={styles.sectionHeader}>[種族天賦與技能槽]</Text>
          <Text style={styles.line}>
            {`天賦容量：${talents.capacityUsed}/${talents.capacityMax} | 技能槽上限：${talents.maxSkillSlots}`}
          </Text>
          <Text style={styles.line}>
            {talents.unlocked.length > 0
              ? `已解放天賦：${talents.unlocked.map((t) => t.name).join('、')}`
              : '已解放天賦：（無）'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  panelBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: TERMINAL_COLORS.bgSecondary,
    padding: 10,
    marginBottom: 12,
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
    marginBottom: 6,
  },
  line: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4,
  },
  subNote: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 8,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#161b22',
  },
  statName: {
    flex: 1,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  statValue: {
    width: 60,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    textAlign: 'right',
    marginRight: 12,
  },
  statStagedText: {
    color: TERMINAL_COLORS.accent,
  },
  upgradeBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.1)',
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  upgradeBtnDisabled: {
    borderColor: '#30363d',
    backgroundColor: '#161b22',
  },
  upgradeBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  upgradeBtnTextDisabled: {
    color: '#8b949e',
  },
  confirmBox: {
    marginTop: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.05)',
  },
  confirmHint: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 6,
  },
  confirmBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  confirmBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.2)',
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  confirmBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  resetBtn: {
    borderWidth: 1,
    borderColor: '#8b949e',
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  resetBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: '#8b949e',
  }
});