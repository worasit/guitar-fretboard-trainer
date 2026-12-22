import * as ScreenOrientation from 'expo-screen-orientation';
import { useEffect, useSyncExternalStore } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { midiAt } from '../engine/fretboard';
import type { PracticeEngine } from '../engine/practiceEngine';
import { pitchClassOf, spellingsOf } from '../engine/theory';
import type { GuitarProfile } from '../instrument/guitarProfile';
import { Neck } from '../neck/Neck';
import { ClearedBanner } from './ClearedBanner';

type Props = { engine: PracticeEngine; profile: GuitarProfile };

/** Landscape Find-on-string by Tap: whole-neck minimap, the Prompt's Stage fret window, one tappable string. Judging stays in the engine. */
export function FindOnStringScreen({ engine, profile }: Props) {
  const { clearedStage, prompt, feedback: anyFeedback } = useSyncExternalStore(
    engine.subscribe,
    engine.getState,
  );
  const feedback = anyFeedback?.direction === 'find' ? anyFeedback : null;

  useEffect(() => {
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);
    engine.start();
    return () => {
      engine.dispose();
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP);
    };
  }, [engine]);

  if (!prompt) return null;
  const { position } = prompt.item;
  const note = spellingsOf(pitchClassOf(midiAt(profile, position)))[0];

  return (
    <View style={styles.screen}>
      <Neck profile={profile} size="compact" positions={feedback?.positions} />

      {clearedStage && <ClearedBanner stage={clearedStage} />}
      <View style={styles.status}>
        <Text style={styles.prompt}>{`${note} on string ${position.string}`}</Text>
        {feedback && (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.feedbackText, { color: feedback.correct ? GREEN : RED }]}
          >
            {feedback.correct
              ? `✓ ${(feedback.responseMs / 1000).toFixed(1)} s`
              : feedback.tapped
                ? '✗ Here it is'
                : '✗ Time’s up — here it is'}
          </Text>
        )}
      </View>

      <Neck
        profile={profile}
        fretRange={prompt.stage.frets}
        positions={feedback?.positions}
        tappableString={position.string}
        onTapPosition={engine.answerTapPosition}
      />
    </View>
  );
}

const GREEN = '#1a7f37';
const RED = '#cf222e';

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 12 },
  status: { flexDirection: 'row', gap: 16, alignItems: 'center', justifyContent: 'center' },
  prompt: { fontSize: 22, fontWeight: '700', color: '#1f2933' },
  feedbackText: { fontSize: 20, fontWeight: '600' },
});
