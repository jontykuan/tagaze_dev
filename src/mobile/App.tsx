import React, { useState, useEffect } from 'react';
import { View, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { TERMINAL_COLORS } from './theme/terminal';
import { terminalStore } from './store/terminalStore';
import { TitleScreen } from './screens/TitleScreen';
import { CharacterSelectScreen } from './screens/CharacterSelectScreen';
import { GameScreen } from './screens/GameScreen';
import { ForumScreen } from './screens/ForumScreen';
import { BottomGlobalBar } from './components/terminal/BottomGlobalBar';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [, setTick] = useState<number>(0);

  useEffect(() => {
    terminalStore.autoRehydrateSession();
    const unsubscribe = terminalStore.subscribe(() => {
      setTick(t => t + 1);
    });
    return () => unsubscribe();
  }, []);

  return (
    <ErrorBoundary>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#000000" />
        <View style={styles.container}>
          {/* Screen Router */}
          {terminalStore.appScreen === 'title' ? (
            <TitleScreen />
          ) : terminalStore.appScreen === 'character_select' ? (
            <CharacterSelectScreen />
          ) : (
            /* Main In-Game Viewport */
            <>
              <View style={styles.mainContent}>
                {terminalStore.globalMode === 'adventure' ? (
                  <GameScreen />
                ) : (
                  <ForumScreen />
                )}
              </View>

              {/* Bottom Global Bar */}
              <BottomGlobalBar
                currentMode={terminalStore.globalMode}
                adventureAlert={terminalStore.alerts.adventure}
                forumAlert={terminalStore.alerts.forum}
                onSelectMode={(mode) => terminalStore.setGlobalMode(mode)}
                onHomePress={() => {
                  terminalStore.logout();
                }}
              />
            </>
          )}
        </View>
      </SafeAreaView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a0d12',
    userSelect: 'none',
  } as any,
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    backgroundColor: '#000000',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: '#21262d',
    userSelect: 'none',
  } as any,
  mainContent: {
    flex: 1,
  }
});
