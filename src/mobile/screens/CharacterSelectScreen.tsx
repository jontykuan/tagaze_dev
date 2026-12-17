import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { terminalStore, CharacterSlotData } from '../store/terminalStore';
import { RACE_PROFILES, RaceType } from '../../domain/character/character';

export const CharacterSelectScreen: React.FC = () => {
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [showCreateConfirm, setShowCreateConfirm] = useState<boolean>(false);
  const [newCharName, setNewCharName] = useState<string>('冒險者');
  const [newCharRace, setNewCharRace] = useState<RaceType>('human');
  const [newCharGender, setNewCharGender] = useState<'male' | 'female'>('male');
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [, setTick] = useState<number>(0);

  useEffect(() => {
    // Refresh slots upon mounting
    terminalStore.refreshCharacterSlots();
    if (terminalStore.currentUser?.id) {
      terminalStore.loadUserCharactersFromServer(terminalStore.currentUser.id);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = terminalStore.subscribe(() => {
      setTick((t) => t + 1);
    });
    return () => unsubscribe();
  }, []);

  const slots = terminalStore.characterSlots;
  const currentSlot: CharacterSlotData | null = slots[selectedSlotIndex] || null;
  const isCharValid = (char: any) => Boolean(char && char.id && char.name && char.name !== '未知' && char.race);
  const isEmpty = !currentSlot || !isCharValid(currentSlot.character);

  const handleCreate = async () => {
    if (isCreating) return;
    setIsCreating(true);
    try {
      await terminalStore.createCharacterInSlot(
        selectedSlotIndex,
        newCharRace,
        'commoner',
        newCharName.trim() || '冒險者',
        newCharGender
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleSelect = () => {
    if (!isEmpty) {
      terminalStore.selectCharacterInSlot(selectedSlotIndex);
    }
  };

  const handleDelete = () => {
    if (!isEmpty) {
      terminalStore.deleteCharacterInSlot(selectedSlotIndex);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerBox}>
        <Text style={styles.headerTitle}>=== 選擇角色 ===</Text>
        <Text style={styles.headerSubtitle}>
          登入帳號：{terminalStore.currentUser?.email || '已驗證帳號'}
        </Text>
      </View>

      {/* 3 Character Slots */}
      <View style={styles.slotsContainer}>
        {[0, 1, 2].map((idx) => {
          const slot = slots[idx];
          const isSelected = selectedSlotIndex === idx;
          const slotEmpty = !slot || !isCharValid(slot.character);

          const raceName = slot?.character?.race ? (RACE_PROFILES[slot.character.race]?.name || slot.character.race) : '未設定';
          const originName = slot?.character?.origin === 'noble' ? '貴族' : slot?.character?.origin === 'ronin' ? '浪人' : '平民';

          return (
            <TouchableOpacity
              key={idx}
              activeOpacity={0.8}
              style={[
                styles.slotCard,
                isSelected && styles.slotCardSelected,
                slotEmpty && styles.slotCardEmpty
              ]}
              onPress={() => {
                setSelectedSlotIndex(idx);
                setShowDeleteConfirm(false);
              }}
            >
              <View style={styles.slotHeaderRow}>
                <Text style={[styles.slotNumber, isSelected && styles.slotNumberSelected]}>
                  [ 槽位 {idx + 1} ]
                </Text>
                <Text style={styles.slotStatusTag}>
                  {slotEmpty ? '[空]' : '[已建立]'}
                </Text>
              </View>

              {!slotEmpty ? (
                <View style={styles.slotDetails}>
                  <Text style={styles.charName}>
                    {(slot.character?.name) || '無名冒險者'} (Lv.{(slot.character?.level) || 1})
                  </Text>
                  <Text style={styles.charMeta}>
                    血脈：{raceName} | 身分：{originName}
                  </Text>
                  <Text style={styles.charRegion}>
                    所在：{slot.currentRegion || '聖都安迦羅'} | 主線：{slot.currentStoryActId || '第零節'}
                  </Text>
                </View>
              ) : (
                <View style={styles.slotEmptyBody}>
                  <Text style={styles.emptyText}>-- 尚無冒險者資料 --</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Slot Actions Panel */}
      <View style={styles.actionPanel}>
        {showDeleteConfirm ? (
          <View style={styles.confirmBox}>
            <Text style={styles.confirmPrompt}>
              [警告] 確定要永久刪除 [槽位 {selectedSlotIndex + 1}] 的角色存檔嗎？
            </Text>
            <View style={styles.confirmBtnRow}>
              <TouchableOpacity style={styles.confirmDeleteBtn} onPress={handleDelete}>
                <Text style={styles.confirmDeleteText}>[ 確認刪除 ]</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowDeleteConfirm(false)}>
                <Text style={styles.cancelText}>[ 取消 ]</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : showCreateConfirm ? (
          <View style={styles.confirmBox}>
            <Text style={styles.confirmPrompt}>
              在此槽位創建新角色
            </Text>
            <TextInput
              style={styles.nameInput}
              value={newCharName}
              onChangeText={setNewCharName}
              placeholder="輸入角色名稱"
              placeholderTextColor="#666666"
              maxLength={24}
            />
            <View style={styles.optionRow}>
              {(Object.keys(RACE_PROFILES) as RaceType[]).map((r) => (
                <TouchableOpacity
                  key={r}
                  style={[styles.optionChip, newCharRace === r && styles.optionChipSelected]}
                  onPress={() => setNewCharRace(r)}
                >
                  <Text style={[styles.optionChipText, newCharRace === r && styles.optionChipTextSelected]}>
                    {RACE_PROFILES[r].name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.optionRow}>
              {(['male', 'female'] as const).map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.optionChip, newCharGender === g && styles.optionChipSelected]}
                  onPress={() => setNewCharGender(g)}
                >
                  <Text style={[styles.optionChipText, newCharGender === g && styles.optionChipTextSelected]}>
                    {g === 'male' ? '男' : '女'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.confirmBtnRow}>
              <TouchableOpacity
                style={styles.confirmDeleteBtn}
                disabled={isCreating}
                onPress={() => {
                  setShowCreateConfirm(false);
                  handleCreate();
                }}
              >
                <Text style={styles.confirmDeleteText}>{isCreating ? '[ 創建中... ]' : '[ 確認 ]'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowCreateConfirm(false)}>
                <Text style={styles.cancelText}>[ 取消 ]</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.btnGroup}>
            {terminalStore.characterCreateError ? (
              <Text style={styles.errorBanner}>{terminalStore.characterCreateError}</Text>
            ) : null}
            {isEmpty ? (
              <TouchableOpacity style={styles.primaryBtn} onPress={() => setShowCreateConfirm(true)}>
                <Text style={styles.primaryBtnText}>[ 創建角色 ]</Text>
              </TouchableOpacity>
            ) : (
              <>
                <TouchableOpacity style={styles.primaryBtn} onPress={handleSelect}>
                  <Text style={styles.primaryBtnText}>[ 進入遊戲 ]</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteBtn} onPress={() => setShowDeleteConfirm(true)}>
                  <Text style={styles.deleteBtnText}>[ 刪除角色 ]</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        )}

        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => terminalStore.logout()}
        >
          <Text style={styles.backBtnText}>[ 登出 ]</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 16,
    justifyContent: 'space-between',
  },
  headerBox: {
    marginTop: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  headerTitle: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 14,
    color: '#2ecc71',
    marginBottom: 6,
  },
  headerSubtitle: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#888888',
  },
  slotsContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: 12,
  },
  slotCard: {
    backgroundColor: '#111111',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 6,
    padding: 14,
  },
  slotCardSelected: {
    borderColor: '#2ecc71',
    backgroundColor: '#161d18',
  },
  slotCardEmpty: {
    opacity: 0.85,
  },
  slotHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  slotNumber: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 13,
    color: '#888888',
  },
  slotNumberSelected: {
    color: '#2ecc71',
  },
  slotStatusTag: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#666666',
  },
  slotDetails: {
    marginTop: 4,
  },
  charName: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 15,
    color: '#ffffff',
    marginBottom: 4,
  },
  charMeta: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#f1c40f',
    marginBottom: 2,
  },
  charRegion: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#888888',
  },
  slotEmptyBody: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#555555',
  },
  actionPanel: {
    marginTop: 16,
    marginBottom: 10,
    alignItems: 'center',
  },
  btnGroup: {
    width: '100%',
    gap: 8,
  },
  primaryBtn: {
    backgroundColor: '#1b382b',
    borderWidth: 1,
    borderColor: '#2ecc71',
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 14,
    color: '#2ecc71',
  },
  disabledBtn: {
    backgroundColor: '#111111',
    borderWidth: 1,
    borderColor: '#222222',
    borderRadius: 4,
    paddingVertical: 10,
    alignItems: 'center',
  },
  disabledBtnText: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#444444',
  },
  deleteBtn: {
    backgroundColor: '#2a1515',
    borderWidth: 1,
    borderColor: '#e74c3c',
    borderRadius: 4,
    paddingVertical: 10,
    alignItems: 'center',
  },
  deleteBtnText: {
    fontFamily: 'monospace',
    fontSize: 13,
    color: '#e74c3c',
  },
  confirmBox: {
    width: '100%',
    backgroundColor: '#1a1111',
    borderWidth: 1,
    borderColor: '#e74c3c',
    borderRadius: 6,
    padding: 12,
    marginBottom: 8,
    alignItems: 'center',
  },
  confirmPrompt: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#e74c3c',
    marginBottom: 10,
    textAlign: 'center',
  },
  confirmBtnRow: {
    flexDirection: 'row',
    gap: 12,
  },
  confirmDeleteBtn: {
    backgroundColor: '#e74c3c',
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  confirmDeleteText: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 12,
    color: '#ffffff',
  },
  cancelBtn: {
    backgroundColor: '#333333',
    borderRadius: 4,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  cancelText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#cccccc',
  },
  backBtn: {
    marginTop: 14,
    paddingVertical: 6,
  },
  backBtnText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#666666',
  },
  nameInput: {
    borderWidth: 1,
    borderColor: '#444444',
    backgroundColor: '#0a0a0a',
    color: '#ffffff',
    fontFamily: 'monospace',
    fontSize: 13,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
    marginBottom: 8,
  },
  optionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  optionChip: {
    borderWidth: 1,
    borderColor: '#444444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  optionChipSelected: {
    borderColor: '#2ecc71',
    backgroundColor: '#132a1d',
  },
  optionChipText: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#aaaaaa',
  },
  optionChipTextSelected: {
    color: '#2ecc71',
    fontWeight: 'bold',
  },
  errorBanner: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#e74c3c',
    textAlign: 'center',
    marginBottom: 6,
  },
});
