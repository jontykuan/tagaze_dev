import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore, UserMailRecord } from '../../../store/terminalStore';
import { findMasterItem } from '../../../../data/items';

export const MailSubTab: React.FC = () => {
  const [mails, setMails] = useState<UserMailRecord[]>([]);
  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);
  const [claimedMap, setClaimedMap] = useState<Record<string, boolean>>({});
  const isReadOnly = terminalStore.isReadOnlySpectator;

  useEffect(() => {
    loadMails();
  }, []);

  const loadMails = async () => {
    const list = await terminalStore.getMailsForCurrentCharacter();
    setMails([...list]);
  };

  const handleSelect = (mail: UserMailRecord) => {
    setSelectedMailId(selectedMailId === mail.id ? null : mail.id);
  };

  const handleClaim = async (mail: UserMailRecord) => {
    const res = await terminalStore.claimMailReward(mail.mailId);
    if (res.success) {
      setClaimedMap(prev => ({ ...prev, [mail.mailId]: true }));
      await loadMails();
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>=== 信件 ===</Text>
      <Text style={styles.subTitle}>收發來自冒險者公會、城鎮貴族與神祕委託人之信件與附贈物資。</Text>

      <ScrollView style={styles.mailList}>
        {mails.map(m => {
          const isSelected = selectedMailId === m.id;
          const isClaimed = m.isClaimed || claimedMap[m.mailId];
          const isSystem = m.mail.category === 'SYSTEM';
          const subjectText = m.mail.subject || m.mail.title;
          const recipientText = m.mail.recipient || '冒險者';
          const singleAttachmentId = m.mail.attachedItemId || m.mail.rewardItemIds[0];
          const attachmentItem = singleAttachmentId ? findMasterItem(singleAttachmentId) : undefined;
          const hasAttachment = m.mail.rewardSilver > 0 || Boolean(singleAttachmentId);

          return (
            <View
              key={m.id}
              style={[
                styles.mailCard,
                isSelected && styles.mailCardSelected,
                !m.isRead && styles.mailCardUnread
              ]}
            >
              <TouchableOpacity
                style={styles.cardHeader}
                onPress={() => handleSelect(m)}
              >
                <View style={styles.titleRow}>
                  <Text style={styles.senderText}>[{m.mail.sender}]</Text>
                  <Text style={styles.mailTitle}>{subjectText}</Text>
                  {isSystem && <Text style={styles.unreadBadge}>[系統保存]</Text>}
                  {!m.isRead && !isClaimed && <Text style={styles.unreadBadge}>[NEW]</Text>}
                  {isClaimed && <Text style={styles.claimBtnTextDisabled}>[已領]</Text>}
                </View>
              </TouchableOpacity>

              {/* 展開信件內容 */}
              {isSelected && (
                <View style={styles.mailBodyBox}>
                  <Text style={styles.rewardText}>主旨: {subjectText}</Text>
                  <Text style={styles.rewardText}>寄件人: {m.mail.sender}</Text>
                  <Text style={styles.rewardText}>收件人: {recipientText}</Text>
                  <Text style={styles.mailContent}>{m.mail.content}</Text>

                  {/* 附件與領取按鈕 */}
                  {hasAttachment && (
                    <View style={styles.attachmentBox}>
                      <Text style={styles.attachmentLabel}>[信件隨附獎勵]:</Text>
                      {m.mail.rewardSilver > 0 && (
                        <Text style={styles.rewardText}>* 銀幣: +{Math.min(10000, m.mail.rewardSilver)}</Text>
                      )}
                      {singleAttachmentId && (
                        <Text style={styles.rewardText}>
                          * 道具: [{attachmentItem ? attachmentItem.name : singleAttachmentId}]
                        </Text>
                      )}

                      {isReadOnly ? (
                        isClaimed ? (
                          <Text style={styles.claimBtnTextDisabled}>[附件已領取]</Text>
                        ) : null
                      ) : (
                        <TouchableOpacity
                          style={[styles.claimBtn, isClaimed && styles.claimBtnDisabled]}
                          disabled={isClaimed}
                          onPress={() => handleClaim(m)}
                        >
                          <Text style={[styles.claimBtnText, isClaimed && styles.claimBtnTextDisabled]}>
                            {isClaimed ? '[附件已領取]' : '[一鍵領取附件]'}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              )}
            </View>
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
  mailList: {
    flex: 1,
  },
  mailCard: {
    backgroundColor: '#090f0c',
    borderColor: '#183022',
    borderWidth: 1,
    padding: 10,
    marginBottom: 8,
  },
  mailCardSelected: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#0e1e16',
  },
  mailCardUnread: {
    borderLeftColor: '#33ff88',
    borderLeftWidth: 3,
  },
  cardHeader: {},
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  senderText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#55aa77',
    marginRight: 6,
  },
  mailTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    fontWeight: 'bold',
    flex: 1,
  },
  unreadBadge: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: '#ffdd44',
    fontWeight: 'bold',
  },
  mailBodyBox: {
    marginTop: 8,
    paddingTop: 8,
    borderTopColor: '#183022',
    borderTopWidth: 1,
  },
  mailContent: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#aaccbb',
    lineHeight: 18,
    marginBottom: 10,
  },
  attachmentBox: {
    backgroundColor: '#002616',
    borderColor: '#225533',
    borderWidth: 1,
    padding: 8,
  },
  attachmentLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  rewardText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 2,
  },
  claimBtn: {
    marginTop: 8,
    backgroundColor: '#004422',
    borderColor: TERMINAL_COLORS.primary,
    borderWidth: 1,
    paddingVertical: 6,
    alignItems: 'center',
  },
  claimBtnDisabled: {
    backgroundColor: '#112218',
    borderColor: '#334438',
  },
  claimBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  claimBtnTextDisabled: {
    color: '#66776e',
  },
});
