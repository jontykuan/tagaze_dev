import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';
import { SEEDED_QUEST_ACTS, MasterQuestAct } from '../../../../server/db/gameData';
import { RaceType, RACE_PROFILES, ORIGIN_PROFILES, ORDERED_ORIGIN_KEYS, initializeCharacter, BackgroundType } from '../../../../domain/character/character';
import { evaluateEventLock } from '../../../../domain/event/eventLock';
import { compileNounTemplate } from '../../../../domain/text/nounCompiler';
import { defaultNounRegistry } from '../../../../data/nounDataAggregator';

interface StoryDialogueCardProps {
  viewingActId: string | null;
  onReturnCurrent: () => void;
}

export const StoryDialogueCard: React.FC<StoryDialogueCardProps> = ({
  viewingActId,
  onReturnCurrent
}) => {
  const [customName, setCustomName] = useState<string>('冒險者');
  const [selectedGender, setSelectedGender] = useState<'male' | 'female' | 'other'>('other');
  const [selectedRaceCandidate, setSelectedRaceCandidate] = useState<RaceType | null>(null);
  const [selectedOriginCandidate, setSelectedOriginCandidate] = useState<BackgroundType | null>(null);
  const [candidateRaceForModal, setCandidateRaceForModal] = useState<RaceType | null>(null);
  const [candidateOriginForModal, setCandidateOriginForModal] = useState<BackgroundType | null>(null);
  const [hasConfirmedName, setHasConfirmedName] = useState<boolean>(false);
  const [hasConfirmedRace, setHasConfirmedRace] = useState<boolean>(false);

  const actsList: MasterQuestAct[] = terminalStore.questActs && terminalStore.questActs.length > 0
    ? terminalStore.questActs
    : SEEDED_QUEST_ACTS;

  const currentActId = terminalStore.currentStoryActId || 'act_10000_00';
  const completedActs = terminalStore.completedActs;

  const activeViewingActId = viewingActId || currentActId;
  const foundAct = actsList.find(a => a.id === activeViewingActId);
  const isAllMainActsCompleted = !foundAct && viewingActId === null;
  const activeAct = foundAct || actsList[0];
  const isActCompleted = completedActs.includes(activeAct.id);
  const isViewingPastCompletedAct = isActCompleted && viewingActId !== null && viewingActId !== currentActId;

  const [pastNodeIndex, setPastNodeIndex] = useState<number>(0);
  const currentNodeIndex = isViewingPastCompletedAct ? pastNodeIndex : terminalStore.currentStoryNodeIndex;

  const nodes = activeAct?.nodes || [];
  const currentNode = nodes[currentNodeIndex] || nodes[0];
  const isLastNode = currentNodeIndex >= nodes.length - 1;

  const eventLockResult = !isViewingPastCompletedAct && !isActCompleted
    ? evaluateEventLock(currentNode?.eventLock, terminalStore.getBlackboardContext())
    : { isLocked: false };

  useEffect(() => {
    if (!isViewingPastCompletedAct && currentNode && (currentNode as any).grantedItems) {
      terminalStore.checkAndGrantCurrentNodeItems();
    }
  }, [currentNode, isViewingPastCompletedAct]);

  // Auto-advance if an eventLock on the current node is already unlocked / satisfied
  useEffect(() => {
    if (!isViewingPastCompletedAct && !isActCompleted && currentNode?.eventLock) {
      const res = evaluateEventLock(currentNode.eventLock, terminalStore.getBlackboardContext());
      if (!res.isLocked) {
        if (isLastNode) {
          terminalStore.completeAct(activeAct.id);
        } else {
          terminalStore.setStoryNodeIndex(currentNodeIndex + 1);
        }
      }
    }
  }, [currentNodeIndex, activeAct.id, isViewingPastCompletedAct, isActCompleted, isLastNode]);

  // Data-Driven nodeType checks: completely decoupled from act ID or node index
  const isInputNameGenderNode = !isViewingPastCompletedAct && currentNode?.nodeType === 'input_name_gender' && !hasConfirmedName;
  const isSelectRaceOriginNode = !isViewingPastCompletedAct && currentNode?.nodeType === 'select_race_origin' && !hasConfirmedRace;
  const isExternalActionLocked = eventLockResult.isLocked;

  const isWaitingChoice = !isViewingPastCompletedAct && (
    isInputNameGenderNode ||
    isSelectRaceOriginNode ||
    (currentNode?.choices && currentNode.choices.length > 0) ||
    isExternalActionLocked
  );

  const handleTapAdvance = () => {
    if (isActCompleted) return;
    if (isWaitingChoice) return;

    if (!isLastNode) {
      if (isViewingPastCompletedAct) {
        setPastNodeIndex(prev => prev + 1);
      } else {
        terminalStore.setStoryNodeIndex(currentNodeIndex + 1);
      }
    } else {
      terminalStore.completeAct(activeAct.id);
    }
  };

  const handleConfirmName = () => {
    terminalStore.setNameAndGender(customName, selectedGender);
    setHasConfirmedName(true);
    terminalStore.setStoryNodeIndex(currentNodeIndex + 1);
  };

  const handleFinalizeCharacterSetup = () => {
    if (!selectedRaceCandidate || !selectedOriginCandidate) return;
    terminalStore.setRaceAndOrigin(selectedRaceCandidate, selectedOriginCandidate);
    setHasConfirmedRace(true);
    terminalStore.setStoryNodeIndex(currentNodeIndex + 1);
  };

  const canAdvance = !isActCompleted && !isWaitingChoice && !isExternalActionLocked;

  if (isAllMainActsCompleted) {
    return (
      <View style={styles.panelBox}>
        <View style={styles.completedNoticeBox}>
          <Text style={styles.completedNoticeText}>[當前主線已結束。]</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.panelBox}>
      {/* Header */}
      <View style={styles.dialogueHeader}>
        <Text style={styles.dialogueTag}>
          [{compileNounTemplate(activeAct.title, defaultNounRegistry).text}] {isViewingPastCompletedAct ? '[回顧]' : `[${currentNodeIndex + 1}/${nodes.length}]`}
        </Text>
        {viewingActId && viewingActId !== currentActId && (
          <TouchableOpacity onPress={onReturnCurrent}>
            <Text style={styles.returnCurrentBtn}>[返回]</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Narrative & Dialogue Content (Clickable box) */}
      <TouchableOpacity
        activeOpacity={canAdvance ? 0.7 : 1}
        style={styles.dialogueClickBox}
        onPress={handleTapAdvance}
      >
        <View style={styles.contentBody}>
          {(() => {
            const isNarrative = !currentNode?.speaker || currentNode.speaker === '劇情旁白' || currentNode.speaker === '旁白';
            const rawSpeaker = currentNode?.speaker === '玩家'
              ? (terminalStore.character?.name || '玩家')
              : (currentNode?.speaker || '');
            const speakerName = compileNounTemplate(rawSpeaker, defaultNounRegistry).text;

            const rawText = currentNode?.text || (currentNode as any)?.dialogue || '（故事展開中……）';
            const compiledText = compileNounTemplate(rawText, defaultNounRegistry).text;
            let displayText = compiledText.trim();

            if (!isNarrative) {
              if (
                (displayText.startsWith('「') && displayText.endsWith('」')) ||
                (displayText.startsWith('"') && displayText.endsWith('"'))
              ) {
                displayText = displayText.slice(1, -1);
              }
            } else {
              if (
                (displayText.startsWith('【') && displayText.endsWith('】')) ||
                (displayText.startsWith('「') && displayText.endsWith('」'))
              ) {
                displayText = displayText.slice(1, -1);
              }
            }

            return (
              <>
                {!isNarrative && speakerName ? (
                  <Text style={styles.speakerTitle}>[{speakerName}]：</Text>
                ) : null}

                <Text style={styles.dialogueText}>
                  {displayText}
                </Text>

                {(currentNode as any)?.narrative ? (
                  <Text style={styles.narrativeText}>{compileNounTemplate((currentNode as any).narrative, defaultNounRegistry).text}</Text>
                ) : null}
              </>
            );
          })()}
        </View>

        {/* Bottom-right small indicator only when can advance */}
        {canAdvance && (
          <View style={styles.bottomArrowRow}>
            <Text style={styles.bottomArrow}>▼</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Interactive Node: Enter Name & Gender */}
      {isInputNameGenderNode && (
        <View style={styles.wizardBox}>
          <Text style={styles.wizardPrompt}>請輸入角色名稱與性別：</Text>
          <View style={styles.genderRow}>
            {(['male', 'female', 'other'] as const).map(g => (
              <TouchableOpacity
                key={g}
                style={[styles.genderChip, selectedGender === g && styles.genderChipActive]}
                onPress={() => setSelectedGender(g)}
              >
                <Text style={[styles.genderChipText, selectedGender === g && styles.genderChipTextActive]}>
                  {g === 'male' ? '[男性]' : g === 'female' ? '[女性]' : '[其他/未指定]'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.nameInput}
            value={customName}
            onChangeText={setCustomName}
            placeholder="請輸入角色名稱..."
            placeholderTextColor={TERMINAL_COLORS.textDim}
          />
          <TouchableOpacity style={styles.confirmWizardBtn} onPress={handleConfirmName}>
            <Text style={styles.confirmWizardBtnText}>[確認身分]</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Interactive Node: Select Race & Origin */}
      {isSelectRaceOriginNode && (
        <View style={styles.wizardBox}>
          {/* Phase 1: Select Race */}
          {!selectedRaceCandidate && (
            <>
              <Text style={styles.wizardPrompt}>請選擇誕生種族：</Text>
              <View style={styles.raceListGrid}>
                {(Object.keys(RACE_PROFILES) as RaceType[]).map((raceKey, idx) => {
                  const prof = RACE_PROFILES[raceKey];

                  return (
                    <TouchableOpacity
                      key={raceKey}
                      style={styles.raceOptionBtn}
                      onPress={() => setCandidateRaceForModal(raceKey)}
                    >
                      <Text style={styles.raceOptionText}>
                        {idx + 1}. [{prof.name}]
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Race Modal */}
              {candidateRaceForModal && (
                <View style={styles.raceModalDrawer}>
                  <Text style={styles.raceModalHeader}>
                    -- 種族簡介：[{RACE_PROFILES[candidateRaceForModal].name}] --
                  </Text>
                  <Text style={styles.raceModalDesc}>
                    {RACE_PROFILES[candidateRaceForModal].description}
                  </Text>

                  <View style={styles.raceModalBtnRow}>
                    <TouchableOpacity
                      style={styles.raceConfirmBtn}
                      onPress={() => {
                        setSelectedRaceCandidate(candidateRaceForModal);
                        setCandidateRaceForModal(null);
                      }}
                    >
                      <Text style={styles.raceConfirmBtnText}>[確認此種族]</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.raceCancelBtn}
                      onPress={() => setCandidateRaceForModal(null)}
                    >
                      <Text style={styles.raceCancelBtnText}>[再想想]</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </>
          )}

          {/* Phase 2: Select Origin (Ordered: 貴族 -> 平民 -> 流民) */}
          {selectedRaceCandidate && !selectedOriginCandidate && (
            <View style={styles.originSection}>
              <View style={styles.selectionStatusRow}>
                <Text style={styles.wizardPrompt}>已選種族：[{RACE_PROFILES[selectedRaceCandidate].name}]</Text>
                <TouchableOpacity onPress={() => setSelectedRaceCandidate(null)}>
                  <Text style={styles.repickTextBtn}>[重選種族]</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.wizardPrompt, { marginTop: 6 }]}>請選擇出身背景：</Text>
              <View style={styles.raceListGrid}>
                {ORDERED_ORIGIN_KEYS.map((originKey, idx) => {
                  const prof = ORIGIN_PROFILES[originKey];
                  return (
                    <TouchableOpacity
                      key={originKey}
                      style={styles.raceOptionBtn}
                      onPress={() => setCandidateOriginForModal(originKey)}
                    >
                      <Text style={styles.raceOptionText}>
                        {idx + 1}. [{prof.name}]
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Origin Modal */}
              {candidateOriginForModal && (
                <View style={styles.raceModalDrawer}>
                  <Text style={styles.raceModalHeader}>
                    -- 出身簡介：[{ORIGIN_PROFILES[candidateOriginForModal].name}] --
                  </Text>
                  <Text style={styles.raceModalDesc}>
                    {ORIGIN_PROFILES[candidateOriginForModal].openingNarrative}
                  </Text>

                  <View style={styles.raceModalBtnRow}>
                    <TouchableOpacity
                      style={styles.raceConfirmBtn}
                      onPress={() => {
                        setSelectedOriginCandidate(candidateOriginForModal);
                        setCandidateOriginForModal(null);
                      }}
                    >
                      <Text style={styles.raceConfirmBtnText}>[我以此為生]</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.raceCancelBtn}
                      onPress={() => setCandidateOriginForModal(null)}
                    >
                      <Text style={styles.raceCancelBtnText}>[再想想]</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </View>
          )}

          {/* Phase 3: Final Character Review & Confirmation */}
          {selectedRaceCandidate && selectedOriginCandidate && (
            <View style={styles.reviewCard}>
              <Text style={styles.reviewHeader}>=== 冒險者身分確認 ===</Text>
              <Text style={styles.reviewLine}>姓名：{customName} ({selectedGender === 'male' ? '男性' : selectedGender === 'female' ? '女性' : '其他'})</Text>
              <Text style={styles.reviewLine}>種族：[{RACE_PROFILES[selectedRaceCandidate].name}]</Text>
              <Text style={styles.reviewLine}>出身：[{ORIGIN_PROFILES[selectedOriginCandidate].name}]</Text>
              <Text style={styles.reviewNarrative}>背景：{ORIGIN_PROFILES[selectedOriginCandidate].openingNarrative}</Text>

              <View style={styles.reviewBtnGroup}>
                <TouchableOpacity
                  style={styles.confirmFinalBtn}
                  onPress={handleFinalizeCharacterSetup}
                >
                  <Text style={styles.confirmFinalBtnText}>[確認此身分並甦醒]</Text>
                </TouchableOpacity>

                <View style={styles.repickBtnRow}>
                  <TouchableOpacity
                    style={styles.repickBtn}
                    onPress={() => setSelectedOriginCandidate(null)}
                  >
                    <Text style={styles.repickBtnText}>[重選出身]</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.repickBtn}
                    onPress={() => {
                      setSelectedOriginCandidate(null);
                      setSelectedRaceCandidate(null);
                    }}
                  >
                    <Text style={styles.repickBtnText}>[重選種族]</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Choices within standard nodes */}
      {!isViewingPastCompletedAct && currentNode?.choices && currentNode.choices.length > 0 && (
        <View style={styles.choiceGroup}>
          {currentNode.choices.map((c, idx) => {
            const labelText = compileNounTemplate((c as any).label || (c as any).text || '確認', defaultNounRegistry).text;
            return (
              <TouchableOpacity
                key={idx}
                style={styles.choiceBtn}
                onPress={() => {
                  const jumpTo = (c as any).jumpToScene;
                  if (jumpTo) {
                    terminalStore.jumpStoryScene(jumpTo);
                    return;
                  }
                  const actionVal = (c as any).actionValue;
                  if (actionVal) {
                    const isSkill =
                      typeof actionVal === 'string' &&
                      (actionVal.startsWith('sk_') ||
                        actionVal.startsWith('skill_') ||
                        actionVal.startsWith('SK') ||
                        actionVal.startsWith('sk') ||
                        /^SK\d{5}$/i.test(actionVal));
                    if (isSkill) {
                      terminalStore.learnSkill(actionVal);
                      terminalStore.setStoryNodeIndex(currentNodeIndex + 1);
                    } else {
                      terminalStore.handleStoryChoice(actionVal);
                    }
                  } else {
                    terminalStore.setStoryNodeIndex(currentNodeIndex + 1);
                  }
                }}
              >
                <Text style={styles.choiceBtnText}>{idx + 1}. [{labelText}]</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* External Event Lock (Data-Driven Prompt) */}
      {isExternalActionLocked && (
        <View style={styles.lockBox}>
          <Text style={styles.lockText}>
            {compileNounTemplate(eventLockResult.promptText || '請完成指定行動。', defaultNounRegistry).text}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  panelBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgCard,
    padding: 12,
    marginBottom: 12,
  },
  dialogueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#282828',
    paddingBottom: 4,
  },
  dialogueTag: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 13,
    color: TERMINAL_COLORS.accent,
  },
  returnCurrentBtn: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#8b949e',
  },
  dialogueClickBox: {
    minHeight: 80,
    justifyContent: 'space-between',
  },
  contentBody: {
    marginVertical: 4,
  },
  speakerTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 13,
    color: TERMINAL_COLORS.accent,
    marginBottom: 4,
  },
  dialogueText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 13,
    color: TERMINAL_COLORS.textPrimary,
    lineHeight: 20,
    marginBottom: 6,
  },
  narrativeText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    lineHeight: 16,
    fontStyle: 'italic',
  },
  bottomArrowRow: {
    alignItems: 'flex-end',
    paddingRight: 4,
    paddingBottom: 2,
  },
  bottomArrow: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  wizardBox: {
    marginTop: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: '#0a0d12',
  },
  wizardPrompt: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 6,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  genderChip: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  genderChipActive: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
  },
  genderChipText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  genderChipTextActive: {
    color: TERMINAL_COLORS.accent,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: '#161b22',
    color: TERMINAL_COLORS.textPrimary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    padding: 6,
    marginBottom: 8,
  },
  confirmWizardBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    paddingVertical: 6,
    alignItems: 'center',
  },
  confirmWizardBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  raceListGrid: {
    gap: 6,
    marginBottom: 8,
  },
  raceOptionBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  raceOptionText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  raceModalDrawer: {
    marginTop: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    marginBottom: 10,
  },
  raceModalHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 6,
  },
  raceModalDesc: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    lineHeight: 16,
    marginBottom: 6,
  },
  raceModalMeta: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 10,
  },
  raceModalBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  raceConfirmBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  raceConfirmBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  raceCancelBtn: {
    borderWidth: 1,
    borderColor: '#8b949e',
    paddingVertical: 6,
    paddingHorizontal: 14,
  },
  raceCancelBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#8b949e',
  },
  selectionStatusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  repickTextBtn: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#8b949e',
  },
  reviewCard: {
    padding: 10,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  reviewHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 8,
  },
  reviewLine: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4,
  },
  reviewNarrative: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    lineHeight: 16,
    marginBottom: 10,
  },
  reviewBtnGroup: {
    gap: 8,
  },
  confirmFinalBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    paddingVertical: 8,
    alignItems: 'center',
  },
  confirmFinalBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  repickBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  repickBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#8b949e',
    paddingVertical: 6,
    alignItems: 'center',
  },
  repickBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#8b949e',
  },
  originSection: {
    marginTop: 6,
  },
  originRow: {
    flexDirection: 'row',
    gap: 8,
  },
  originBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  originBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  choiceGroup: {
    gap: 6,
    marginTop: 8,
  },
  choiceBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  choiceBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  lockBox: {
    marginTop: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#e3b341',
    backgroundColor: 'rgba(227, 179, 65, 0.08)',
  },
  lockText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: '#e3b341',
  },
  completeBtn: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    paddingVertical: 6,
    alignItems: 'center',
  },
  completeBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  completedNoticeBox: {
    paddingVertical: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedNoticeText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
    textAlign: 'center',
  }
});
