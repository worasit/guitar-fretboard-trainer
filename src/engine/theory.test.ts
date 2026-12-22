import { cadence, degreeSemitones, majorKeyName, parseNote } from './theory';

describe('Theory — Degrees and Cadences', () => {
  it('places Degrees 1, 3 and 5 on the major scale', () => {
    expect(degreeSemitones('1')).toBe(0);
    expect(degreeSemitones('3')).toBe(4);
    expect(degreeSemitones('5')).toBe(7);
  });

  it('names major keys the usual way (flats for flat keys)', () => {
    expect(majorKeyName(parseNote('G').pitchClass)).toBe('G');
    expect(majorKeyName(parseNote('B♭').pitchClass)).toBe('B♭');
    expect(majorKeyName(parseNote('F♯').pitchClass)).toBe('F♯');
    expect(majorKeyName(parseNote('E♭').pitchClass)).toBe('E♭');
  });

  it('builds an I–IV–V–I Cadence of root-position major triads on the tonic', () => {
    const c3 = parseNote('C3').midi!;

    expect(cadence(c3)).toEqual([
      [c3, c3 + 4, c3 + 7],
      [c3 + 5, c3 + 9, c3 + 12],
      [c3 + 7, c3 + 11, c3 + 14],
      [c3, c3 + 4, c3 + 7],
    ]);
  });
});
