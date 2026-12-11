import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore, NpcActionDescriptor } from '../../../store/terminalStore';
import { MasterFacility, MasterNpcEntry, MasterItem, MasterSkill, SEEDED_ITEMS, SEEDED_SKILLS } from '../../../../server/db/gameData';
import { HILULU_TONIC_MESSAGES } from '../../../../domain/config/gameConfig';
import { compileNounTemplate } from '../../../../domain/text/nounCompiler';
import { defaultNounRegistry } from '../../../../data/nounDataAggregator';

interface NpcInteractionPanelProps {
  selectedFacility: MasterFacility | null;
  selectedNpc: MasterNpcEntry | null;
  onClose: () => void;
}

export const NpcInteractionPanel: React.FC<NpcInteractionPanelProps> = ({
  selectedFacility,
  selectedNpc,
  onClose
}) => {
  const [npcSubMode, setNpcSubMode] = useState<'main' | 'catalog_armor' | 'catalog_weapon' | 'catalog_items' | 'train_skills'>('main');
  const [actionLog, setActionLog] = useState<string>('');

  if (!selectedFacility || !selectedNpc) return null;

  const itemsList: MasterItem[] = terminalStore.dbItems && terminalStore.dbItems.length > 0 ? terminalStore.dbItems : SEEDED_ITEMS;
  const skillsList: MasterSkill[] = terminalStore.dbSkills && terminalStore.dbSkills.length > 0 ? terminalStore.dbSkills : SEEDED_SKILLS;

  const handleTalk = () => {
    const lockInfo = terminalStore.getCurrentEventLock();
    const isTalkNpcLock = lockInfo && lockInfo.cond?.type === 'TALK_NPC';

    let isCurrentEventLockNpc = false;
    if (isTalkNpcLock && lockInfo && lockInfo.cond) {
      const cond = lockInfo.cond;
      const target = lockInfo.eventLock?.target;
      const selectedNumericId = (selectedNpc as any).numericId;
      const selectedStringKey = (selectedNpc as any).stringKey;

      if (
        (cond.npcId && (cond.npcId === selectedNpc.id || cond.npcId === selectedStringKey || cond.npcId === selectedNpc.name)) ||
        (cond.numericNpcId && (cond.numericNpcId === selectedNumericId || String(cond.numericNpcId) === selectedNpc.id)) ||
        (target?.npcId && (target.npcId === selectedNpc.id || target.npcId === selectedStringKey)) ||
        (target?.numericNpcId && (target.numericNpcId === selectedNumericId || String(target.numericNpcId) === selectedNpc.id)) ||
        (target?.npcName && target.npcName === selectedNpc.name)
      ) {
        isCurrentEventLockNpc = true;
      }
    }

    if (isCurrentEventLockNpc && lockInfo) {
      // 1. Mark visited with both string and numeric IDs
      terminalStore.markNpcVisited(selectedNpc.id, (selectedNpc as any).numericId);
      if (lockInfo.cond && (lockInfo.cond as any).npcId) terminalStore.markNpcVisited((lockInfo.cond as any).npcId);
      if (lockInfo.cond && (lockInfo.cond as any).numericNpcId) terminalStore.markNpcVisited(String((lockInfo.cond as any).numericNpcId));
      if (lockInfo.eventLock.target?.npcId) terminalStore.markNpcVisited(lockInfo.eventLock.target.npcId);

      // 2. Advance the story card immediately to the NEXT card
      terminalStore.checkAndAdvanceEventLock();

      // 3. Clear any local dialogue log and switch directly to story tab
      setActionLog('');
      terminalStore.setActiveTopTab('story');
      return;
    }

    const res = terminalStore.interactWithFacilityNpc(selectedFacility.id, selectedNpc.id);

    if (res.isStory) {
      setActionLog('');
      terminalStore.setActiveTopTab('story');
    } else {
      const pool = (selectedNpc.dialogues && selectedNpc.dialogues.length > 0)
        ? selectedNpc.dialogues
        : [res.dialogue || selectedNpc.defaultDialogue || '...'];
      const picked = pool[Math.floor(Math.random() * pool.length)];
      setActionLog(picked.replace(/^「|」$/g, ''));
    }
  };

  const handleActionClick = (act: NpcActionDescriptor) => {
    switch (act.actionType) {
      case 'talk':
        handleTalk();
        break;
      case 'catalog_weapon':
        setNpcSubMode('catalog_weapon');
        break;
      case 'catalog_armor':
        setNpcSubMode('catalog_armor');
        break;
      case 'catalog_items':
        setNpcSubMode('catalog_items');
        break;
      case 'train_skills':
        setNpcSubMode('train_skills');
        break;
      case 'goto_party':
        terminalStore.setActiveTopTab('party');
        break;
      case 'hilulu_tonic': {
        const ok = terminalStore.drinkHiluluNutrientTonic();
        setActionLog(ok ? HILULU_TONIC_MESSAGES.CONSUMED_SUCCESS : HILULU_TONIC_MESSAGES.INSUFFICIENT_SILVER);
        break;
      }
      case 'story_choice':
        if (act.choiceId) {
          terminalStore.handleStoryChoice(act.choiceId);
          terminalStore.setActiveTopTab('story');
        }
        break;
      case 'craft_choice':
        if (act.craftId) {
          terminalStore.handleStoryChoice(act.craftId);
          setActionLog('嘗試鑄造野戰肩帶，請檢查背包與材料。');
        }
        break;
      case 'switch_act':
        if (act.targetActId) {
          terminalStore.switchStoryAct(act.targetActId);
          terminalStore.setActiveTopTab('story');
        }
        break;
      default:
        break;
    }
  };

  const availableActions = terminalStore.getNpcAvailableActions(selectedFacility, selectedNpc);

  return (
    <View style={styles.panelBox}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionHeader}>
          === {selectedNpc.name} ===
        </Text>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.closeBtnText}>[關閉]</Text>
        </TouchableOpacity>
      </View>

      {/* Action Log / Response (Only displayed after interaction) */}
      {actionLog ? (
        <View style={styles.dialogueBox}>
          <Text style={styles.speakerText}>[{compileNounTemplate(selectedNpc.name, defaultNounRegistry).text}]：</Text>
          <Text style={styles.dialogueContent}>
            {compileNounTemplate(actionLog, defaultNounRegistry).text}
          </Text>
        </View>
      ) : null}

      {/* Main NPC Actions */}
      {npcSubMode === 'main' && (
        <View style={styles.btnRow}>
          {availableActions.map((act, index) => (
            <TouchableOpacity
              key={act.id}
              style={styles.actionBtn}
              onPress={() => handleActionClick(act)}
            >
              <Text style={styles.actionBtnText}>{index + 1}. [{act.label}]</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Catalog SubModes */}
      {npcSubMode !== 'main' && (
        <View style={styles.catalogBox}>
          <View style={styles.catalogHeaderRow}>
            <Text style={styles.catalogHeader}>
              -- {npcSubMode === 'train_skills' ? '技能學習訓練目錄' : '商品目錄'} --
            </Text>
            <TouchableOpacity onPress={() => setNpcSubMode('main')}>
              <Text style={styles.backBtnText}>[返回]</Text>
            </TouchableOpacity>
          </View>

          {npcSubMode === 'train_skills' && (() => {
            const npcSkills = skillsList.filter(sk => (sk.trainerNpcId && sk.trainerNpcId === selectedNpc.id) || sk.trainer === selectedNpc.name);
            const displayedSkills = npcSkills.length > 0 ? npcSkills : skillsList.slice(0, 5);
            return (
              <View style={styles.itemList}>
                {displayedSkills.map(sk => {
                  const isLearned = terminalStore.learnedSkills.includes(sk.id) || (sk.id ? terminalStore.learnedSkills.includes(sk.id) : false);
                  return (
                    <View key={sk.id} style={styles.itemRow}>
                      <View style={styles.itemMain}>
                        <Text style={styles.itemName}>[{sk.name}] {isLearned ? '[已習得]' : ''}</Text>
                        <Text style={styles.itemDesc}>{sk.description}</Text>
                      </View>
                      {!isLearned && (
                        <TouchableOpacity
                          style={styles.buyBtn}
                          onPress={() => {
                            terminalStore.learnSkill(sk.id);
                            setActionLog(`成功習得技能 [${sk.name}]！`);
                          }}
                        >
                          <Text style={styles.buyBtnText}>[學習技能]</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  );
                })}
              </View>
            );
          })()}

          {npcSubMode === 'catalog_items' && (
            <View style={styles.itemList}>
              {itemsList.filter(i => i.itemType === 'CONSUMABLE').map(item => (
                <View key={item.id} style={styles.itemRow}>
                  <View style={styles.itemMain}>
                    <Text style={styles.itemName}>[{item.name}] - {(item.priceSilver || (item as any).price || 0) || 10} 銀幣</Text>
                    <Text style={styles.itemDesc}>{item.description}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.buyBtn}
                    onPress={async () => {
                      const price = (item.priceSilver || (item as any).price || 0) || 10;
                      const ok = await terminalStore.buyItem(item.id, 1, price);
                      if (ok) {
                        setActionLog(`購買了 [${item.name}]！`);
                      } else {
                        setActionLog(`銀幣不足，無法購買 [${item.name}]。`);
                      }
                    }}
                  >
                    <Text style={styles.buyBtnText}>[購買]</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {(npcSubMode === 'catalog_weapon' || npcSubMode === 'catalog_armor') && (
            <View style={styles.itemList}>
              {itemsList.filter(i => npcSubMode === 'catalog_weapon' ? i.itemType === 'WEAPON' : (i.itemType === 'ARMOR' || i.itemType === 'SHIELD')).map(item => (
                <View key={item.id} style={styles.itemRow}>
                  <View style={styles.itemMain}>
                    <Text style={styles.itemName}>[{item.name}] - {(item.priceSilver || (item as any).price || 0) || 50} 銀幣</Text>
                    <Text style={styles.itemDesc}>{item.extraStat ? `[${item.extraStat}] ` : ''}{item.description}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.buyBtn}
                    onPress={async () => {
                      const price = (item.priceSilver || (item as any).price || 0) || 50;
                      const ok = await terminalStore.buyItem(item.id, 1, price);
                      if (ok) {
                        setActionLog(`購得裝備 [${item.name}]！`);
                      } else {
                        setActionLog(`銀幣不足，無法打造/購買 [${item.name}]。`);
                      }
                    }}
                  >
                    <Text style={styles.buyBtnText}>[打造/購買]</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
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
    padding: 10,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 13,
    color: TERMINAL_COLORS.accent,
  },
  closeBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#8b949e',
  },
  line: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 6,
  },
  dialogueBox: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: '#0a0d12',
    padding: 8,
    marginVertical: 6,
  },
  speakerText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 2,
  },
  dialogueContent: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    lineHeight: 18,
  },
  btnRow: {
    gap: 6,
    marginTop: 8,
  },
  actionBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  actionBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  catalogBox: {
    marginTop: 8,
  },
  catalogHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  catalogHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  backBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: '#8b949e',
  },
  itemList: {
    gap: 6,
  },
  itemRow: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
    padding: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemMain: {
    flex: 1,
    marginRight: 8,
  },
  itemName: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 2,
  },
  itemDesc: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: TERMINAL_COLORS.textDim,
  },
  buyBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  buyBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  }
});
