import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import type { MasterCommission as Commission } from '../../../../data/commissions';
import { injectCompanionToLobbySlot } from '../../../../domain/social/companionSnapshotInjector';
import { isCompanionInvitable } from '../../../../domain/social/companionJourneyGate';
import { PartyPosition } from '../../../../domain/mission/types';
import { terminalStore } from '../../../store/terminalStore';
import { PartyValidationEngine } from '../../../../domain/party/partyValidationEngine';
import { NpcPartyCoachingEngine } from '../../../../domain/party/npcPartyCoachingEngine';
import { SEEDED_NPCS, findMasterNpc, findCombatNpcPrototype } from '../../../../data';

export interface LobbyMemberState {
  id: string;
  name: string;
  role: string;
  isPlayer: boolean;
  isNpc: boolean;
  position: PartyPosition;
  phaseActions: Record<1 | 2 | 3, string[]>;
  avatarId?: string;
  level?: number;
}

export interface PartyLobbyStageProps {
  currentCommission?: Commission;
  isPostTutorial?: boolean;
  positionsQuota?: Record<PartyPosition, number>;
  initialMembers?: LobbyMemberState[];
  onStartCommission?: (configuredActions?: Record<number, string[]>, playerPos?: PartyPosition) => void;
  onLeaveParty?: () => void;
}

const POSITION_LABELS: Record<PartyPosition, string> = {
  vanguard: '前鋒',
  guerrilla: '游擊',
  aider: '輔助',
  rearguard: '後衛'
};

const ALL_POSITIONS: PartyPosition[] = ['vanguard', 'guerrilla', 'aider', 'rearguard'];
const ALL_ACTION_TYPES = ['支援', '偵查', '應對', '作業'] as const;

