import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';
import { SEEDED_ITEMS, findMasterItem } from '../../../../data/items';

function resolvePouchItemName(itemId: string | undefined): string {
  if (!itemId) return '空';
  const def = SEEDED_ITEMS.find((i) => i.id === itemId);
  return def ? def.name : itemId;
}

export const InventorySubTab: React.FC = () => {
  const inventory = terminalStore.inventory;
  const isReadOnly = terminalStore.isReadOnlySpectator;
  const pouchItems = terminalStore.spectatorFeed?.characterSnapshot?.pouchItems ?? [];
  const showPouchStrip = Boolean(terminalStore.spectatorFeed?.characterSnapshot) || pouchItems.length > 0;
  const [selectedItemForAction, setSelectedItemForAction] = useState<any | null>(null);

  return (
    <View style={styles.panelBox}>
      <Text style={styles.sectionHeader}>=== 道具 ===</Text>

      {showPouchStrip && (
        <View style={styles.pouchStrip}>
          <Text style={styles.pouchLabel}>{`[隨身欄 ${pouchItems.length}/2]`}</Text>
          <Text style={styles.pouchSlotsText}>
            {`槽1：[${resolvePouchItemName(pouchItems[0])}]  |  槽2：[${resolvePouchItemName(pouchItems[1])}]`}
          </Text>
        </View>
      )}

      {inventory.length === 0 ? (
        <Text style={styles.emptyNoticeText}>目前背包內空無一物。</Text>
      ) : (
        <View style={styles.itemList}>
          {inventory.map((bag) => {
            const itemDef = bag.item || findMasterItem(bag.itemId);
            if (!itemDef) return null;

            return (
              <TouchableOpacity
                key={bag.id}
                style={[styles.itemRow, bag.isEquipped && styles.itemRowEquipped]}
                onPress={() => setSelectedItemForAction({ bag, itemDef })}
              >
                <View style={styles.itemLeft}>
                  <Text style={styles.itemName}>
                    [{itemDef.name}]{(itemDef.itemType === 'CONSUMABLE' || itemDef.itemType === 'MATERIAL' || (bag.quantity || 1) > 1) ? ` x${bag.quantity || 1}` : ''}
                  </Text>
                  {itemDef.extraStat ? (
                    <Text style={styles.itemEffect}>[{itemDef.extraStat}]</Text>
                  ) : null}
                </View>
                <View style={styles.itemRight}>
                  {bag.isEquipped ? (
                    <Text style={styles.itemEquippedTag}>[已裝備]</Text>
                  ) : null}
                  <Text style={styles.itemTypeTag}>[{itemDef.itemType}]</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Item Context Modal */}
      <Modal visible={selectedItemForAction !== null} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          {selectedItemForAction && (() => {
            const { bag, itemDef } = selectedItemForAction;
            const isEquippable = ['WEAPON', 'ARMOR', 'SHIELD', 'HELMET', 'ACCESSORY'].includes(itemDef.itemType);

            return (
              <View style={styles.modalBox}>
                <Text style={styles.modalTitle}>[物品：{itemDef.name}]</Text>
                <Text style={styles.line}>種類：[{itemDef.itemType}] | 數量：x{bag.quantity}</Text>
                {itemDef.extraStat ? <Text style={styles.line}>屬性：{itemDef.extraStat}</Text> : null}
                <Text style={styles.lineDim}>說明：{itemDef.description}</Text>

                <View style={styles.modalActionCol}>
                  {!isReadOnly && isEquippable && (
                    <TouchableOpacity
                      style={styles.modalActionBtn}
                      onPress={() => {
                        terminalStore.toggleEquipItem(bag.id);
                        setSelectedItemForAction(null);
                      }}
                    >
                      <Text style={styles.modalActionBtnText}>
                        {bag.isEquipped ? '[卸下]' : '[裝備]'}
                      </Text>
                    </TouchableOpacity>
                  )}

                  {!isReadOnly && itemDef.itemType === 'CONSUMABLE' && (
                    <TouchableOpacity
                      style={styles.modalActionBtn}
                      onPress={() => {
                        terminalStore.discardInventoryItem(bag.id, 1);
                        setSelectedItemForAction(null);
                      }}
                    >
                      <Text style={styles.modalActionBtnText}>[使用物品]</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.modalCancelBtn}
                    onPress={() => setSelectedItemForAction(null)}
                  >
                    <Text style={styles.modalCancelBtnText}>[取消]</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })()}
        </View>
      </Modal>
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
  subNote: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 8,
  },
  pouchStrip: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: TERMINAL_COLORS.bgTertiary,
    padding: 6,
    marginBottom: 8,
  },
  pouchLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
    marginBottom: 2,
  },
  pouchSlotsText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textPrimary,
  },
  emptyNoticeText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textDim,
    textAlign: 'center',
    marginVertical: 12,
  },
  itemList: {
    gap: 4,
  },
  itemRow: {
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderPrimary,
    backgroundColor: TERMINAL_COLORS.bgTertiary,
    padding: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemRowEquipped: {
    borderColor: TERMINAL_COLORS.accent,
    backgroundColor: 'rgba(57, 211, 83, 0.05)',
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    flexShrink: 1,
    gap: 6,
  },
  itemName: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
  },
  itemEffect: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  itemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 0,
    marginLeft: 8,
  },
  itemEquippedTag: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 11,
    color: TERMINAL_COLORS.accent,
  },
  itemTypeTag: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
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
  },
  line: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4,
  },
  lineDim: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontMono,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    marginBottom: 8,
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
  }
});
