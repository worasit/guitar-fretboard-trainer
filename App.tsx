import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { type Position, STRAT } from './src/instrument/guitarProfile';
import { type FretRange, Neck, type StringOrder } from './src/neck/Neck';

const STAGE_1: FretRange = { from: 0, to: 12 };

/** Demo screen: the Strat's neck, with toggles for window and string order. */
export default function App() {
  const [wholeNeck, setWholeNeck] = useState(false);
  const [stringOrder, setStringOrder] = useState<StringOrder>('highOnTop');
  const [tapped, setTapped] = useState<Position[]>([]);

  const toggleTapped = (position: Position) =>
    setTapped((current) =>
      current.some((p) => p.string === position.string && p.fret === position.fret)
        ? current.filter((p) => p.string !== position.string || p.fret !== position.fret)
        : [...current, position],
    );

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.screen}>
        <Text style={styles.title}>{STRAT.name}</Text>
        <View style={styles.controls}>
          <Toggle
            label={wholeNeck ? 'Whole neck' : 'Stage 1 (0–12)'}
            onPress={() => setWholeNeck((value) => !value)}
          />
          <Toggle
            label={stringOrder === 'highOnTop' ? 'High E on top' : 'Low E on top'}
            onPress={() =>
              setStringOrder((order) => (order === 'highOnTop' ? 'lowOnTop' : 'highOnTop'))
            }
          />
          <Toggle label="Clear" onPress={() => setTapped([])} />
        </View>
        <Neck
          profile={STRAT}
          fretRange={wholeNeck ? undefined : STAGE_1}
          stringOrder={stringOrder}
          positions={tapped}
          onTapPosition={toggleTapped}
        />
        <StatusBar style="auto" />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function Toggle({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.toggle}>
      <Text style={styles.toggleText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', paddingHorizontal: 16, gap: 12 },
  title: { fontSize: 16, fontWeight: '600', marginTop: 8 },
  controls: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  toggle: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#eef2f7',
  },
  toggleText: { fontSize: 14, color: '#1f2933' },
});
