import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Modal, ActivityIndicator } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../../theme/terminal';
import { terminalStore } from '../../../store/terminalStore';

interface LoginModalProps {
  visible: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ visible, onClose }) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<any | null>(null);
  const [characterList, setCharacterList] = useState<any[]>([]);

  const handleLogin = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      // In web, fetch against relative /api/auth/login or localhost:3000
      const baseUrl = typeof window !== 'undefined' && window.location.origin.includes('localhost')
        ? 'http://localhost:3000'
        : '';
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const res = await fetch(`${baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: password.trim() })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.message || '登入失敗，請檢查帳號或密碼。');
        setIsLoading(false);
        return;
      }

      setLoggedInUser(data.user);
      setCharacterList(data.characters || []);
    } catch {
      setErrorMsg('無法連接驗證伺服器，請確認伺服器已啟動。');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectCharacter = (char: any) => {
    // Synchronize character and full snapshot into terminalStore
    terminalStore.currentUser = loggedInUser;
    terminalStore.character = {
      ...terminalStore.character,
      ...char,
      name: char.name || char.playerName || '冒險者',
      silver: char.silver ?? 1500,
      level: char.level ?? 1,
      flags: char.flags || {}
    };
    if (char.inventory) (terminalStore as any).inventory = char.inventory;
    if (char.learnedSkills) terminalStore.learnedSkills = char.learnedSkills;
    if (char.equippedSkills) terminalStore.equippedSkills = char.equippedSkills;
    if (char.currentStoryActId) terminalStore.currentStoryActId = char.currentStoryActId;
    if (char.currentStoryNodeIndex !== undefined) terminalStore.currentStoryNodeIndex = char.currentStoryNodeIndex;
    if (char.completedActs) terminalStore.completedActs = char.completedActs;

    terminalStore.refreshCharacterSlots();
    terminalStore.logSystemEvent(`[系統] 已登入角色 [${char.name || char.playerName}]。`, 'menu');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          <Text style={styles.title}>TAGAZE 內部測試登入</Text>
          <Text style={styles.subtitle}>伺服器節點：Alpha Test Node</Text>

          {!loggedInUser ? (
            <View style={styles.formBox}>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
                <TouchableOpacity
                  style={[styles.actionBtn, { flex: 1, marginTop: 0, opacity: authMode === 'login' ? 1 : 0.5 }]}
                  onPress={() => { setAuthMode('login'); setErrorMsg(null); }}
                >
                  <Text style={styles.actionBtnText}>[帳號登入]</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { flex: 1, marginTop: 0, opacity: authMode === 'register' ? 1 : 0.5 }]}
                  onPress={() => { setAuthMode('register'); setErrorMsg(null); }}
                >
                  <Text style={styles.actionBtnText}>[註冊新帳號]</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.label}>電子郵件：</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="請輸入您的 Email"
                placeholderTextColor={TERMINAL_COLORS.textDim}
                autoCapitalize="none"
              />

              <Text style={styles.label}>密碼：</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="請輸入密碼"
                placeholderTextColor={TERMINAL_COLORS.textDim}
                secureTextEntry
              />

              {errorMsg && <Text style={styles.errorText}>[錯誤] {errorMsg}</Text>}

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={handleLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={TERMINAL_COLORS.accent} />
                ) : (
                  <Text style={styles.actionBtnText}>{authMode === 'login' ? '[登入遊戲]' : '[建立新帳號並登入]'}</Text>
                )}
              </TouchableOpacity>

              <View style={styles.hintBox}>
                <Text style={styles.hintTitle}>[登入說明]：</Text>
                <Text style={styles.hintText}>- 請輸入您向主辦方提供的 Email</Text>
                <Text style={styles.hintText}>- 初次遊玩請點選 [註冊新帳號] 自訂電子郵件與密碼</Text>
              </View>
            </View>
          ) : (
            <View style={styles.formBox}>
              <Text style={styles.successLabel}>已登入帳號：{loggedInUser.email}</Text>
              {characterList.length === 0 ? (
                <View style={{ marginVertical: 8 }}>
                  <Text style={{ fontFamily: TERMINAL_TYPOGRAPHY.fontFamily, fontSize: 11, color: TERMINAL_COLORS.yellow, marginBottom: 8 }}>
                    此帳號目前尚未建立任何角色。
                  </Text>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => {
                      terminalStore.resetAccountData();
                      terminalStore.setActiveTopTab('story');
                      terminalStore.logSystemEvent('[系統] 帳號登入成功，建立角色或選擇角色進入TAGAZE。', 'story');
                      onClose();
                    }}
                  >
                    <Text style={styles.actionBtnText}>[建立新角色並進入遊戲]</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Text style={styles.sectionHeader}>選擇登入角色：</Text>
                  {characterList.map((c) => (
                    <TouchableOpacity
                      key={c.id}
                      style={styles.characterCard}
                      onPress={() => handleSelectCharacter(c)}
                    >
                      <Text style={styles.charName}>
                        [{c.playerName}] (Lv.{c.level} / {c.background || '冒險者'})
                      </Text>
                      <Text style={styles.charMeta}>
                        銀幣：{c.silver} | 聲望：{c.reputation} | 斯提爾憑證：{c.flags?.stir_secret_unlocked ? '[已持有]' : '[未取得]'}
                      </Text>
                    </TouchableOpacity>
                  ))}
                  {characterList.length < 3 && (
                    <TouchableOpacity
                      style={[styles.actionBtn, { marginTop: 4 }]}
                      onPress={() => {
                        terminalStore.resetAccountData();
                        terminalStore.setActiveTopTab('story');
                        terminalStore.logSystemEvent('[系統] 請建立您的新角色。', 'story');
                        onClose();
                      }}
                    >
                      <Text style={styles.actionBtnText}>[+ 建立新角色 ({characterList.length + 1}/3)]</Text>
                    </TouchableOpacity>
                  )}
                </>
              )}

              <TouchableOpacity
                style={[styles.actionBtn, { marginTop: 12 }]}
                onPress={() => setLoggedInUser(null)}
              >
                <Text style={styles.actionBtnText}>[切換其他帳號]</Text>
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeBtnText}>[關閉視窗]</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16
  },
  modalBox: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    padding: 16
  },
  title: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 14,
    color: TERMINAL_COLORS.accent,
    textAlign: 'center',
    marginBottom: 4
  },
  subtitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim,
    textAlign: 'center',
    marginBottom: 12
  },
  formBox: {
    marginVertical: 6
  },
  label: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4
  },
  input: {
    backgroundColor: '#0a0d12',
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.border,
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 10
  },
  errorText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.danger,
    marginBottom: 8
  },
  actionBtn: {
    backgroundColor: 'rgba(46, 204, 113, 0.2)',
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.accent,
    paddingVertical: 8,
    alignItems: 'center',
    marginBottom: 8
  },
  actionBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent
  },
  hintBox: {
    marginTop: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#30363d',
    backgroundColor: '#0d1117'
  },
  hintTitle: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 11,
    color: TERMINAL_COLORS.yellow,
    marginBottom: 4
  },
  hintText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: TERMINAL_COLORS.textDim,
    lineHeight: 14
  },
  successLabel: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.accent,
    marginBottom: 8
  },
  sectionHeader: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textSecondary,
    marginBottom: 8
  },
  characterCard: {
    backgroundColor: '#161b22',
    borderWidth: 1,
    borderColor: '#30363d',
    padding: 10,
    marginBottom: 8
  },
  charName: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamilyBold,
    fontSize: 12,
    color: TERMINAL_COLORS.textPrimary,
    marginBottom: 4
  },
  charMeta: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
    color: TERMINAL_COLORS.textDim
  },
  closeBtn: {
    alignItems: 'center',
    marginTop: 8
  },
  closeBtnText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    color: TERMINAL_COLORS.textDim
  }
});
