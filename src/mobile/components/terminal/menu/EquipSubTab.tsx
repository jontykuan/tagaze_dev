import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';
import { CANONICAL_BODY_SLOTS, BodySlotDefinition } from '../../../../domain/equipment/equipmentSlotEngine';
import { findMasterItem } from '../../../../data/items';
import { getAttachment } from '../../../../data/attachments';

export const EquipSubTab: React.FC = () => {
  const inventory = terminalStore.inventory;
  const equippedItems = inventory.filter(i => i.isEquipped);
  const bagItems = inventory.filter(i => !i.isEquipped);
  const isReadOnly = terminalStore.isReadOnlySpectator;
  const gearAttachments = terminalStore.spectatorFeed?.characterSnapshot?.gearAttachments ?? {};
  const [selectedSlotForAction, setSelectedSlotForAction] = useState<BodySlotDefinition | null>(null);
  const [showSlotPicker, setShowSlotPicker] = useState<boolean>(false);

  return (
    <View style={styles.panelBox}>
      <Text style={styles.sectionHeader}>=== 裝備 ===</Text>

      <View style={styles.gearSlotList}>
        {CANONICAL_BODY_SLOTS.map((slot) => {
          const equippedInSlot = equippedItems.find(eq => {
            if (eq.equippedSlot === slot.key) return true;
            const def = eq.item || findMasterItem(eq.itemId);
            return def?.occupiesSlots && (def.occupiesSlots.length > 1 || !eq.equippedSlot) && def.occupiesSlots.includes(slot.key as any);
          });
          const itemDef = equippedInSlot?.item || (equippedInSlot ? findMasterItem(equippedInSlot.itemId) : null);
          const attId = itemDef ? gearAttachments[itemDef.id] : undefined;
          const attDef = attId ? getAttachment(attId) : undefined;
          const attLabel = attId ? ` [鑲嵌：${attDef?.name ?? attId}]` : '';

          return (
            <View key={slot.key} style={styles.gearSlotRow}>
              <Text style={styles.gearSlotLabel}>[{slot.name}]</Text>
              <Text style={styles.gearSlotName}>
                {itemDef ? `[${itemDef.name}]${attLabel}` : '未裝備'}
              </Text>
              {!isReadOnly && (
                <TouchableOpacity
                  style={styles.gearSlotActionBtn}
                  onPress={() => {
                    setSelectedSlotForAction(slot);
                    setShowSlotPicker(false);
                  }}
                >
                  <Text style={styles.gearSlotActionBtnText}>▼</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>

      {/* Modal 1: Slot Action */}
      {!isReadOnly && <Modal visible={selectedSlotForAction !== null && !showSlotPicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          {selectedSlotForAction && (() => {
            const equippedInSlot = equippedItems.find(eq => {
              if (eq.equippedSlot === selectedSlotForAction.key) return true;
              const def = eq.item || findMasterItem(eq.itemId);
              return def?.occupiesSlots && (def.occupiesSlots.length > 1 || !eq.equippedSlot) && def.occupiesSlots.includes(selectedSlotForAction.key as any);
            });
            const itemDef = equippedInSlot?.item || (equippedInSlot ? findMasterItem(equippedInSlot.itemId) : null);

            return (
              <View style={styles.modalBox}>
                <Text style={styles.modalTitle}>[部位：{selectedSlotForAction.name}]</Text>
                <Text style={styles.modalSubtitle}>
                  {itemDef ? `[${itemDef.name}] ${itemDef.extraStat ? `(${itemDef.extraStat})` : ''}` : '未裝備'}
                </Text>

                <View style={styles.modalActionCol}>
                  <TouchableOpacity
                    style={styles.modalActionBtn}
                    onPress={() => setShowSlotPicker(true)}
                  >
                    <Text style={styles.modalActionBtnText}>[裝備]</Text>
                  </TouchableOpacity>

                  {itemDef && (
                    <TouchableOpacity
                      style={styles.modalActionBtn}
                      onPress={() => {
                        if (equippedInSlot) {
                          terminalStore.unequipItem(equippedInSlot.id);
                        }
                        setSelectedSlotForAction(null);
                      }}
                    >
                      <Text style={styles.modalActionBtnText}>[卸下]</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.modalCancelBtn}
                    onPress={() => setSelectedSlotForAction(null)}
                  >
                    <Text style={styles.modalCancelBtnText}>[取消]</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })()}
        </View>
      </Modal>}

      {/* Modal 2: Item Picker */}
      {!isReadOnly && <Modal visible={showSlotPicker && selectedSlotForAction !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          {selectedSlotForAction && (() => {
            const matchingBagItems = bagItems.filter(bag => {
              const itemDef = bag.item || findMasterItem(bag.itemId);
              if (!itemDef) return false;
              const targetKey = selectedSlotForAction.key;
              const hasDualWield = (terminalStore.learnedSkills || []).includes('SK20503');
              if (itemDef.defaultSlot === targetKey) return true;
              if (itemDef.occupiesSlots && itemDef.occupiesSlots.includes(targetKey as any)) return true;
              if ((targetKey === '飾品L' || targetKey === '飾品R') && (itemDef.defaultSlot === '飾品L' || itemDef.defaultSlot === '飾品R')) return true;
              if (targetKey === '副手' && itemDef.itemType === 'WEAPON' && (!itemDef.occupiesSlots || itemDef.occupiesSlots.length <= 1) && hasDualWield) return true;
              if (!itemDef.defaultSlot && (!itemDef.occupiesSlots || itemDef.occupiesSlots.length === 0)) {
                return selectedSlotForAction.allowedTypes.includes(itemDef.itemType);
              }
              return false;
            });

            return (
              <View style={styles.modalBox}>
                <Text style={styles.modalTitle}>[穿戴至：{selectedSlotForAction.name}]</Text>
                <Text style={styles.modalSubtitle}>請從背包選擇要裝備的物品：</Text>

                {matchingBagItems.length === 0 ? (
                  <Text style={styles.emptyNoticeText}>背包中沒有符合該部位的裝備。</Text>
                ) : (
                  <ScrollView style={{ maxHeight: 220, marginVertical: 6 }}>
                    {matchingBagItems.map(bag => {
                      const itemDef = bag.item || findMasterItem(bag.itemId);
                      return (
                        <TouchableOpacity
                          key={bag.id}
                          style={styles.modalPickerItem}
                          onPress={() => {
                            terminalStore.equipItemToSlot(bag.id, selectedSlotForAction.key);
                            setShowSlotPicker(false);
                            setSelectedSlotForAction(null);
                          }}
                        >
                          <Text style={styles.modalPickerItemName}>[{itemDef?.name}] x{bag.quantity}</Text>
                          <Text style={styles.modalPickerItemDesc}>
                            {itemDef?.extraStat ? `[${itemDef.extraStat}] ` : ''}{itemDef?.description}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}

                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => {
                    setShowSlotPicker(false);
                    setSelectedSlotForAction(null);
                  }}
                >
                  <Text style={styles.modalCancelBtnText}>[取消]</Text>
                </TouchableOpacity>
              </View>
            );
          })()}
        </View>
      </Modal>}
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
    marginBottom: 8,
  },
  gearSlotList: {
    gap: 4,
  },
  gearSlotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#161b22',
  },
  gearSlotLabel: {
    width: 60,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  gearSlotName: {
    flex: 1,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  gearSlotActionBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  gearSlotActionBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalBox: {
    width: '100%',
    maxWidth: 450,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: TERMINAL_COLORS.bgPrimary,
    padding: 14,
  },
  modalTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 13,
    color: TERMINAL_COLORS.accent,
    marginBottom: 6,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 10,
    textAlign: 'center',
  },
  modalActionCol: {
    gap: 8,
  },
  modalActionBtn: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.1)',
    paddingVertical: 6,
    alignItems: 'center',
  },
  modalActionBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  modalCancelBtn: {
    borderWidth: 1,
    borderColor: '#8b949e',
    paddingVertical: 6,
    alignItems: 'center',
    marginTop: 4,
  },
  modalCancelBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: '#8b949e',
  },
  emptyNoticeText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textDim,
    textAlign: 'center',
    marginVertical: 12,
  },
  modalPickerItem: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    padding: 6,
    marginBottom: 4,
  },
  modalPickerItemName: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
  },
  modalPickerItemDesc: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 10,
    color: TERMINAL_COLORS.textDim,
  }
});
