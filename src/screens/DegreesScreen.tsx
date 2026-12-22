import { useEffect, useSyncExternalStore } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { DegreeEngine } from '../engine/degreeEngine';

type Props = { engine: DegreeEngine };

/** 7A Degrees by Tap: hear a Cadence and one note, tap its Degree. Judging and playback stay in the engine. */
export function DegreesScreen({ engine }: Props) {
  const { prompt, playing, playbackFailed, feedback } = useSyncExternalStore(engine.subscribe, engine.getState);

  useEffect(() => {
    engine.start();
    return engine.dispose;
  }, [engine]);

  if (!prompt) return null;
  const { level, stage, degrees } = prompt.stage;
  const answering = !playing && !feedback && prompt.shownAt !== null;

  return (
    <View style={styles.screen}>
      <Text style={styles.stage}>{`Level ${level} Degrees · Stage ${stage}`}</Text>

      <View style={styles.status}>
        {feedback ? (
          <Text
            accessibilityLiveRegion="polite"
            style={[styles.statusText, { color: feedback.correct ? GREEN : RED }]}
          >
            {feedback.correct
              ? `✓ ${feedback.expected} in ${feedback.key} · ${(feedback.responseMs / 1000).toFixed(1)} s`
              : `✗ It’s ${feedback.expected} in ${feedback.key}`}
          </Text>
        ) : playbackFailed ? (
          <Text accessibilityLiveRegion="polite" style={styles.statusText}>
            Couldn’t play the sound. Tap Replay.
          </Text>
        ) : (
          <Text style={styles.statusText}>{answering ? 'Which Degree?' : 'Listen…'}</Text>
        )}
      </View>

      <View style={styles.buttons}>
        {degrees.map((degree) => {
          const isAnswer = feedback && degree === feedback.expected;
          const isWrongTap = feedback && !feedback.correct && degree === feedback.answer;
          return (
            <Pressable
              key={degree}
              accessibilityRole="button"
              accessibilityLabel={`Degree ${degree}`}
              accessibilityState={{ disabled: !answering }}
              onPress={() => engine.answerDegree(degree)}
              style={[
                styles.degree,
                isAnswer && { backgroundColor: GREEN },
                isWrongTap && { backgroundColor: RED },
              ]}
            >
              <Text style={[styles.degreeText, (isAnswer || isWrongTap) && styles.onColor]}>{degree}</Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Replay"
        accessibilityState={{ disabled: playing }}
        onPress={engine.replay}
        style={[styles.replay, playing && styles.disabled]}
      >
        <Text style={styles.replayText}>↻ Replay</Text>
      </Pressable>
    </View>
  );
}

const GREEN = '#1a7f37';
const RED = '#cf222e';

const styles = StyleSheet.create({
  screen: { flex: 1, gap: 24, marginTop: 8 },
  stage: { fontSize: 15, fontWeight: '600', color: '#6b6b6b' },
  status: { minHeight: 32, justifyContent: 'center', alignItems: 'center' },
  statusText: { fontSize: 22, fontWeight: '600', color: '#1f2933' },
  buttons: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  degree: {
    flex: 1,
    minHeight: 72,
    borderRadius: 12,
    backgroundColor: '#eef2f7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  degreeText: { fontSize: 28, fontWeight: '700', color: '#1f2933' },
  onColor: { color: '#fff' },
  replay: {
    minHeight: 52,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d0d7de',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.4 },
  replayText: { fontSize: 18, fontWeight: '600', color: '#1f6feb' },
});
