import { StyleSheet, Text } from 'react-native';

import { fretboardLevelTitle, type Stage } from '../engine/curriculum';

/** News that the last Attempt Cleared a Stage: it has just reached Mastery for the first time. */
export function ClearedBanner({ stage }: { stage: Stage }) {
  return (
    <Text accessibilityLiveRegion="assertive" style={styles.banner}>
      {`★ ${fretboardLevelTitle(stage.level)} · Stage ${stage.stage} mastered`}
    </Text>
  );
}

const styles = StyleSheet.create({
  banner: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
    color: '#1f2933',
    backgroundColor: '#fff4c2',
    borderRadius: 10,
    padding: 10,
  },
});
