import { useEffect, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { PracticeEngine } from '../engine/practiceEngine';
import { PITCH_CLASSES, spellingsOf } from '../engine/theory';
import type { GuitarProfile } from '../instrument/guitarProfile';
import { type FretRange, Neck } from '../neck/Neck';
import { MasteredBanner } from './MasteredBanner';

/** Frets shown in the zoom around the highlighted Position. */
const ZOOM_FRETS = 5;

/** A contiguous run of frets around `fret`, kept on the neck. */
const zoomAround = (fret: number, profile: GuitarProfile): FretRange => {
  const centred = fret - Math.floor(ZOOM_FRETS / 2);
  const from = Math.min(Math.max(centred, 0), profile.fretCount - ZOOM_FRETS + 1);
  return { from, to: from + ZOOM_FRETS - 1 };
};

type Props = { engine: PracticeEngine; profile: GuitarProfile };

/** Portrait Name-this-fret: overview strip, zoom, and 12 note buttons. Judging stays in the engine. */
export function NameThisFretScreen({ engine, profile }: Props) {
  const { masteredStage, prompt, feedback: anyFeedback } = useSyncExternalStore(
    engine.subscribe,
    engine.getState,
  );
  const feedback = anyFeedback?.direction === 'name' ? anyFeedback : null;

  useEffect(() => {
    engine.start();
    return engine.dispose;
  }, [engine]);

  if (!prompt) return null;
  const { position } = prompt.item;
  const expectedName = feedback && spellingsOf(feedback.expected).join(' / ');

  return (
    <View style={styles.screen}>
      <Neck profile={profile} size="compact" positions={[position]} />
      <Neck
        profile={profile}
        fretRange={zoomAround(position.fret, profile)}
        positions={[position]}
      />

      {masteredStage && <MasteredBanner stage={masteredStage} />}
      <View style={styles.feedback}>
        {feedback ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.feedbackText, { color: feedback.correct ? GREEN : RED }]}
          >
            {feedback.correct
              ? `✓ ${expectedName} · ${(feedback.responseMs / 1000).toFixed(1)} s`
              : `✗ It's ${expectedName}`}
          </Text>
        ) : (
          <Text style={styles.feedbackText}>Name the highlighted note</Text>
        )}
      </View>

      <View style={styles.buttons}>
        {PITCH_CLASSES.map((pitchClass) => {
          const label = spellingsOf(pitchClass).join('/');
          const isAnswer = feedback && pitchClass === feedback.expected;
          const isWrongTap = feedback && !feedback.correct && pitchClass === feedback.tapped;
          return (
            <Pressable
              key={pitchClass}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => engine.answerTap(spellingsOf(pitchClass)[0])}
              style={[
                styles.button,
                isAnswer && { backgroundColor: GREEN },
                isWrongTap && { backgroundColor: RED },
              ]}
            >
              <Text style={[styles.buttonText, (isAnswer || isWrongTap) && styles.onColor]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const GREEN = '#1a7f37';
const RED = '#cf222e';

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 16 },
  feedback: { minHeight: 32, justifyContent: 'center', alignItems: 'center' },
  feedbackText: { fontSize: 20, fontWeight: '600', color: '#1f2933' },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  // 4 × 3 grid; every button is well over the 44 pt minimum tap target.
  button: {
    width: '23%',
    minHeight: 52,
    borderRadius: 10,
    backgroundColor: '#eef2f7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: { fontSize: 18, fontWeight: '600', color: '#1f2933' },
  onColor: { color: '#fff' },
});
