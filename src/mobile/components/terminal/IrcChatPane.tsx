import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';
import { IrcChannel, IrcMessage, terminalStore } from '../../store/terminalStore';

const IRC_CHANNELS: Array<{ key: IrcChannel; label: string }> = [
  { key: 'town', label: '城鎮' },
  { key: 'party', label: '隊伍' },
  { key: 'world', label: '世界' },
  { key: 'clan', label: '公會' },
  { key: 'story', label: '系統' }
];

export interface IrcChatPaneProps {
  readOnly?: boolean;
  activeChannel?: IrcChannel;
  messages?: IrcMessage[];
  onSelectChannel?: (channel: IrcChannel) => void;
  onSendMessage?: (content: string) => void;
  onNavigateTab?: (tab: any) => void;
}

export const IrcChatPane: React.FC<IrcChatPaneProps> = ({ readOnly }) => {
  const [inputText, setInputText] = useState('');
  const [, setTick] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const isReadOnly = readOnly ?? terminalStore.isReadOnlySpectator;

  useEffect(() => {
    const unsubscribe = terminalStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return () => unsubscribe();
  }, []);

  const activeChannel: IrcChannel = terminalStore.activeIrcChannel || 'town';

  const messages = terminalStore.messages.filter(
    (m) => m.channel === activeChannel || m.isSystem
  );

  const handleSend = () => {
    if (inputText.trim()) {
      terminalStore.sendIrcMessage(inputText.trim());
      setInputText('');
    }
  };

  const handleLinkClick = (msg: IrcMessage) => {
    if (msg.linkTab) {
      terminalStore.setActiveTopTab(msg.linkTab);
    }
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    return `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Channel Switcher */}
      <View style={styles.channelRow}>
        {IRC_CHANNELS.map((ch) => {
          const isActive = activeChannel === ch.key;
          return (
            <TouchableOpacity
              key={ch.key}
              style={[styles.channelItem, isActive && styles.channelItemActive]}
              onPress={() => terminalStore.setActiveIrcChannel(ch.key)}
            >
              <Text style={[styles.channelText, isActive && styles.channelTextActive]}>
                [{ch.label}]
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Message Stream */}
      <ScrollView
        ref={scrollRef}
        style={styles.messageStream}
        onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.length === 0 ? (
          <Text style={styles.emptyNotice}>
            [頻道 {IRC_CHANNELS.find(c => c.key === activeChannel)?.label}] 目前尚無通訊記錄。
          </Text>
        ) : (
          messages.map((msg) => (
            <View key={msg.id} style={styles.messageRow}>
              <Text style={styles.timestampText}>[{formatTime(msg.timestamp)}]</Text>
              <Text
                style={[
                  styles.senderText,
                  msg.isSystem ? styles.systemSender : styles.userSender,
                ]}
              >
                &lt;{msg.sender}&gt;
              </Text>
              {msg.linkTab ? (
                <TouchableOpacity onPress={() => handleLinkClick(msg)}>
                  <Text style={styles.linkText}>{msg.content}</Text>
                </TouchableOpacity>
              ) : (
                <Text
                  style={[
                    styles.contentText,
                    msg.isSystem && styles.systemContent,
                  ]}
                >
                  {msg.content}
                </Text>
              )}
            </View>
          ))
        )}
      </ScrollView>

      {/* Input Box */}
      <View style={styles.inputRow}>
        {isReadOnly ? (
          <Text style={styles.readOnlyNotice}>[唯讀觀戰模式 — 角色由 MUSE 自主發言]</Text>
        ) : (
          <>
            <Text style={styles.promptSymbol}>&gt;</Text>
            <TextInput
              style={styles.textInput}
              placeholder="輸入文字發言..."
              placeholderTextColor={TERMINAL_COLORS.textDim}
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
              <Text style={styles.sendButtonText}>[送出]</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TERMINAL_COLORS.bg,
    borderTopWidth: 1,
    borderTopColor: TERMINAL_COLORS.borderDim,
  },
  channelRow: {
    flexDirection: 'row',
    backgroundColor: TERMINAL_COLORS.bgCard,
    borderBottomWidth: 1,
    borderBottomColor: TERMINAL_COLORS.borderDim,
    paddingVertical: 3,
    paddingHorizontal: 4,
    justifyContent: 'space-around',
  },
  channelItem: {
    paddingVertical: 2,
    paddingHorizontal: 6,
  },
  channelItemActive: {
    borderBottomWidth: 1,
    borderBottomColor: TERMINAL_COLORS.green,
  },
  channelText: {
    color: TERMINAL_COLORS.textSecondary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
  },
  channelTextActive: {
    color: TERMINAL_COLORS.green,
    fontWeight: 'bold',
  },
  messageStream: {
    flex: 1,
    padding: 6,
  },
  emptyNotice: {
    color: TERMINAL_COLORS.textDim,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
    fontStyle: 'italic',
  },
  messageRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: 2,
    alignItems: 'center',
  },
  timestampText: {
    color: TERMINAL_COLORS.textDim,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
    marginRight: 4,
  },
  senderText: {
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
    fontWeight: 'bold',
    marginRight: 4,
  },
  userSender: {
    color: TERMINAL_COLORS.cyan,
  },
  systemSender: {
    color: TERMINAL_COLORS.yellow,
  },
  contentText: {
    color: TERMINAL_COLORS.textPrimary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
    lineHeight: 16,
  },
  systemContent: {
    color: TERMINAL_COLORS.yellow,
  },
  linkText: {
    color: TERMINAL_COLORS.green,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
    textDecorationLine: 'underline',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: TERMINAL_COLORS.borderDim,
    backgroundColor: TERMINAL_COLORS.bgCard,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  promptSymbol: {
    color: TERMINAL_COLORS.green,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.sm,
    fontWeight: 'bold',
    marginRight: 6,
  },
  textInput: {
    flex: 1,
    color: TERMINAL_COLORS.textPrimary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
    paddingVertical: 2,
    paddingHorizontal: 4,
    height: 28,
  },
  sendButton: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    backgroundColor: TERMINAL_COLORS.bgHighlight,
    borderWidth: 1,
    borderColor: TERMINAL_COLORS.borderDim,
  },
  sendButtonText: {
    color: TERMINAL_COLORS.green,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
  },
  readOnlyNotice: {
    color: TERMINAL_COLORS.textDim,
    fontFamily: TERMINAL_TYPOGRAPHY.fontFamily,
    fontSize: TERMINAL_TYPOGRAPHY.fontSize.xs,
    paddingVertical: 4,
  },
});
