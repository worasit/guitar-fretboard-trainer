import { Fragment } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { type GuitarProfile, type Position, samePosition } from '../instrument/guitarProfile';

export type FretRange = { from: number; to: number };

/** Which string is drawn on top: high E (tab style) or low E (player's view). */
export type StringOrder = 'highOnTop' | 'lowOnTop';

type NeckProps = {
  profile: GuitarProfile;
  /** Frets to show, inclusive. Defaults to the whole neck. */
  fretRange?: FretRange;
  stringOrder?: StringOrder;
  /** Positions to mark. The neck only displays them; it never decides them. */
  positions?: readonly Position[];
  onTapPosition?: (position: Position) => void;
  /** When set, only this string takes taps (Find-on-string names one string per Prompt). */
  tappableString?: number;
  /** `compact` draws short cells for an overview strip. */
  size?: 'regular' | 'compact';
};

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

export function Neck({
  profile,
  fretRange = { from: 0, to: profile.fretCount },
  stringOrder = 'highOnTop',
  positions = [],
  onTapPosition,
  tappableString,
  size = 'regular',
}: NeckProps) {
  const compact = size === 'compact';
  const highToLow = range(1, profile.tuning.length);
  const strings = stringOrder === 'highOnTop' ? highToLow : highToLow.reverse();
  const isMarked = (position: Position) => positions.some((p) => samePosition(p, position));
  const frets = range(fretRange.from, fretRange.to);
  const isTappable = (string: number) =>
    !!onTapPosition && (tappableString === undefined || string === tappableString);

  const inlayAt = (fret: number) => profile.inlays.find((inlay) => inlay.fret === fret);

  return (
    <View style={styles.neck}>
      {strings.map((string) => (
        <View key={string} accessibilityLabel={`String ${string} row`} style={styles.row}>
          {frets.map((fret) => {
            const marked = isMarked({ string, fret });
            return (
              <Fragment key={fret}>
                <Pressable
                  accessibilityLabel={`String ${string}, fret ${fret}${marked ? ', marked' : ''}`}
                  disabled={!isTappable(string)}
                  onPress={() => onTapPosition?.({ string, fret })}
                  style={[
                    styles.cell,
                    compact && styles.compactCell,
                    string === tappableString && styles.tappableCell,
                    fret === 0 && styles.nutEdge,
                  ]}
                >
                  <View style={[styles.string, { height: stringGauge(string) }]} />
                  {marked && <View style={[styles.marker, compact && styles.compactMarker]} />}
                </Pressable>
                {fret === 0 && <View style={styles.nut} />}
              </Fragment>
            );
          })}
        </View>
      ))}
      <View style={styles.row}>
        {frets.map((fret) => {
          const inlay = inlayAt(fret);
          return (
            <Fragment key={fret}>
              <View style={[styles.fretLabel, compact && styles.compactFretLabel]}>
                {inlay && (
                  <View
                    accessibilityLabel={`Inlay at fret ${fret}${inlay.double ? ', double' : ''}`}
                    style={styles.inlay}
                  >
                    <View style={styles.dot} />
                    {inlay.double && <View style={styles.dot} />}
                  </View>
                )}
                {!compact && <Text style={styles.fretNumber}>{fret}</Text>}
              </View>
              {fret === 0 && <View style={styles.nutSpacer} />}
            </Fragment>
          );
        })}
      </View>
    </View>
  );
}

/** Thicker lines for lower strings, so the neck reads like the real one. */
const stringGauge = (string: number) => 1 + (string - 1) * 0.5;

const NUT_EXTRA_WIDTH = 4;

const styles = StyleSheet.create({
  neck: { alignSelf: 'stretch' },
  row: { flexDirection: 'row' },
  // Every cell, including the open string (fret 0), gets the same full width:
  // all cells carry the same 2pt edge, and the nut's extra width sits outside them.
  cell: {
    flex: 1,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 2,
    borderRightColor: '#b8b8b8',
  },
  compactCell: { height: 12, borderRightWidth: 1 },
  // The one string a Find Prompt names gets a full 44 pt tap target.
  tappableCell: { height: 44 },
  nutEdge: { borderRightColor: '#3a3a3a' },
  nut: { width: NUT_EXTRA_WIDTH, backgroundColor: '#3a3a3a' },
  nutSpacer: { width: NUT_EXTRA_WIDTH },
  string: { position: 'absolute', left: 0, right: 0, backgroundColor: '#6b6b6b' },
  marker: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#1f6feb' },
  compactMarker: { width: 10, height: 10, borderRadius: 5 },
  fretLabel: { flex: 1, height: 28, alignItems: 'center', justifyContent: 'flex-end' },
  compactFretLabel: { height: 10 },
  inlay: { flexDirection: 'row', gap: 3, marginBottom: 2 },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#8a8a8a' },
  fretNumber: { fontSize: 10, color: '#6b6b6b' },
});
