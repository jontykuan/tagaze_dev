import React, { useState, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, Text, View } from 'react-native';
import { TERMINAL_COLORS, TERMINAL_TYPOGRAPHY } from '../../theme/terminal';
import { terminalStore } from '../../store/terminalStore';
import { StoryDialogueCard } from './story/StoryDialogueCard';
import { StoryChronicleTree } from './story/StoryChronicleTree';
import { SpectatorLiveFeed } from './story/SpectatorLiveFeed';

export const StoryView: React.FC = () => {
  const [, setTick] = useState(0);
  const [viewingActId, setViewingActId] = useState<string | null>(null);
  const [showStoryReview, setShowStoryReview] = useState<boolean>(true);
  const currentActId = terminalStore.currentStoryActId;
  const prevActIdRef = useRef(currentActId);

  useEffect(() => {
    if (prevActIdRef.current !== currentActId) {
      prevActIdRef.current = currentActId;
      setViewingActId(null);
    }
  }, [currentActId]);

  useEffect(() => {
    const unsubscribe = terminalStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!terminalStore.authToken || terminalStore.activeTopTab !== 'story') {
      return;
    }
    void terminalStore.fetchSpectatorFeed();
    const timer = setInterval(() => {
      if (terminalStore.authToken && terminalStore.activeTopTab === 'story') {
        void terminalStore.fetchSpectatorFeed();
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [terminalStore.authToken, terminalStore.activeTopTab]);

  const feed = terminalStore.spectatorFeed;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <SpectatorLiveFeed
        feed={feed}
        loading={terminalStore.spectatorFeedLoading}
        onRefresh={() => { void terminalStore.fetchSpectatorFeed(); }}
      />
      <View style={styles.reviewSection}>
        {feed && feed.character && (
          <TouchableOpacity
            style={styles.reviewToggle}
            onPress={() => setShowStoryReview((prev) => !prev)}
          >
            <Text style={styles.reviewToggleText}>
              {showStoryReview ? '▼ [劇情回顧]' : '▶ [劇情回顧]'}
            </Text>
          </TouchableOpacity>
        )}
        {showStoryReview && (
          <>
            <StoryChronicleTree
              onSelectAct={(actId) => setViewingActId(actId)}
            />
            <StoryDialogueCard
              viewingActId={viewingActId}
              onReturnCurrent={() => setViewingActId(null)}
            />
          </>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TERMINAL_COLORS.bg,
  },
  contentContainer: {
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: 12,
  },
  reviewSection: {
    flexGrow: 1,
  },
  reviewToggle: {
    paddingVertical: 6,
    marginBottom: 4,
  },
  reviewToggleText: {
    color: TERMINAL_COLORS.textSecondary,
    fontFamily: TERMINAL_TYPOGRAPHY.fontMonoBold,
    fontSize: 12,
  }
});
