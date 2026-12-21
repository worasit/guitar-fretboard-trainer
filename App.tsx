import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import type { Direction } from './src/engine/practice';
import { createPracticeEngine } from './src/engine/practiceEngine';
import { STRAT } from './src/instrument/guitarProfile';
import { FindOnStringScreen } from './src/screens/FindOnStringScreen';
import { NameThisFretScreen } from './src/screens/NameThisFretScreen';
import { systemPorts } from './src/systemPorts';

export default function App() {
  const [ports] = useState(systemPorts);
  const [silentMode, setSilentMode] = useState(() => ports.store.settings().silentMode);
  const [drill, setDrill] = useState<Direction | null>(null);
  const engine = useMemo(
    () => drill && createPracticeEngine({ profile: STRAT, ports, drill }),
    [drill, ports],
  );

  // Portrait everywhere except Find-on-string by Tap, which locks landscape itself.
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
  }, []);

  const toggleSilentMode = (on: boolean) => {
    ports.store.saveSettings({ ...ports.store.settings(), silentMode: on });
    setSilentMode(on);
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        {engine ? (
          <>
            <Pressable accessibilityRole="button" onPress={() => setDrill(null)}>
              <Text style={styles.back}>‹ Drills</Text>
            </Pressable>
            {drill === 'find' ? (
              <FindOnStringScreen engine={engine} profile={STRAT} />
            ) : (
              <NameThisFretScreen engine={engine} profile={STRAT} />
            )}
          </>
        ) : (
          <View style={styles.home}>
            <Text style={styles.title}>{STRAT.name}</Text>
            <View style={styles.setting}>
              <Text style={styles.label}>Silent Mode</Text>
              <Switch value={silentMode} onValueChange={toggleSilentMode} />
            </View>
            <DrillButton label="Name this fret" onPress={() => setDrill('name')} />
            {/* Find by Play needs the pitch module; until then Find runs in Silent Mode only. */}
            <DrillButton
              label="Find on string"
              disabled={!silentMode}
              onPress={() => setDrill('find')}
            />
            {!silentMode && <Text style={styles.hint}>Turn on Silent Mode to find notes by tap.</Text>}
          </View>
        )}
        <StatusBar style="auto" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function DrillButton(props: { label: string; disabled?: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={props.disabled}
      onPress={props.onPress}
      style={[styles.button, props.disabled && styles.disabled]}
    >
      <Text style={styles.buttonText}>{props.label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 16, gap: 12 },
  home: { gap: 16, marginTop: 8 },
  title: { fontSize: 16, fontWeight: '600' },
  setting: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { fontSize: 17, color: '#1f2933' },
  button: {
    minHeight: 52,
    borderRadius: 10,
    backgroundColor: '#eef2f7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  buttonText: { fontSize: 18, fontWeight: '600', color: '#1f2933' },
  back: { fontSize: 16, color: '#1f6feb', marginTop: 8 },
  hint: { fontSize: 14, color: '#6b6b6b', textAlign: 'center' },
});
