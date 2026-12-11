import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';
import { getMaxSkillSlots } from '../../../../domain/character/character';
import { SEEDED_SKILLS, MasterSkill } from '../../../../server/db/gameData';
import {
  SimpleConditionType,
  FormulaMetric,
  FormulaOperator,
  FormulaLogicOp,
  ComponentFormulaNode,
  PointerFormulaRef
} from '../../../../domain/skill/thresholdEvaluator';

const METRIC_LABELS: Record<string, string> = {
  HP_PCT: '[自身HP%]',
  MP_PCT: '[自身MP%]',
  ENEMY_COUNT: '[敵方數量]',
  ALLY_HP_MIN_PCT: '[隊友最低HP%]'
};

const METRICS: FormulaMetric[] = ['HP_PCT', 'MP_PCT', 'ENEMY_COUNT', 'ALLY_HP_MIN_PCT'];
const OPERATORS: FormulaOperator[] = ['<', '<=', '>', '>=', '=='];

const SIMPLE_CONDITIONS: Array<{ type: SimpleConditionType; label: string; defaultValue: number }> = [
  { type: 'ALWAYS', label: '[無條件]', defaultValue: 0 },
  { type: 'SELF_HP_LT', label: '[自身HP<]', defaultValue: 50 },
  { type: 'SELF_HP_GT', label: '[自身HP>]', defaultValue: 50 },
  { type: 'ENEMY_COUNT_GT', label: '[敵方數>]', defaultValue: 2 },
  { type: 'ALLY_HP_LT', label: '[隊友HP<]', defaultValue: 40 }
];