export const PartyLobbyStage: React.FC<PartyLobbyStageProps> = ({
  currentCommission,
  isPostTutorial = false,
  positionsQuota,
  initialMembers,
  onStartCommission = () => {},
  onLeaveParty = () => {}
}) => {
  const safeCommission = currentCommission || terminalStore.availableCommissions[0] || {
    id: 'CM40001',
    title: '緊急緊急！希魯魯大救援！',
    recommendedMembers: 2
  };
  const safePositionsQuota = positionsQuota || { vanguard: 1, aider: 1, guerrilla: 0, rearguard: 0 };
  const partyRole = terminalStore.partyRole;

  const [members, setMembers] = useState<LobbyMemberState[]>(() => {
    if (initialMembers && initialMembers.length > 0) {
      return initialMembers;
    }
    const list: LobbyMemberState[] = [
      {
        id: 'player',
        name: terminalStore.character.name || '冒險者',
        role: partyRole === 'captain' ? '隊長' : '隊員',
        isPlayer: true,
        isNpc: false,
        position: 'vanguard',
        phaseActions: { 1: ['搜索'], 2: ['戰鬥'], 3: ['搜索'] },
        level: terminalStore.character.level || 1
      }
    ];

    // Dynamic story companion loading from storyInjection
    const requiredNpcIds = safeCommission.storyInjection?.requiredNpcIds || (safeCommission.id === 'CM40001' ? ['NP50010'] : []);
    for (const npcId of requiredNpcIds) {
      const npcDef = findMasterNpc(npcId) || findCombatNpcPrototype(npcId);
      if (npcDef) {
        list.push({
          id: npcDef.id,
          name: npcDef.name,
          role: npcDef.role || '隨行隊友',
          isPlayer: false,
          isNpc: true,
          position: 'aider',
          phaseActions: { 1: ['搜索'], 2: ['作業'], 3: ['支援'] },
          level: (npcDef as any).level || 2
        });
      }
    }
    return list;
  });

  const [activeEditingPhase, setActiveEditingPhase] = useState<{ memberId: string; phase: 1 | 2 | 3 } | null>(null);
  const [activeEditingPosMemberId, setActiveEditingPosMemberId] = useState<string | null>(null);

  const updateMemberPosition = (memberId: string, newPos: PartyPosition) => {
    setMembers(prev => prev.map(m => m.id === memberId ? { ...m, position: newPos } : m));
    setActiveEditingPosMemberId(null);
  };

  const togglePhaseAction = (memberId: string, phase: 1 | 2 | 3, action: string, pos: PartyPosition) => {
    const allowed = PartyValidationEngine.getAllowedActions(phase, pos);
    if (!allowed.includes(action)) return;

    setMembers(prev => prev.map(m => {
      if (m.id !== memberId) return m;
      const current = m.phaseActions[phase] || [];
      const exists = current.includes(action);
      let next: string[];
      if (exists) {
        next = current.filter(a => a !== action);
        if (next.length === 0) next = [action];
      } else {
        next = [...current, action];
      }
      return {
        ...m,
        phaseActions: {
          ...m.phaseActions,
          [phase]: next
        }
      };
    }));
  };

  const isStoryCommission = Boolean(safeCommission.storyInjection || safeCommission.isOneTimeStory);

  const validationResult = PartyValidationEngine.evaluate({
    commissionId: safeCommission.id,
    isStoryCommission,
    totalRecommendedMembers: safeCommission.recommendedMembers || 2,
    positionsQuota: safePositionsQuota,
    members: members.map(m => ({
      id: m.id,
      name: m.name,
      position: m.position,
      phaseActions: m.phaseActions
    }))
  });

  const playerMember = members.find(m => m.isPlayer) || members[0];
  const npcMembers = members.filter(m => m.isNpc);

  const npcPosMap: Record<string, PartyPosition> = {};
  const npcPhaseActionsMap: Record<string, Record<number, string[]>> = {};
  for (const npc of npcMembers) {
    npcPosMap[npc.name] = npc.position;
    npcPhaseActionsMap[npc.name] = npc.phaseActions;
  }

  const coaching = isStoryCommission && playerMember ? NpcPartyCoachingEngine.evaluate({
    commissionId: safeCommission.id,
    playerPos: playerMember.position,
    playerPhaseActions: playerMember.phaseActions,
    npcPosMap,
    npcPhaseActionsMap
  }) : null;

  const lastCoachedMsgRef = React.useRef<string>('');

  React.useEffect(() => {
    terminalStore.setActiveIrcChannel('party');
  }, []);

  React.useEffect(() => {
    if (coaching && coaching.speakerName && coaching.message && coaching.message !== lastCoachedMsgRef.current) {
      lastCoachedMsgRef.current = coaching.message;
      terminalStore.sendNpcChatMessage('party', coaching.speakerName, coaching.message);
    }
  }, [coaching?.message, coaching?.speakerName]);

  const renderMemberCard = (
    member: LobbyMemberState,
    orderIdx: number
  ) => {
    const isEditingThisMember = activeEditingPhase?.memberId === member.id;
    const isEditingPos = activeEditingPosMemberId === member.id;
    const selectedActions = member.phaseActions;

    return (
      <View key={member.id} style={styles.memberCard}>
        <View style={styles.memberTopRow}>
          <Text style={styles.memberName}>
            #{orderIdx} [{member.name}] (Lv.{member.level ?? 1})
          </Text>
          <TouchableOpacity
            style={styles.posTagBtn}
            onPress={() => {
              setActiveEditingPosMemberId(isEditingPos ? null : member.id);
              setActiveEditingPhase(null);
            }}
          >
            <Text style={styles.posTagText}>[崗位：{POSITION_LABELS[member.position]} ▼]</Text>
          </TouchableOpacity>
        </View>

        {isEditingPos && (
          <View style={styles.posSelectDrawer}>
            <Text style={styles.drawerPrompt}>請選擇崗位：</Text>
            <View style={styles.posChoiceRow}>
              {ALL_POSITIONS.map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[styles.posChoiceChip, p === member.position && styles.posChoiceChipActive]}
                  onPress={() => updateMemberPosition(member.id, p)}
                >
                  <Text style={[styles.posChoiceChipText, p === member.position && styles.posChoiceChipTextActive]}>
                    {POSITION_LABELS[p]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        <View style={styles.phaseChipsRow}>
          {([
            { phase: 1 as const, name: '移動' },
            { phase: 2 as const, name: '任務' },
            { phase: 3 as const, name: '移動' }
          ]).map(({ phase, name: phaseName }, idx) => {
            const isThisPhaseActive = isEditingThisMember && activeEditingPhase?.phase === phase;
            const allowed = PartyValidationEngine.getAllowedActions(phase, member.position);
            const chosen = selectedActions[phase] || [];
            const hasInvalidAction = chosen.some(a => !allowed.includes(a));
            const actionSummary = chosen.join('/') || '無';

            return (
              <React.Fragment key={phase}>
                {idx > 0 && <Text style={styles.phaseHyphen}>-</Text>}
                <TouchableOpacity
                  style={[
                    styles.phaseChipBtn,
                    isThisPhaseActive && styles.phaseChipBtnActive,
                    hasInvalidAction && styles.posTagBtnError
                  ]}
                  onPress={() => {
                    if (isThisPhaseActive) {
                      setActiveEditingPhase(null);
                    } else {
                      setActiveEditingPhase({ memberId: member.id, phase });
                      setActiveEditingPosMemberId(null);
                    }
                  }}
                >
                  <Text
                    style={[
                      styles.phaseChipText,
                      isThisPhaseActive && styles.phaseChipTextActive,
                      hasInvalidAction && styles.posTagTextError
                    ]}
                  >
                    [{phaseName}][{actionSummary}]
                  </Text>
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </View>

        {isEditingThisMember && activeEditingPhase && (() => {
          const currentPhase = activeEditingPhase.phase;
          const allowedInPhase = PartyValidationEngine.getAllowedActions(currentPhase, member.position);
          const currentSelected = selectedActions[currentPhase] || [];

          return (
            <View style={styles.inlinePhaseDrawer}>
              <View style={styles.phaseActionGroup}>
                {ALL_ACTION_TYPES.map(action => {
                  const isAllowed = allowedInPhase.includes(action);
                  const isSelected = currentSelected.includes(action);

                  if (!isAllowed) {
                    return (
                      <View key={action} style={styles.actionChipDisabled}>
                        <Text style={styles.actionChipTextDisabled}>{action}</Text>
                      </View>
                    );
                  }

                  return (
                    <TouchableOpacity
                      key={action}
                      style={[styles.actionChip, isSelected && styles.actionChipActive]}
                      onPress={() => togglePhaseAction(member.id, currentPhase, action, member.position)}
                    >
                      <Text style={[styles.actionChipText, isSelected && styles.actionChipTextActive]}>
                        {action}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })()}
      </View>
    );
  };

  const [departureMode, setDepartureMode] = useState<'captain' | 'response' | 'full' | 'timed'>('captain');
  const [lootContract, setLootContract] = useState<'contribution' | 'equal'>('contribution');

  const isDepartureLocked = Boolean(safeCommission.storyInjection?.lockedDepartureMode);
  const isLootLocked = Boolean(safeCommission.storyInjection?.lockedLootContract);

  return (
    <View style={styles.panelBox}>
      <Text style={styles.sectionHeader}>=== 隊伍 ===</Text>
      <Text style={styles.line}>目標委託：{safeCommission.title}</Text>
      <Text style={styles.line}>你的身分：[{partyRole === 'captain' ? '隊長' : '隊員'}]</Text>

      {/* Team Settings (Departure & Loot Contracts) */}
      <View style={styles.settingsBox}>
        <Text style={styles.settingsHeader}>
          -- 隊伍委託設定 (契約與機制) {isDepartureLocked || isLootLocked ? '【教學鎖定】' : ''} --
        </Text>
        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>出發機制：</Text>
          <View style={styles.chipRow}>
            {[
              { key: 'captain', label: '隊長出發' },
              { key: 'response', label: '響應出發' },
              { key: 'full', label: '滿員出發' },
              { key: 'timed', label: '限時出發' }
            ].map(m => (
              <TouchableOpacity
                key={m.key}
                disabled={partyRole !== 'captain' || isDepartureLocked}
                style={[
                  styles.settingChip,
                  departureMode === m.key && styles.settingChipActive,
                  isDepartureLocked && departureMode !== m.key && { opacity: 0.4 }
                ]}
                onPress={() => setDepartureMode(m.key as any)}
              >
                <Text style={[styles.settingChipText, departureMode === m.key && styles.settingChipTextActive]}>
                  [{m.label}]
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.settingRow}>
          <Text style={styles.settingLabel}>分配契約：</Text>
          <View style={styles.chipRow}>
            {[
              { key: 'contribution', label: '貢獻排序' },
              { key: 'equal', label: '隨機均分' }
            ].map(c => (
              <TouchableOpacity
                key={c.key}
                disabled={partyRole !== 'captain' || isLootLocked}
                style={[
                  styles.settingChip,
                  lootContract === c.key && styles.settingChipActive,
                  isLootLocked && lootContract !== c.key && { opacity: 0.4 }
                ]}
                onPress={() => setLootContract(c.key as any)}
              >
                <Text style={[styles.settingChipText, lootContract === c.key && styles.settingChipTextActive]}>
                  [{c.label}]
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.memberBox}>
        <Text style={styles.memberHeader}>{`-- 當前成員 (${members.length}/8 人) --`}</Text>
        {members.map((member, idx) => renderMemberCard(member, idx + 1))}
      </View>

      <View style={styles.btnRow}>
        {partyRole === 'captain' && (
          <TouchableOpacity
            disabled={!validationResult.canDepart}
            style={[styles.startBtn, !validationResult.canDepart && styles.startBtnDisabled]}
            onPress={() => {
              if (validationResult.canDepart && playerMember) {
                onStartCommission(playerMember.phaseActions, playerMember.position);
              }
            }}
          >
            <Text style={[styles.startBtnText, !validationResult.canDepart && styles.startBtnTextDisabled]}>
              {validationResult.canDepart ? '[出發]' : validationResult.hasQuotaOverflow ? '[崗位設定錯誤]' : '[請調整崗位及行動設定]'}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.leaveBtn} onPress={onLeaveParty}>
          <Text style={styles.leaveBtnText}>[{partyRole === 'captain' ? '解散隊伍' : '離開隊伍'}]</Text>
        </TouchableOpacity>
      </View>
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
  memberBox: {
    marginTop: 8,
    gap: 8,
  },
  settingsBox: {
    marginTop: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: '#0a0d12',
  },
  settingsHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 6,
  },
  settingRow: {
    marginVertical: 4,
  },
  settingLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
    marginBottom: 4,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  settingChip: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    paddingVertical: 3,
    paddingHorizontal: 8,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
  },
  settingChipActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
  },
  settingChipText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  settingChipTextActive: {
    color: TERMINAL_COLORS.accent,
  },
  memberHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 4,
  },
  memberCard: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: TERMINAL_COLORS.bgTertiary,
    padding: 8,
  },
  memberTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  memberName: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  posTagBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.1)',
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  posTagText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  posSelectDrawer: {
    padding: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    marginBottom: 6,
  },
  drawerPrompt: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 4,
  },
  posChoiceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  posChoiceChip: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  posChoiceChipActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.2)',
  },
  posChoiceChipText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  posChoiceChipTextActive: {
    color: TERMINAL_COLORS.accent,
  },
  phaseChipsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  phaseHyphen: {
    color: TERMINAL_COLORS.textDim,
  },
  phaseChipBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    paddingVertical: 3,
    paddingHorizontal: 6,
  },
  phaseChipBtnActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.15)',
  },
  phaseChipText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  phaseChipTextActive: {
    color: TERMINAL_COLORS.accent,
  },
  posTagBtnError: {
    borderColor: '#ff7b72',
    backgroundColor: 'rgba(255, 123, 114, 0.1)',
  },
  posTagTextError: {
    color: '#ff7b72',
  },
  inlinePhaseDrawer: {
    marginTop: 6,
    padding: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
  },
  phaseActionGroup: {
    flexDirection: 'row',
    gap: 6,
  },
  actionChip: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  actionChipActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.2)',
  },
  actionChipText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  actionChipTextActive: {
    color: TERMINAL_COLORS.accent,
  },
  actionChipDisabled: {
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#161b22',
    paddingVertical: 4,
    paddingHorizontal: 8,
    opacity: 0.5,
  },
  actionChipTextDisabled: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#8b949e',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  startBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.2)',
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  startBtnDisabled: {
    borderColor: '#30363d',
    backgroundColor: '#161b22',
  },
  startBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  startBtnTextDisabled: {
    color: '#8b949e',
  },
  leaveBtn: {
    borderWidth: 1,
    borderColor: '#8b949e',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  leaveBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: '#8b949e',
  }
});