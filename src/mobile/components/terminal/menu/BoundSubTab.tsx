import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore, MasterFriend } from '../../../store/terminalStore';
import type { PartyPosition } from '../../../../domain/mission/types';

const POSITIONS: Array<{ key: PartyPosition; label: string }> = [
  { key: 'vanguard', label: '前鋒' },
  { key: 'guerrilla', label: '游擊' },
  { key: 'aider', label: '輔助' },
  { key: 'rearguard', label: '後衛' },
];

export const BoundSubTab: React.FC = () => {
  const friends = terminalStore.dbFriends;
  const invitedFriends = terminalStore.invitedFriends;
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<PartyPosition>('guerrilla');

  const selectedFriend = friends.find(f => f.id === selectedFriendId);

  const handleInvite = (friend: MasterFriend) => {
    terminalStore.inviteFriendToParty(friend, selectedPosition);
  };

  const handleRemove = (friendId: string) => {
    terminalStore.removeFriendFromParty(friendId);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>=== 社交 ===</Text>
      <Text style={styles.subTitle}>在此檢視已結識之模擬好友夥伴，並可指派任務崗位邀請加入隊伍。</Text>

      {/* 已入隊夥伴預覽列 */}
      {invitedFriends.length > 0 && (
        <View style={styles.invitedBox}>
          <Text style={styles.invitedTitle}>[當前隊伍已邀請夥伴 ({invitedFriends.length})]</Text>
          {invitedFriends.map(inv => (
            <View key={inv.friendId} style={styles.invitedRow}>
              <Text style={styles.invitedText}>
                • {inv.name} (Lv.{inv.level} {inv.role}) - 崗位: [{inv.position}]
              </Text>
              <TouchableOpacity
                style={styles.removeBtn}
                onPress={() => handleRemove(inv.friendId)}
              >
                <Text style={styles.removeBtnText}>[移除]</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      {/* 好友卡片清單 */}
      <ScrollView style={styles.friendsList}>
        {friends.map(fr => {
          const isInvited = invitedFriends.some(inv => inv.friendId === fr.id);
          const isSelected = selectedFriendId === fr.id;

          return (
            <TouchableOpacity
              key={fr.id}
              style={[
                styles.friendCard,
                isSelected && styles.friendCardSelected,
                isInvited && styles.friendCardInvited
              ]}
              onPress={() => setSelectedFriendId(isSelected ? null : fr.id)}
            >
              <View style={styles.cardHeader}>
                <View style={styles.avatarBox}>
                  <Text style={styles.avatarText}>{fr.avatarInitials}</Text>
                </View>
                <View style={styles.nameBox}>
                  <Text style={styles.friendName}>
                    {fr.name} <Text style={styles.friendLevel}>Lv.{fr.level} [{fr.role}]</Text>
                    {fr.friendType === 'COMPANION' && <Text style={styles.mockBadge}> [同伴]</Text>}
                  </Text>
                  <Text style={styles.friendRace}>
                    種族: {fr.race} | 出身: {fr.origin} | 羈絆: Lv.{fr.bondLevel} ({fr.bondExp}%)
                  </Text>
                </View>
                {isInvited && (
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusBadgeText}>[已在隊伍中]</Text>
                  </View>
                )}
              </View>

              <Text style={styles.greetingText}>{fr.greeting}</Text>

              {/* 展開詳情 */}
              {isSelected && (
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>
                    六維屬性: STR {fr.stats.str} | DEX {fr.stats.dex} | INT {fr.stats.int} | VIT {fr.stats.vit} | SPR {fr.stats.spr} | LUK {fr.stats.luk}
                  </Text>
                  <Text style={styles.detailLabel}>
                    偏好崗位: {fr.preferredPositions.join(', ')}
                  </Text>

                  {/* 崗位選擇與邀請按鈕 */}
                  <View style={styles.actionRow}>
                    <Text style={styles.posSelectLabel}>指派崗位:</Text>
                    <View style={styles.posBtnGroup}>
                      {POSITIONS.map(p => (
                        <TouchableOpacity
                          key={p.key}
                          style={[
                            styles.posBtn,
                            selectedPosition === p.key && styles.posBtnActive
                          ]}
                          onPress={() => setSelectedPosition(p.key)}
                        >
                          <Text
                            style={[
                              styles.posBtnText,
                              selectedPosition === p.key && styles.posBtnTextActive
                            ]}
                          >
                            [{p.label}]
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>

                    <TouchableOpacity
                      style={styles.inviteBtn}
                      onPress={() => handleInvite(fr)}
                    >
                      <Text style={styles.inviteBtnText}>
                        {isInvited ? '[調整崗位]' : '[邀請入隊]'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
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
  invitedBox: {
    backgroundColor: '#002b20',
    borderColor: TERMINAL_COLORS.primary,
    borderWidth: 1,
    padding: 8,
    marginBottom: 12,
  },
  invitedTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  invitedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 2,
  },
  invitedText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  removeBtn: {
    borderColor: '#ff4444',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  removeBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#ff4444',
  },
  friendsList: {
    flex: 1,
  },
  friendCard: {
    backgroundColor: '#0a100d',
    borderColor: '#1a3322',
    borderWidth: 1,
    padding: 10,
    marginBottom: 8,
  },
  friendCardSelected: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#0f1f17',
  },
  friendCardInvited: {
    borderColor: '#336644',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  avatarBox: {
    width: 32,
    height: 32,
    backgroundColor: '#1a3a2a',
    borderColor: TERMINAL_COLORS.primary,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  avatarText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 14,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  nameBox: {
    flex: 1,
  },
  friendName: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 13,
    color: TERMINAL_COLORS.textPrimary,
    fontWeight: 'bold',
  },
  friendLevel: {
    fontSize: 11,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'normal',
  },
  mockBadge: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#ffbb33',
  },
  friendRace: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
    marginTop: 2,
  },
  statusBadge: {
    borderColor: TERMINAL_COLORS.primary,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusBadgeText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: TERMINAL_COLORS.primary,
  },
  greetingText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#88bb99',
    fontStyle: 'italic',
  },
  detailBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopColor: '#1a3322',
    borderTopWidth: 1,
  },
  detailLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
    marginBottom: 4,
  },
  actionRow: {
    marginTop: 8,
  },
  posSelectLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.primary,
    marginBottom: 4,
  },
  posBtnGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginBottom: 8,
  },
  posBtn: {
    borderColor: '#225533',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  posBtnActive: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#004422',
  },
  posBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
  },
  posBtnTextActive: {
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  inviteBtn: {
    backgroundColor: '#003318',
    borderColor: TERMINAL_COLORS.primary,
    borderWidth: 1,
    paddingVertical: 6,
    alignItems: 'center',
  },
  inviteBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
});
