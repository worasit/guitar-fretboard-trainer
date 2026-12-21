import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { createPracticeEngine } from './src/engine/practiceEngine';
import { STRAT } from './src/instrument/guitarProfile';
import { NameThisFretScreen } from './src/screens/NameThisFretScreen';
import { systemPorts } from './src/systemPorts';

export default function App() {
  const [engine] = useState(() => createPracticeEngine({ profile: STRAT, ports: systemPorts() }));

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <Text style={styles.title}>{STRAT.name}</Text>
        <NameThisFretScreen engine={engine} profile={STRAT} />
        <StatusBar style="auto" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 16, gap: 12 },
  title: { fontSize: 16, fontWeight: '600', marginTop: 8 },
});
