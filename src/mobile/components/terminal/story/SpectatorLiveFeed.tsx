import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import type { SpectatorFeedSnapshot } from '../../../store/terminalStore';
import { SEEDED_FACILITIES } from '../../../../data/facilitiesAndNpcs';

export interface SpectatorLiveFeedProps {
  feed: SpectatorFeedSnapshot | null;
  loading?: boolean;
  onRefresh?: () => void;
}

const ROLE_LABELS: Record<string, string> = {
  vanguard: '前鋒',
  guerrilla: '游擊',
  aider: '輔助',
  rearguard: '後衛',
  scout: '游擊',
  support: '輔助'
};

function resolveFacilityName(facilityId: string | null): string | null {
  if (!facilityId) return null;
  const fac = SEEDED_FACILITIES.find((f) => f.id === facilityId || f.legacyId === facilityId);
  return fac ? fac.name : facilityId;
}

function formatRoleLabel(role: string): string {
  return ROLE_LABELS[role] ?? role;
}

export const SpectatorLiveFeed: React.FC<SpectatorLiveFeedProps> = ({
  feed,
  loading = false,
  onRefresh
}) => {
  if (!feed || !feed.character) {
    return null;
  }

  const ch = feed.character;
  const facilityName = resolveFacilityName(ch.currentFacilityId);
  const locationLabel = facilityName ? `${ch.currentRegion} / ${facilityName}` : ch.currentRegion;
  const activities = (feed.recentActivity ?? []).slice(0, 10);
  const missionLogs = feed.activeMission?.latestLogs ?? [];

  return (
    <View style={styles.wrapper}>
      <View style={styles.statusCard}>
        <View style={styles.headerRow}>
          <Text style={styles.titleText}>
            {`[即時觀戰] ${ch.name} | Lv.${ch.level} | 銀幣 ${ch.silver}`}
          </Text>
          {onRefresh && (
            <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
              <Text style={styles.refreshBtnText}>{loading ? '[更新中]' : '[重新整理]'}</Text>
            </TouchableOpacity>
          )}
        </View>
        <Text style={styles.metaText}>{`位置：${locationLabel}`}</Text>
        {feed.activeMission ? (
          <Text style={styles.missionText}>
            {`[委託進行中] ${feed.activeMission.destination} | Tick ${feed.activeMission.currentTick}/${feed.activeMission.maxTicks}`}
          </Text>
        ) : feed.activeParty ? (
          <Text style={styles.partyText}>
            {`[隊伍] ${feed.activeParty.destination} | 崗位：${formatRoleLabel(feed.activeParty.role)} (${feed.activeParty.memberCount}/${feed.activeParty.maxMembers})`}
          </Text>
        ) : (
          <Text style={styles.idleText}>[狀態] 城鎮自由行動中</Text>
        )}
      </View>

      <View style={styles.sectionCard}>
        <Text style={styles.sectionHeader}>[繆斯獨白 / 筆記]</Text>
        <Text style={feed.museNotes ? styles.notesText : styles.placeholderText}>
          {feed.museNotes || '（尚無獨白筆記）'}
        </Text>
      </View>

      {feed.questSummary && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>[主支線進度]</Text>
          <Text style={styles.feedText}>
            {`主線：${feed.questSummary.mainQuest.currentActTitle} (${feed.questSummary.mainQuest.completedCount}/${feed.questSummary.mainQuest.totalActs})`}
          </Text>
          <Text style={styles.metaText}>
            {`支線：已完成 ${feed.questSummary.sideQuests.completedCount} | 進行中 ${feed.questSummary.sideQuests.active.length}`}
          </Text>
          {feed.questSummary.mainQuest.majorChoices.slice(-3).map((mc, idx) => (
            <Text key={`mc-${idx}`} style={styles.metaText}>
              {`- 關鍵選擇 (${mc.actId})：${mc.choice}`}
            </Text>
          ))}
        </View>
      )}

      {feed.lastMissionReport && (
        <View style={styles.sectionCard}>
          <Text style={styles.sectionHeader}>[最近委託戰報]</Text>
          <Text style={styles.metaText}>
            {`${feed.lastMissionReport.destination} (${feed.lastMissionReport.status})`}
          </Text>
          {feed.lastMissionReport.settlementMetrics?.summaryNote ? (
            <Text style={styles.missionText}>
              {feed.lastMissionReport.settlementMetrics.summaryNote}
            </Text>
          ) : null}
          {feed.lastMissionReport.settlementLines.map((line, idx) => (
            <Text key={`sline-${idx}`} style={styles.feedText}>
              {`- ${line}`}
            </Text>
          ))}
        </View>
      )}

      <View style={styles.sectionCard}>
        <Text style={styles.sectionHeader}>[即時動態]</Text>
        {missionLogs.map((log, idx) => (
          <Text key={`mlog-${idx}`} style={styles.missionLogText}>
            {`* ${log}`}
          </Text>
        ))}
        {activities.length === 0 && missionLogs.length === 0 ? (
          <Text style={styles.placeholderText}>（尚無近期行動紀錄）</Text>
        ) : (
          activities.map((item, idx) => (
            <Text key={`act-${idx}`} style={item.isError ? styles.errorFeedText : styles.feedText}>
              {item.isError ? `- [異常] ${item.summary}` : `- ${item.summary}`}
            </Text>
          ))
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 10,
    gap: 8
  },
  statusCard: {
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderHighlight,
    padding: 10
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4
  },
  titleText: {
    color: TERMINAL_COLORS.yellow,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 13,
    flexShrink: 1
  },
  refreshBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border
  },
  refreshBtnText: {
    color: TERMINAL_COLORS.green,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11
  },
  metaText: {
    color: TERMINAL_COLORS.textSecondary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    marginBottom: 2
  },
  missionText: {
    color: TERMINAL_COLORS.green,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12
  },
  partyText: {
    color: TERMINAL_COLORS.cyan,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12
  },
  idleText: {
    color: TERMINAL_COLORS.textSecondary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12
  },
  sectionCard: {
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    padding: 10
  },
  sectionHeader: {
    color: TERMINAL_COLORS.amber,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    marginBottom: 4
  },
  notesText: {
    color: TERMINAL_COLORS.textPrimary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    lineHeight: 18
  },
  placeholderText: {
    color: TERMINAL_COLORS.textDim,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12
  },
  missionLogText: {
    color: TERMINAL_COLORS.green,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    lineHeight: 17
  },
  feedText: {
    color: TERMINAL_COLORS.textPrimary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    lineHeight: 18
  },
  errorFeedText: {
    color: TERMINAL_COLORS.red,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    lineHeight: 18
  }
});
