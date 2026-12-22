import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { fretboardLevelTitle, fretboardProgress } from '../engine/curriculum';
import type { Store } from '../engine/ports';
import type { Drill } from '../engine/practice';
import type { GuitarProfile } from '../instrument/guitarProfile';

type Props = { profile: GuitarProfile; store: Store; onPickDrill: (drill: Drill) => void };

/** Progress on each Track, the Silent Mode setting, and the Drills to start. */
export function HomeScreen({ profile, store, onPickDrill }: Props) {
  const [silentMode, setSilentMode] = useState(() => store.settings().silentMode);
  const progress = useMemo(() => fretboardProgress(profile, store.attempts(), store.cleared()), [profile, store]);
  const { level, stage, frets } = progress.stage;

  const toggleSilentMode = (on: boolean) => {
    store.saveSettings({ ...store.settings(), silentMode: on });
    setSilentMode(on);
  };

  return (
    <View style={styles.home}>
      <Text style={styles.title}>{profile.name}</Text>

      <View style={styles.track}>
        <Text style={styles.trackName}>Fretboard Track</Text>
        <Text style={styles.label}>
          {`${fretboardLevelTitle(level)} · Stage ${stage} (frets ${frets.from}–${frets.to})`}
        </Text>
        <Text style={styles.hint}>
          {progress.mastered
            ? 'Mastered'
            : `${progress.counted} of ${progress.total} Items toward Mastery`}
        </Text>
      </View>
      <View style={styles.track}>
        <Text style={styles.trackName}>Ear Track</Text>
        <Text style={styles.label}>Level 7A Degrees · Stage 1 (1, 3, 5 in major)</Text>
      </View>

      <View style={styles.setting}>
        <Text style={styles.label}>Silent Mode</Text>
        <Switch value={silentMode} onValueChange={toggleSilentMode} />
      </View>
      <DrillButton label="Name this fret" onPress={() => onPickDrill('name')} />
      {/* Find by Play needs the pitch module; until then Find runs in Silent Mode only. */}
      <DrillButton
        label="Find on string"
        disabled={!silentMode}
        onPress={() => onPickDrill('find')}
      />
      {!silentMode && <Text style={styles.hint}>Turn on Silent Mode to find notes by tap.</Text>}
      <DrillButton label="Degrees" onPress={() => onPickDrill('degree')} />
    </View>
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
  home: { gap: 16, marginTop: 8 },
  title: { fontSize: 16, fontWeight: '600' },
  track: { gap: 4, padding: 12, borderRadius: 10, backgroundColor: '#f6f8fa' },
  trackName: { fontSize: 13, fontWeight: '700', color: '#6b6b6b' },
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
  hint: { fontSize: 14, color: '#6b6b6b' },
});
