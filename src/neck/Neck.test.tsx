import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { type GuitarProfile, STRAT } from '../instrument/guitarProfile';
import { Neck } from './Neck';

describe('Neck', () => {
  it('renders every Position of the Strat, open string through fret 22', async () => {
    await render(<Neck profile={STRAT} />);

    expect(screen.getAllByLabelText(/^String \d, fret \d+$/)).toHaveLength(6 * 23);
    expect(screen.getByLabelText('String 1, fret 0')).toBeOnTheScreen();
    expect(screen.getByLabelText('String 6, fret 22')).toBeOnTheScreen();
  });

  it('renders only a fret window when given one (Stage 1: frets 0–12)', async () => {
    await render(<Neck profile={STRAT} fretRange={{ from: 0, to: 12 }} />);

    expect(screen.getAllByLabelText(/^String \d, fret \d+$/)).toHaveLength(6 * 13);
    expect(screen.getByLabelText('String 3, fret 12')).toBeOnTheScreen();
    expect(screen.queryByLabelText('String 3, fret 13')).not.toBeOnTheScreen();
  });

  it('renders an upper-neck window starting past the nut', async () => {
    await render(<Neck profile={STRAT} fretRange={{ from: 12, to: 22 }} />);

    expect(screen.queryByLabelText('String 1, fret 0')).not.toBeOnTheScreen();
    expect(screen.queryByLabelText('String 1, fret 11')).not.toBeOnTheScreen();
    expect(screen.getByLabelText('String 1, fret 12')).toBeOnTheScreen();
  });

  const rowOrder = () =>
    screen
      .getAllByLabelText(/^String \d row$/)
      .map((row) => row.props.accessibilityLabel as string);

  it('puts high E on top by default (tab style)', async () => {
    await render(<Neck profile={STRAT} />);

    expect(rowOrder()).toEqual([
      'String 1 row',
      'String 2 row',
      'String 3 row',
      'String 4 row',
      'String 5 row',
      'String 6 row',
    ]);
  });

  it("puts low E on top when asked (player's view)", async () => {
    await render(<Neck profile={STRAT} stringOrder="lowOnTop" />);

    expect(rowOrder()).toEqual([
      'String 6 row',
      'String 5 row',
      'String 4 row',
      'String 3 row',
      'String 2 row',
      'String 1 row',
    ]);
  });

  it('reports the Position that was tapped', async () => {
    const onTapPosition = jest.fn();
    await render(<Neck profile={STRAT} onTapPosition={onTapPosition} />);

    await fireEvent.press(screen.getByLabelText('String 5, fret 3'));

    expect(onTapPosition).toHaveBeenCalledWith({ string: 5, fret: 3 });
  });

  it('marks exactly the Positions it is given', async () => {
    await render(
      <Neck
        profile={STRAT}
        positions={[
          { string: 6, fret: 5 },
          { string: 1, fret: 0 },
        ]}
      />,
    );

    expect(
      screen.getAllByLabelText(/, marked$/).map((cell) => cell.props.accessibilityLabel),
    ).toEqual(['String 1, fret 0, marked', 'String 6, fret 5, marked']);
  });

  const inlays = () =>
    screen.getAllByLabelText(/^Inlay at fret/).map((inlay) => inlay.props.accessibilityLabel);

  it('shows the Strat inlays inside the window, with a double dot at 12', async () => {
    await render(<Neck profile={STRAT} fretRange={{ from: 0, to: 12 }} />);

    expect(inlays()).toEqual([
      'Inlay at fret 3',
      'Inlay at fret 5',
      'Inlay at fret 7',
      'Inlay at fret 9',
      'Inlay at fret 12, double',
    ]);
  });

  it('draws inlays from the profile, not from a fixed pattern', async () => {
    const boden: GuitarProfile = { ...STRAT, fretCount: 24, inlays: [{ fret: 24, double: false }] };
    await render(<Neck profile={boden} fretRange={{ from: 20, to: 24 }} />);

    expect(inlays()).toEqual(['Inlay at fret 24']);
  });

  it('gives the open string (fret 0) the same full-size cell as a fretted Position', async () => {
    await render(<Neck profile={STRAT} />);

    expect(screen.getByLabelText('String 1, fret 0')).toHaveStyle({ flex: 1 });
    expect(screen.getByLabelText('String 1, fret 7')).toHaveStyle({ flex: 1 });
  });

  it('draws a compact neck for a read-only overview strip', async () => {
    await render(<Neck profile={STRAT} size="compact" />);

    expect(screen.getAllByLabelText(/^String \d, fret \d+$/)).toHaveLength(6 * 23);
    expect(screen.getByLabelText('String 1, fret 7')).toHaveStyle({ height: 12 });
  });

  it('is read-only when nothing listens for taps', async () => {
    await render(<Neck profile={STRAT} size="compact" />);

    expect(screen.getByLabelText('String 1, fret 7')).toBeDisabled();
  });

  it('lets only the named string be tapped (Find-on-string)', async () => {
    const onTapPosition = jest.fn();
    await render(<Neck profile={STRAT} onTapPosition={onTapPosition} tappableString={3} />);

    expect(screen.getByLabelText('String 3, fret 7')).toBeEnabled();
    expect(screen.getByLabelText('String 2, fret 7')).toBeDisabled();
    expect(screen.getByLabelText('String 4, fret 7')).toBeDisabled();

    await fireEvent.press(screen.getByLabelText('String 4, fret 7'));
    await fireEvent.press(screen.getByLabelText('String 3, fret 7'));
    expect(onTapPosition.mock.calls).toEqual([[{ string: 3, fret: 7 }]]);
  });

  it('gives the tappable string a row at least 44 pt tall', async () => {
    await render(<Neck profile={STRAT} onTapPosition={jest.fn()} tappableString={3} />);

    const { height } = StyleSheet.flatten(screen.getByLabelText('String 3, fret 7').props.style);
    expect(height).toBeGreaterThanOrEqual(44);
  });
});
