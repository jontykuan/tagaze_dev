import React, { useState, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { TERMINAL_COLORS } from '../../theme/terminal';
import { terminalStore } from '../../store/terminalStore';
import { StoryDialogueCard } from './story/StoryDialogueCard';
import { StoryChronicleTree } from './story/StoryChronicleTree';

export const StoryView: React.FC = () => {
  const [, setTick] = useState(0);
  const [viewingActId, setViewingActId] = useState<string | null>(null);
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <StoryChronicleTree
        onSelectAct={(actId) => setViewingActId(actId)}
      />
      <StoryDialogueCard
        viewingActId={viewingActId}
        onReturnCurrent={() => setViewingActId(null)}
      />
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
  }
});
