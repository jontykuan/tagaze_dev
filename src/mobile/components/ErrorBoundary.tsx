import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../theme/terminal';
import { terminalStore } from '../store/terminalStore';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[CLIENT_CRASH] TAGAZE UI Uncaught Error:', error, errorInfo);
    this.setState({ error, errorInfo });

    try {
      if (typeof fetch !== 'undefined') {
        fetch('/api/telemetry/error', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            error: error.message,
            stack: error.stack,
            componentStack: errorInfo.componentStack,
            characterId: terminalStore.character?.id || null,
            userId: terminalStore.currentUser?.id || null,
            timestamp: new Date().toISOString()
          })
        }).catch(() => {});
      }
    } catch {}
  }

  private handleRecover = () => {
    try {
      terminalStore.setActiveTopTab('action');
      terminalStore.setGlobalMode('adventure');
    } catch (e) {
      console.error('[RECOVERY_FAILED]', e);
    }
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <View style={styles.errorCard}>
            <Text style={styles.title}>[系統異常 - 介面渲染防護攔截]</Text>
            <Text style={styles.desc}>
              介面在執行時遭遇非預期例外，崩潰資訊已自動回傳伺服器日誌。點選下方按鈕可安全退回公會並重置狀態：
            </Text>

            <ScrollView style={styles.errorBox}>
              <Text style={styles.errorText}>
                {this.state.error?.toString() || '未知異常'}
              </Text>
              {this.state.errorInfo?.componentStack && (
                <Text style={styles.stackText}>
                  {this.state.errorInfo.componentStack}
                </Text>
              )}
            </ScrollView>

            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.actionBtn} onPress={this.handleRecover}>
                <Text style={styles.actionBtnText}>[ ◀ 重置狀態並返回冒險公會 ]</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  errorCard: {
    width: '100%',
    maxWidth: 600,
    backgroundColor: '#110000',
    borderWidth: 1,
    borderColor: '#ff3333',
    padding: 16,
    borderRadius: 4,
  },
  title: {
    color: '#ff4444',
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  desc: {
    color: '#cccccc',
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    marginBottom: 12,
  },
  errorBox: {
    maxHeight: 200,
    backgroundColor: '#050000',
    borderWidth: 1,
    borderColor: '#441111',
    padding: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#ff8888',
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 11,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  stackText: {
    color: '#888888',
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 10,
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  actionBtn: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#2ecc71',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 2,
  },
  actionBtnText: {
    color: '#2ecc71',
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: 12,
    fontWeight: 'bold',
  },
});
