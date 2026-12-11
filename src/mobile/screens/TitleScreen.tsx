import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, ActivityIndicator, useWindowDimensions } from 'react-native';
import { terminalStore } from '../store/terminalStore';

const SAVED_EMAIL_KEY = 'tagaze_saved_email';

export const TitleScreen: React.FC = () => {
  const { width } = useWindowDimensions();
  // Monospace font: 53 chars wide. Available width is width - 40.
  const asciiFontSize = Math.max(6.5, Math.min(13, Math.floor((width - 40) / 36)));
  const asciiLineHeight = Math.max(9, Math.floor(asciiFontSize * 1.35));

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [rememberEmail, setRememberEmail] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const saved = window.localStorage.getItem(SAVED_EMAIL_KEY);
        if (saved) {
          setEmail(saved);
          setRememberEmail(true);
        }
      }
    } catch {}
  }, []);

  const handleAuthSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      setErrorMsg('請輸入電子郵件與密碼（本伺服器不支援訪客遊玩）。');
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const baseUrl = typeof window !== 'undefined' && window.location.hostname === 'localhost' && window.location.port !== '3000'
        ? 'http://localhost:3000'
        : '';
      const endpoint = authMode === 'login' ? '/api/auth/login' : '/api/auth/register';

      const res = await fetch(`${baseUrl}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password: password.trim() })
      });

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        setErrorMsg(`[伺服器回應異常 HTTP ${res.status}] 網路連線逾時或通道未就緒，請重試。`);
        setIsLoading(false);
        return;
      }

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || (authMode === 'login' ? '登入失敗，請確認帳號與密碼。' : '註冊失敗，該電子郵件可能已被使用。'));
        setIsLoading(false);
        return;
      }

      // Remember email if checked
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          if (rememberEmail) {
            window.localStorage.setItem(SAVED_EMAIL_KEY, email.trim());
          } else {
            window.localStorage.removeItem(SAVED_EMAIL_KEY);
          }
        }
      } catch {}

      // Set current user on store
      terminalStore.setAuthSession(data.user, data.token);

      // Load characters for this user from server
      try {
        await terminalStore.loadUserCharactersFromServer(data.user.id);
      } catch (loadErr) {
        console.warn('[TitleScreen] Failed to load characters:', loadErr);
      }

      terminalStore.setAppScreen('character_select');
    } catch (err: any) {
      console.error('[TitleScreen Auth Error]', err);
      setErrorMsg(`無法連線至遊戲認證伺服器 (${err?.message || '網路異常'})，請確認伺服器已啟動。`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.centerBox}>
        {/* Line by line ASCII Art Title */}
        <View style={styles.asciiWrapper}>
          <Text style={[styles.asciiLine, { fontSize: asciiFontSize, lineHeight: asciiLineHeight }]}>████████  █████   ██████   █████  ████████ ████████</Text>
          <Text style={[styles.asciiLine, { fontSize: asciiFontSize, lineHeight: asciiLineHeight }]}>   ██    ██   ██ ██       ██   ██      ██  ██      </Text>
          <Text style={[styles.asciiLine, { fontSize: asciiFontSize, lineHeight: asciiLineHeight }]}>   ██    ███████ ██   ███ ███████     ██   ██████  </Text>
          <Text style={[styles.asciiLine, { fontSize: asciiFontSize, lineHeight: asciiLineHeight }]}>   ██    ██   ██ ██    ██ ██   ██    ██    ██      </Text>
          <Text style={[styles.asciiLine, { fontSize: asciiFontSize, lineHeight: asciiLineHeight }]}>   ██    ██   ██  ██████  ██   ██   ██████ ████████</Text>
        </View>
        <Text style={styles.subtitle}>ALPHA NETWORK BUILD</Text>
      </View>

      {/* Login & Character Select Actions */}
      <View style={styles.bottomBox}>
        {/* Auth Mode Toggle Tabs */}
        <View style={styles.modeToggleRow}>
          <TouchableOpacity
            style={[styles.modeTab, authMode === 'login' && styles.modeTabActive]}
            onPress={() => { setAuthMode('login'); setErrorMsg(null); }}
          >
            <Text style={[styles.modeTabText, authMode === 'login' && styles.modeTabTextActive]}>
              [ 帳號登入 ]
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeTab, authMode === 'register' && styles.modeTabActive]}
            onPress={() => { setAuthMode('register'); setErrorMsg(null); }}
          >
            <Text style={[styles.modeTabText, authMode === 'register' && styles.modeTabTextActive]}>
              [ 註冊新帳號 ]
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>電子郵件：</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="請輸入 Email"
            placeholderTextColor="#555555"
            autoCapitalize="none"
          />

          <Text style={styles.label}>密碼：</Text>
          <TextInput
            style={styles.input}
            value={password}
            onChangeText={setPassword}
            placeholder="請輸入密碼"
            placeholderTextColor="#555555"
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.rememberRow}
            onPress={() => setRememberEmail(!rememberEmail)}
            activeOpacity={0.7}
          >
            <Text style={styles.rememberText}>
              {rememberEmail ? '[X]' : '[ ]'} 記憶此帳號 (Email)
            </Text>
          </TouchableOpacity>

          {errorMsg && <Text style={styles.errorText}>[錯誤] {errorMsg}</Text>}
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.loginBtn}
          onPress={handleAuthSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#2ecc71" />
          ) : (
            <Text style={styles.loginBtnText}>
              {authMode === 'login' ? '[ 登入帳號並載入存檔 ]' : '[ 建立新帳號並登入 ]'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  asciiWrapper: {
    alignItems: 'center',
    marginBottom: 10,
  },
  asciiLine: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    color: '#2ecc71',
    textAlign: 'center',
    
    letterSpacing: 0,
  },
  subtitle: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#666666',
    letterSpacing: 2,
    marginTop: 8,
  },
  bottomBox: {
    width: '100%',
    maxWidth: 320,
    alignItems: 'center',
  },
  modeToggleRow: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 12,
    gap: 8,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#333333',
    alignItems: 'center',
    backgroundColor: '#0a0d12',
  },
  modeTabActive: {
    borderColor: '#2ecc71',
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
  },
  modeTabText: {
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#888888',
  },
  modeTabTextActive: {
    color: '#2ecc71',
    fontWeight: 'bold',
  },
  formGroup: {
    width: '100%',
    marginBottom: 14,
  },
  label: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#888888',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#0a0d12',
    borderWidth: 1,
    borderColor: '#333333',
    paddingVertical: 6,
    paddingHorizontal: 8,
    fontFamily: 'monospace',
    fontSize: 12,
    color: '#d0d0d0',
    marginBottom: 8,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: 2,
  },
  rememberText: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#95a5a6',
  },
  errorText: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#e74c3c',
    marginBottom: 4,
  },
  loginBtn: {
    width: '100%',
    backgroundColor: '#111111',
    borderWidth: 1,
    borderColor: '#2ecc71',
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: 'center',
  },
  loginBtnText: {
    fontFamily: 'monospace',
    fontWeight: 'bold',
    fontSize: 15,
    color: '#2ecc71',
    letterSpacing: 3,
  },
});
