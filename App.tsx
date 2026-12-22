import * as ScreenOrientation from 'expo-screen-orientation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { createDegreeEngine } from './src/engine/degreeEngine';
import type { Drill } from './src/engine/practice';
import { createPracticeEngine } from './src/engine/practiceEngine';
import { STRAT } from './src/instrument/guitarProfile';
import { DegreesScreen } from './src/screens/DegreesScreen';
import { FindOnStringScreen } from './src/screens/FindOnStringScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { NameThisFretScreen } from './src/screens/NameThisFretScreen';
import { systemPorts } from './src/systemPorts';

export default function App() {
  const [ports] = useState(systemPorts);
  const [drill, setDrill] = useState<Drill | null>(null);
  const engine = useMemo(
    () => (drill === 'name' || drill === 'find' ? createPracticeEngine({ profile: STRAT, ports, drill }) : null),
    [drill, ports],
  );
  const degreeEngine = useMemo(() => (drill === 'degree' ? createDegreeEngine({ ports }) : null), [drill, ports]);

  // Portrait everywhere except Find-on-string by Tap, which locks landscape itself.
  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
  }, []);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        {drill ? (
          <>
            <Pressable accessibilityRole="button" onPress={() => setDrill(null)}>
              <Text style={styles.back}>‹ Drills</Text>
            </Pressable>
            {degreeEngine && <DegreesScreen engine={degreeEngine} />}
            {engine && drill === 'find' && <FindOnStringScreen engine={engine} profile={STRAT} />}
            {engine && drill === 'name' && <NameThisFretScreen engine={engine} profile={STRAT} />}
          </>
        ) : (
          <HomeScreen profile={STRAT} store={ports.store} onPickDrill={setDrill} />
        )}
        <StatusBar style="auto" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 16, gap: 12 },
  back: { fontSize: 16, color: '#1f6feb', marginTop: 8 },
});
