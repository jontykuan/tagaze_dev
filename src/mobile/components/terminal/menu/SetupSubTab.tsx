import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';

export const SetupSubTab: React.FC = () => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [logSpeed, setLogSpeed] = useState<'fast' | 'normal' | 'slow'>('normal');

  const handleReset = () => {
    terminalStore.resetAccountData();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>=== 設定 ===</Text>
      <Text style={styles.subTitle}>調整終端顯示模式、文字滾動速度、日誌偏好與存檔管理。</Text>

      <ScrollView style={styles.setupList}>
        {/* 語系設置 / Language */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>[語系設置 / Language]</Text>
          <View style={styles.speedRow}>
            <TouchableOpacity
              style={[styles.speedBtn, (terminalStore.locale || 'zh') === 'zh' && styles.speedBtnActive]}
              onPress={() => terminalStore.setLocale('zh')}
            >
              <Text style={[styles.speedBtnText, (terminalStore.locale || 'zh') === 'zh' && styles.speedBtnTextActive]}>
                [繁體中文]
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.speedBtn, terminalStore.locale === 'en' && styles.speedBtnActive]}
              onPress={() => terminalStore.setLocale('en')}
            >
              <Text style={[styles.speedBtnText, terminalStore.locale === 'en' && styles.speedBtnTextActive]}>
                [English]
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 音效與回饋 */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>[音效與操作回饋]</Text>
          <View style={styles.optionRow}>
            <Text style={styles.optionLabel}>終端蜂鳴音效 (Terminal Beep):</Text>
            <TouchableOpacity
              style={[styles.toggleBtn, soundEnabled && styles.toggleBtnActive]}
              onPress={() => setSoundEnabled(!soundEnabled)}
            >
              <Text style={[styles.toggleBtnText, soundEnabled && styles.toggleBtnTextActive]}>
                {soundEnabled ? '[開啟 (ON)]' : '[關閉 (OFF)]'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 文字與滾動速度 */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>[委託與戰鬥日誌速度]</Text>
          <View style={styles.speedRow}>
            {(['fast', 'normal', 'slow'] as const).map(spd => (
              <TouchableOpacity
                key={spd}
                style={[styles.speedBtn, logSpeed === spd && styles.speedBtnActive]}
                onPress={() => setLogSpeed(spd)}
              >
                <Text style={[styles.speedBtnText, logSpeed === spd && styles.speedBtnTextActive]}>
                  {spd === 'fast' ? '[極速 2x]' : spd === 'normal' ? '[標準 1x]' : '[詳細 0.5x]'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 戰鬥技能觸發門檻模式 */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>[戰鬥技能門檻設定模式]</Text>
          <Text style={styles.infoText}>
            簡單模式提供預設固定條件標籤與數值調整；進階模式提供全域3組自訂公式編輯與槽位綁定。
          </Text>
          <View style={styles.speedRow}>
            <TouchableOpacity
              style={[styles.speedBtn, terminalStore.skillThresholdMode === 'simple' && styles.speedBtnActive]}
              onPress={() => terminalStore.setSkillThresholdMode('simple')}
            >
              <Text style={[styles.speedBtnText, terminalStore.skillThresholdMode === 'simple' && styles.speedBtnTextActive]}>
                [簡單模式]
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.speedBtn, terminalStore.skillThresholdMode === 'advanced' && styles.speedBtnActive]}
              onPress={() => terminalStore.setSkillThresholdMode('advanced')}
            >
              <Text style={[styles.speedBtnText, terminalStore.skillThresholdMode === 'advanced' && styles.speedBtnTextActive]}>
                [進階公式模式]
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 系統核心資訊 */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>[核心引擎版本資訊]</Text>
          <Text style={styles.infoText}>• TAGAZE Core Engine: v1.2.0-Alpha</Text>
          <Text style={styles.infoText}>• Architecture: Deep Modular 3-Tier Domain</Text>
          <Text style={styles.infoText}>• Zero-Emoji Standard: Enforced (100% ASCII)</Text>
          <Text style={styles.infoText}>• Ubiquitous Spec: CONTEXT.md Section I ~ XII</Text>
        </View>

        {/* 帳號登出 */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>[帳號與連線管理]</Text>
          <Text style={styles.infoText}>登出當前帳號並返回伺服器登入首頁。</Text>
          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={() => terminalStore.logout()}
          >
            <Text style={styles.logoutBtnText}>[ 登出 ]</Text>
          </TouchableOpacity>
        </View>

        {/* 帳號與重設操作 */}
        {!terminalStore.isReadOnlySpectator && (
          <View style={[styles.sectionCard, styles.dangerSection]}>
            <Text style={styles.dangerTitle}>[存檔與危險區域]</Text>
            <Text style={styles.dangerNotice}>
              重置當前角色將清空等級、裝備、技能與劇情進度並返回第零節。
            </Text>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetBtnText}>[重置角色與世界存檔 (Reset Game)]</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingBottom: 24,
  },
  headerTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 14,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textSecondary,
    marginBottom: 12,
  },
  setupList: {
    flex: 1,
  },
  sectionCard: {
    backgroundColor: '#090f0c',
    borderColor: '#183022',
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
  },
  sectionTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  toggleBtn: {
    borderColor: '#225533',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  toggleBtnActive: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#003820',
  },
  toggleBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
  },
  toggleBtnTextActive: {
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  speedRow: {
    flexDirection: 'row',
    gap: 8,
  },
  speedBtn: {
    borderColor: '#225533',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flex: 1,
    alignItems: 'center',
  },
  speedBtnActive: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#003820',
  },
  speedBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
  },
  speedBtnTextActive: {
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  infoText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#88bb99',
    marginBottom: 3,
  },
  dangerSection: {
    borderColor: '#552222',
    backgroundColor: '#140808',
  },
  dangerTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#ff6666',
    fontWeight: 'bold',
    marginBottom: 6,
  },
  dangerNotice: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#cc8888',
    marginBottom: 10,
  },
  resetBtn: {
    backgroundColor: '#330000',
    borderColor: '#ff4444',
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  resetBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#ff4444',
    fontWeight: 'bold',
  },
  logoutBtn: {
    backgroundColor: '#0a1a12',
    borderColor: TERMINAL_COLORS.primary,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
    marginTop: 6,
  },
  logoutBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
});
