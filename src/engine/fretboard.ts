import type { GuitarProfile, Position } from '../instrument/guitarProfile';
import { parseNote } from './theory';

/** The MIDI note sounding at a Position: the open string's note plus one semitone per fret. */
export function midiAt(profile: GuitarProfile, { string, fret }: Position): number {
  const openString = profile.tuning[string - 1];
  const { midi } = parseNote(openString);
  if (midi === undefined) throw new Error(`Tuning note needs an octave: ${openString}`);
  return midi + fret;
}