export const SkillSubTab: React.FC = () => {
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(0);

  const char = terminalStore.character;
  const learnedSkillIds = terminalStore.learnedSkills || [];
  const equippedSkills = terminalStore.equippedSkills || [];
  const equippedSkillIds = equippedSkills.map(e => e.skillId);
  const maxSlots = getMaxSkillSlots(char?.level || 1, (char as any)?.extraSkillSlots || 0);

  const skillsList: MasterSkill[] = terminalStore.dbSkills && terminalStore.dbSkills.length > 0
    ? terminalStore.dbSkills
    : SEEDED_SKILLS;

  const learnedSkills: MasterSkill[] = learnedSkillIds
    .map(id => skillsList.find(s => s.id === id || s.id === id))
    .filter((s): s is MasterSkill => s !== undefined);

  const mode = terminalStore.skillThresholdMode;
  const formulaSlots = terminalStore.formulaSlots || [null, null, null];
  const skillThresholds = terminalStore.skillThresholds || {};

  const currentSlotFormula = formulaSlots[selectedSlotIndex] || null;

  const handleAddNode = () => {
    const nodes: ComponentFormulaNode[] = currentSlotFormula ? [...currentSlotFormula] : [];
    const newNode: ComponentFormulaNode = {
      metric: 'HP_PCT',
      op: '<',
      value: 50,
      logicOp: 'AND'
    };
    nodes.push(newNode);
    terminalStore.updateFormulaSlot(selectedSlotIndex, nodes);
  };

  const handleRemoveNode = (index: number) => {
    if (!currentSlotFormula) return;
    const nodes = currentSlotFormula.filter((_, i) => i !== index);
    terminalStore.updateFormulaSlot(selectedSlotIndex, nodes.length > 0 ? nodes : null);
  };

  const handleUpdateNode = (index: number, partial: Partial<ComponentFormulaNode>) => {
    if (!currentSlotFormula) return;
    const nodes = currentSlotFormula.map((n, i) => (i === index ? { ...n, ...partial } : n));
    terminalStore.updateFormulaSlot(selectedSlotIndex, nodes);
  };

  const handleClearSlot = () => {
    terminalStore.updateFormulaSlot(selectedSlotIndex, null);
  };

  return (
    <View style={styles.panelBox}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionHeader}>=== 技能 ===</Text>
        <Text style={styles.modeBadge}>
          {mode === 'simple' ? '[模式: 簡單標籤]' : '[模式: 進階公式]'}
        </Text>
      </View>
      <Text style={styles.subNote}>
        裝備技能上限: {equippedSkills.length} / {maxSlots}。
        {mode === 'simple'
          ? '當前為簡單模式，可為各技能指定預設觸發條件與閥值。'
          : '當前為進階模式，可自訂3組公式並為技能指派槽位綁定。'}
      </Text>

      {/* Advanced Mode: Formula Slot Editor */}
      {mode === 'advanced' && (
        <View style={styles.formulaManagerCard}>
          <Text style={styles.cardHeader}>=== [ 全域公式庫 (3 槽位) ] ===</Text>
          <View style={styles.slotButtonRow}>
            {[0, 1, 2].map((idx) => {
              const slotNodes = formulaSlots[idx];
              const isSelected = selectedSlotIndex === idx;
              const count = slotNodes ? slotNodes.length : 0;
              return (
                <TouchableOpacity
                  key={idx}
                  style={[styles.slotBtn, isSelected && styles.slotBtnActive]}
                  onPress={() => setSelectedSlotIndex(idx)}
                >
                  <Text style={[styles.slotBtnText, isSelected && styles.slotBtnTextActive]}>
                    [公式 {idx + 1}] {count > 0 ? `(${count}條件)` : '(空)'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Active Slot Editor Box */}
          <View style={styles.editorBox}>
            <View style={styles.editorHeaderRow}>
              <Text style={styles.editorTitle}>
                [編輯槽位 {selectedSlotIndex + 1} 運算式]
              </Text>
              <View style={styles.editorActions}>
                <TouchableOpacity style={styles.actionSmallBtn} onPress={handleAddNode}>
                  <Text style={styles.actionSmallBtnText}>[+ 元件]</Text>
                </TouchableOpacity>
                {currentSlotFormula && currentSlotFormula.length > 0 && (
                  <TouchableOpacity style={styles.actionSmallBtnDanger} onPress={handleClearSlot}>
                    <Text style={styles.actionSmallBtnDangerText}>[清空]</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {(!currentSlotFormula || currentSlotFormula.length === 0) ? (
              <Text style={styles.emptyFormulaText}>
                [目前槽位為空。未設定條件之槽位判定為「條件不成立」。點擊 [+ 元件] 新增條件]
              </Text>
            ) : (
              <View style={styles.nodeList}>
                {currentSlotFormula.map((node, nIdx) => {
                  const isLast = nIdx === currentSlotFormula.length - 1;
                  return (
                    <View key={nIdx} style={styles.nodeContainer}>
                      <View style={styles.nodeCard}>
                        {/* Metric cycling */}
                        <TouchableOpacity
                          style={styles.nodePartBtn}
                          onPress={() => {
                            const curI = METRICS.indexOf(node.metric);
                            const nextM = METRICS[(curI + 1) % METRICS.length];
                            handleUpdateNode(nIdx, { metric: nextM });
                          }}
                        >
                          <Text style={styles.nodePartText}>{METRIC_LABELS[node.metric]}</Text>
                        </TouchableOpacity>

                        {/* Operator cycling */}
                        <TouchableOpacity
                          style={styles.nodePartBtnShort}
                          onPress={() => {
                            const curI = OPERATORS.indexOf(node.op);
                            const nextOp = OPERATORS[(curI + 1) % OPERATORS.length];
                            handleUpdateNode(nIdx, { op: nextOp });
                          }}
                        >
                          <Text style={styles.nodePartText}>{node.op}</Text>
                        </TouchableOpacity>

                        {/* Value Stepper */}
                        <View style={styles.stepperBox}>
                          <TouchableOpacity
                            style={styles.stepBtn}
                            onPress={() => {
                              const step = node.metric === 'ENEMY_COUNT' ? 1 : 5;
                              handleUpdateNode(nIdx, { value: Math.max(0, node.value - step) });
                            }}
                          >
                            <Text style={styles.stepBtnText}>[-]</Text>
                          </TouchableOpacity>
                          <Text style={styles.stepValueText}>
                            {node.value}{node.metric === 'ENEMY_COUNT' ? '體' : '%'}
                          </Text>
                          <TouchableOpacity
                            style={styles.stepBtn}
                            onPress={() => {
                              const step = node.metric === 'ENEMY_COUNT' ? 1 : 5;
                              handleUpdateNode(nIdx, { value: Math.min(100, node.value + step) });
                            }}
                          >
                            <Text style={styles.stepBtnText}>[+]</Text>
                          </TouchableOpacity>
                        </View>

                        {/* Remove Node */}
                        <TouchableOpacity
                          style={styles.deleteNodeBtn}
                          onPress={() => handleRemoveNode(nIdx)}
                        >
                          <Text style={styles.deleteNodeBtnText}>[X]</Text>
                        </TouchableOpacity>
                      </View>

                      {/* Logic connector to next node */}
                      {!isLast && (
                        <View style={styles.connectorRow}>
                          <TouchableOpacity
                            style={styles.logicOpBtn}
                            onPress={() => {
                              const nextOp: FormulaLogicOp = node.logicOp === 'OR' ? 'AND' : 'OR';
                              handleUpdateNode(nIdx, { logicOp: nextOp });
                            }}
                          >
                            <Text style={styles.logicOpBtnText}>
                              [{node.logicOp || 'AND'}]
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>
      )}

      {/* Skills List */}
      {learnedSkills.length === 0 ? (
        <Text style={styles.emptyNoticeText}>尚未習得技能。</Text>
      ) : (
        <View style={styles.skillList}>
          {learnedSkills.map((sk) => {
            const isEquipped = equippedSkillIds.includes(sk.id) || (sk.id ? equippedSkillIds.includes(sk.id) : false);
            // 優先以當前角色已學之 ID（可能為 canonical 或 legacy）對齊門檻設定
            const learnedIdKey = learnedSkillIds.find(id => id === sk.id || (sk.id && id === sk.id)) || sk.id;
            const threshold = skillThresholds[learnedIdKey] ?? skillThresholds[sk.id] ?? (sk.id ? skillThresholds[sk.id] : null);

            return (
              <View key={sk.id} style={[styles.skillCard, isEquipped && styles.skillCardEquipped]}>
                <View style={styles.skillHeaderRow}>
                  <View style={styles.skillMain}>
                    <Text style={styles.skillName}>
                      [{sk.name}] {isEquipped ? '[已裝備]' : ''}
                    </Text>
                    <Text style={styles.skillDesc}>{sk.description}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.toggleBtn}
                    onPress={() => terminalStore.toggleEquipSkill(learnedIdKey)}
                  >
                    <Text style={styles.toggleBtnText}>
                      {isEquipped ? '[卸下]' : '[裝備]'}
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Threshold Configuration Section */}
                <View style={styles.thresholdConfigBox}>
                  {mode === 'simple' ? (
                    <View style={styles.simpleConfigContainer}>
                      <View style={styles.thresholdTypeRow}>
                        <Text style={styles.thresholdLabel}>門檻標籤:</Text>
                        {SIMPLE_CONDITIONS.map((cond) => {
                          const currentType = (threshold as any)?.type || 'ALWAYS';
                          const isSelected = currentType === cond.type;
                          return (
                            <TouchableOpacity
                              key={cond.type}
                              style={[styles.condTypeBtn, isSelected && styles.condTypeBtnActive]}
                              onPress={() => {
                                const val = (threshold as any)?.value ?? cond.defaultValue;
                                terminalStore.setSkillThreshold(learnedIdKey, {
                                  type: cond.type,
                                  value: cond.type === 'ALWAYS' ? undefined : val
                                });
                              }}
                            >
                              <Text style={[styles.condTypeBtnText, isSelected && styles.condTypeBtnTextActive]}>
                                {cond.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>

                      {/* Value stepper if not ALWAYS */}
                      {threshold && (threshold as any).type !== 'ALWAYS' && (
                        <View style={styles.simpleValueRow}>
                          <Text style={styles.thresholdLabel}>觸發閥值:</Text>
                          <TouchableOpacity
                            style={styles.stepBtn}
                            onPress={() => {
                              const cur = (threshold as any).value ?? 50;
                              const step = (threshold as any).type === 'ENEMY_COUNT_GT' ? 1 : 5;
                              terminalStore.setSkillThreshold(sk.id, {
                                ...(threshold as any),
                                value: Math.max(1, cur - step)
                              });
                            }}
                          >
                            <Text style={styles.stepBtnText}>[-] </Text>
                          </TouchableOpacity>
                          <Text style={styles.stepValueText}>
                            {(threshold as any).value ?? 50}
                            {(threshold as any).type === 'ENEMY_COUNT_GT' ? ' 體以上' : ' % 以下'}
                          </Text>
                          <TouchableOpacity
                            style={styles.stepBtn}
                            onPress={() => {
                              const cur = (threshold as any).value ?? 50;
                              const step = (threshold as any).type === 'ENEMY_COUNT_GT' ? 1 : 5;
                              terminalStore.setSkillThreshold(sk.id, {
                                ...(threshold as any),
                                value: Math.min(100, cur + step)
                              });
                            }}
                          >
                            <Text style={styles.stepBtnText}> [+]</Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  ) : (
                    /* Advanced Mode: Pointer Slot Selection */
                    <View style={styles.advancedConfigContainer}>
                      <Text style={styles.thresholdLabel}>指派公式槽位:</Text>
                      <View style={styles.slotAssignRow}>
                        <TouchableOpacity
                          style={[styles.slotAssignBtn, !threshold && styles.slotAssignBtnActive]}
                          onPress={() => terminalStore.setSkillThreshold(learnedIdKey, null)}
                        >
                          <Text style={[styles.slotAssignBtnText, !threshold && styles.slotAssignBtnTextActive]}>
                            [未指派]
                          </Text>
                        </TouchableOpacity>
                        {([1, 2, 3] as const).map((slotNum) => {
                          const isAssigned = (threshold as PointerFormulaRef)?.slot === slotNum;
                          return (
                            <TouchableOpacity
                              key={slotNum}
                              style={[styles.slotAssignBtn, isAssigned && styles.slotAssignBtnActive]}
                              onPress={() => terminalStore.setSkillThreshold(learnedIdKey, { slot: slotNum })}
                            >
                              <Text style={[styles.slotAssignBtnText, isAssigned && styles.slotAssignBtnTextActive]}>
                                [公式 {slotNum}]
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </View>
              </View>
            );
          })}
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
  },
  modeBadge: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#88bb99',
  },
  subNote: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 8,
  },
  formulaManagerCard: {
    borderWidth: 1,
    borderColor: '#225533',
    backgroundColor: '#0a1610',
    padding: 8,
    marginBottom: 12,
  },
  cardHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 6,
  },
  slotButtonRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  slotBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#225533',
    backgroundColor: '#090f0c',
    paddingVertical: 5,
    alignItems: 'center',
  },
  slotBtnActive: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#003820',
  },
  slotBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
  },
  slotBtnTextActive: {
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  editorBox: {
    borderWidth: 1,
    borderColor: '#193322',
    backgroundColor: '#060c08',
    padding: 6,
  },
  editorHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  editorTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#88bb99',
  },
  editorActions: {
    flexDirection: 'row',
    gap: 6,
  },
  actionSmallBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  actionSmallBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 10,
    color: TERMINAL_COLORS.accent,
  },
  actionSmallBtnDanger: {
    borderWidth: 1,
    borderColor: '#883333',
    backgroundColor: 'rgba(255, 60, 60, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  actionSmallBtnDangerText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 10,
    color: '#ff6666',
  },
  emptyFormulaText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    textAlign: 'center',
    marginVertical: 10,
  },
  nodeList: {
    gap: 6,
  },
  nodeContainer: {
    alignItems: 'center',
  },
  nodeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#225533',
    backgroundColor: '#0d1d14',
    padding: 4,
    gap: 6,
    width: '100%',
  },
  nodePartBtn: {
    borderWidth: 1,
    borderColor: '#336644',
    backgroundColor: '#112219',
    paddingHorizontal: 6,
    paddingVertical: 3,
  },
  nodePartBtnShort: {
    borderWidth: 1,
    borderColor: '#336644',
    backgroundColor: '#112219',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  nodePartText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  stepperBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
  stepBtn: {
    borderWidth: 1,
    borderColor: '#336644',
    backgroundColor: '#112219',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  stepBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  stepValueText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
    minWidth: 42,
    textAlign: 'center',
  },
  deleteNodeBtn: {
    borderWidth: 1,
    borderColor: '#662222',
    backgroundColor: '#220808',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  deleteNodeBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 10,
    color: '#ff6666',
  },
  connectorRow: {
    marginVertical: 2,
  },
  logicOpBtn: {
    borderWidth: 1,
    borderColor: '#557766',
    backgroundColor: '#0e1f16',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  logicOpBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 10,
    color: '#aaffcc',
  },
  emptyNoticeText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textDim,
    textAlign: 'center',
    marginVertical: 12,
  },
  skillList: {
    gap: 8,
  },
  skillCard: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: TERMINAL_COLORS.bgTertiary,
    padding: 8,
  },
  skillCardEquipped: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.05)',
  },
  skillHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skillMain: {
    flex: 1,
    marginRight: 8,
  },
  skillName: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 2,
  },
  skillDesc: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  toggleBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.1)',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  toggleBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  thresholdConfigBox: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#193322',
    paddingTop: 6,
  },
  simpleConfigContainer: {
    gap: 6,
  },
  thresholdTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 4,
  },
  thresholdLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: '#88bb99',
    marginRight: 4,
  },
  condTypeBtn: {
    borderWidth: 1,
    borderColor: '#225533',
    backgroundColor: '#090f0c',
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  condTypeBtnActive: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#003820',
  },
  condTypeBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 10,
    color: TERMINAL_COLORS.textSecondary,
  },
  condTypeBtnTextActive: {
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  },
  simpleValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  advancedConfigContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  slotAssignRow: {
    flexDirection: 'row',
    gap: 4,
  },
  slotAssignBtn: {
    borderWidth: 1,
    borderColor: '#225533',
    backgroundColor: '#090f0c',
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  slotAssignBtnActive: {
    borderColor: TERMINAL_COLORS.primary,
    backgroundColor: '#003820',
  },
  slotAssignBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 10,
    color: TERMINAL_COLORS.textSecondary,
  },
  slotAssignBtnTextActive: {
    color: TERMINAL_COLORS.primary,
    fontWeight: 'bold',
  }
});
