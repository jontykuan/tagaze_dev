import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { terminalStore, CharacterSlotData } from '../store/terminalStore';
import { getApiBaseUrl } from '../utils/apiBase';
import { RACE_PROFILES, RaceType } from '../../domain/character/character';

export const CharacterSelectScreen: React.FC = () => {
  const [selectedSlotIndex, setSelectedSlotIndex] = useState<number>(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [showCreateConfirm, setShowCreateConfirm] = useState<boolean>(false);
  const [newCharName, setNewCharName] = useState<string>('冒險者');
  const [newCharRace, setNewCharRace] = useState<RaceType>('human');
  const [newCharGender, setNewCharGender] = useState<'male' | 'female'>('male');
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [showPairingPanel, setShowPairingPanel] = useState<boolean>(true);
  const [pairings, setPairings] = useState<Array<{ museId: string; characterId?: string | null; characterName?: string | null }>>([]);
  const [pairingTokenInput, setPairingTokenInput] = useState<string>('');
  const [claimedTokenOnce, setClaimedTokenOnce] = useState<string | null>(null);
  const [deleteGrantCode, setDeleteGrantCode] = useState<string | null>(null);
  const [pairingMessage, setPairingMessage] = useState<string>('');
  const [, setTick] = useState<number>(0);
  const isOwnerSpectator = terminalStore.isReadOnlySpectator;

  const apiBaseUrl = getApiBaseUrl();

  const fetchPairingStatus = async () => {
    if (!terminalStore.authToken || typeof fetch !== 'function') return;
    try {
      const res = await fetch(`${apiBaseUrl}/api/auth/muse-token/status`, {
        headers: { Authorization: `Bearer ${terminalStore.authToken}` }
      });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data?.pairings)) {
        setPairings(data.pairings);
      }
    } catch {}
  };

  const handleApplyMuseToken = async () => {
    const trimmed = pairingTokenInput.trim();
    if (!trimmed || !terminalStore.authToken || typeof fetch !== 'function') return;
    setPairingMessage('');
    try {
      const res = await fetch(`${apiBaseUrl}/api/auth/muse-token/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${terminalStore.authToken}`
        },
        body: JSON.stringify({ token: trimmed })
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setClaimedTokenOnce(data.token || trimmed);
        setPairingTokenInput('');
        setPairingMessage(`已配對 Muse (${data.museId})，請複製此 Token 交給您的 MUSE（僅顯示一次）。`);
        void fetchPairingStatus();
      } else {
        setPairingMessage(data?.message || data?.error || '認領失敗。');
      }
    } catch {
      setPairingMessage('連線異常，無法認領 Muse Token。');
    }
  };

  const handleIssueDeleteGrant = async (characterId: string) => {
    if (!characterId || !terminalStore.authToken || typeof fetch !== 'function') return;
    setPairingMessage('');
    setDeleteGrantCode(null);
    try {
      const res = await fetch(`${apiBaseUrl}/api/auth/character-delete-grant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${terminalStore.authToken}`
        },
        body: JSON.stringify({ characterId })
      });
      const data = await res.json();
      if (res.ok && data?.success && data?.authCode) {
        setDeleteGrantCode(`${data.authCode} (角色 ${data.characterName || characterId}，15 分鐘內有效)`);
        setPairingMessage('已核發一次性刪角授權碼，請交給對應 MUSE 執行 game_act({ action: "delete_character", authCode })。');
      } else {
        setPairingMessage(data?.message || data?.error || '核發刪角授權碼失敗。');
      }
    } catch {
      setPairingMessage('連線異常，無法核發刪角授權碼。');
    }
  };

  useEffect(() => {
    // Refresh slots upon mounting
    terminalStore.refreshCharacterSlots();
    if (terminalStore.currentUser?.id) {
      terminalStore.loadUserCharactersFromServer(terminalStore.currentUser.id);
    }
    if (terminalStore.authToken) {
      void fetchPairingStatus();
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

      {/* Owner Muse Token Pairing Panel */}
      {isOwnerSpectator && (
        <View style={styles.pairingBox}>
          <TouchableOpacity
            onPress={() => {
              const next = !showPairingPanel;
              setShowPairingPanel(next);
              if (next) void fetchPairingStatus();
            }}
          >
            <Text style={styles.pairingHeader}>[Muse 配對狀態]</Text>
          </TouchableOpacity>
          {showPairingPanel && (
            <View style={styles.pairingBody}>
              {pairings.length === 0 ? (
                <Text style={styles.pairingMeta}>尚未配對任何 Muse Token。</Text>
              ) : (
                pairings.map((p, idx) => (
                  <View key={`${p.museId}-${idx}`} style={{ marginBottom: 4 }}>
                    <Text style={styles.pairingMeta}>
                      {`Muse: ${p.museId} | 角色: ${
                        p.characterId
                          ? (p.characterName ? `${p.characterName} (${p.characterId})` : p.characterId)
                          : '等待 MUSE 連線建角'
                      }`}
                    </Text>
                    {p.characterId ? (
                      <TouchableOpacity
                        style={[styles.pairingBtn, { marginTop: 4, alignSelf: 'flex-start' }]}
                        onPress={() => void handleIssueDeleteGrant(p.characterId!)}
                      >
                        <Text style={styles.pairingBtnText}>
                          {`[核發刪角授權碼：${p.characterName ?? p.characterId}]`}
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                ))
              )}
              {deleteGrantCode ? (
                <Text style={styles.pairingMeta}>{`刪角授權碼: ${deleteGrantCode}`}</Text>
              ) : null}
              <View style={styles.pairingInputRow}>
                <TextInput
                  style={styles.pairingInput}
                  value={pairingTokenInput}
                  onChangeText={setPairingTokenInput}
                  placeholder="輸入 Muse Token"
                  placeholderTextColor="#666666"
                />
                <TouchableOpacity style={styles.pairingBtn} onPress={handleApplyMuseToken}>
                  <Text style={styles.pairingBtnText}>[認領 Muse Token]</Text>
                </TouchableOpacity>
              </View>
              {claimedTokenOnce ? (
                <Text style={styles.pairingTokenOnce}>{`Token（請立即複製）：${claimedTokenOnce}`}</Text>
              ) : null}
              {pairingMessage ? (
                <Text style={styles.pairingMeta}>{pairingMessage}</Text>
              ) : null}
            </View>
          )}
        </View>
      )}

      {/* Slot Actions Panel */}
      <View style={styles.actionPanel}>
        {!isOwnerSpectator && showDeleteConfirm ? (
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
        ) : !isOwnerSpectator && showCreateConfirm ? (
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
              !isOwnerSpectator ? (
                <TouchableOpacity style={styles.primaryBtn} onPress={() => setShowCreateConfirm(true)}>
                  <Text style={styles.primaryBtnText}>[ 創建角色 ]</Text>
                </TouchableOpacity>
              ) : (
                <Text style={styles.pairingMeta}>等待 MUSE 透過 MCP 建立冒險者角色...</Text>
              )
            ) : (
              <>
                <TouchableOpacity style={styles.primaryBtn} onPress={handleSelect}>
                  <Text style={styles.primaryBtnText}>[ 進入 ]</Text>
                </TouchableOpacity>

                {!isOwnerSpectator && (
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => setShowDeleteConfirm(true)}>
                    <Text style={styles.deleteBtnText}>[ 刪除角色 ]</Text>
                  </TouchableOpacity>
                )}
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
  pairingBox: {
    borderWidth: 1,
    borderColor: '#2ecc71',
    backgroundColor: '#0d1410',
    padding: 10,
    marginBottom: 10,
  },
  pairingHeader: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 12,
    color: '#2ecc71',
    marginBottom: 4,
  },
  pairingBody: {
    gap: 6,
  },
  pairingMeta: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#d0d0d0',
  },
  pairingInputRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  pairingInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#444444',
    backgroundColor: '#0a0a0a',
    color: '#ffffff',
    fontFamily: 'monospace',
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  pairingBtn: {
    borderWidth: 1,
    borderColor: '#2ecc71',
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  pairingBtnText: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#2ecc71',
    fontWeight: 'bold',
  },
  pairingTokenOnce: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#f1c40f',
  },
});
