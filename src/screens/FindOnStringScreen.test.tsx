import { fireEvent, render, screen } from '@testing-library/react-native';

import { fakePorts } from '../engine/fakes';
import { createPracticeEngine, type PracticeEngine } from '../engine/practiceEngine';
import { noteOnChart } from '../engine/stage1Chart';
import { STRAT } from '../instrument/guitarProfile';
import { FindOnStringScreen } from './FindOnStringScreen';

const setup = async () => {
  const ports = fakePorts();
  ports.store.saveSettings({ silentMode: true });
  const engine = createPracticeEngine({ profile: STRAT, ports, drill: 'find' });
  await render(<FindOnStringScreen engine={engine} profile={STRAT} />);
  return { engine, ...ports };
};

const promptedPosition = (engine: PracticeEngine) => {
  const { prompt } = engine.getState();
  if (!prompt) throw new Error('expected a Prompt');
  return prompt.item.position;
};

describe('FindOnStringScreen', () => {
  it('names one note on one string, and only that string of the Stage 1 window takes taps', async () => {
    const { engine } = await setup();
    const position = promptedPosition(engine);
    const { string } = position;

    expect(screen.getByText(`${noteOnChart(position)} on string ${string}`)).toBeOnTheScreen();

    const tappable = screen
      .getAllByLabelText(/^String \d, fret \d+$/)
      .filter((cell) => !cell.props.accessibilityState?.disabled)
      .map((cell) => cell.props.accessibilityLabel);
    expect(tappable).toEqual(
      Array.from({ length: 13 }, (_, f) => `String ${string}, fret ${f}`),
    );
  });

  it('shows a whole-neck minimap beside the fret window', async () => {
    await setup();

    expect(screen.getAllByLabelText('String 1, fret 22')).toHaveLength(1);
    expect(screen.getAllByLabelText('String 1, fret 12')).toHaveLength(2);
  });

  /** Cells marked on both the Stage window and the minimap (frets 0–12 appear on each). */
  const markedOnBothNecks = () =>
    screen
      .getAllByLabelText(/, marked$/)
      .map((cell) => cell.props.accessibilityLabel as string)
      .filter((label, i, all) => all.indexOf(label) !== i);

  it('lights up the found Position after a correct tap', async () => {
    const { engine } = await setup();
    const { string, fret } = promptedPosition(engine);
    expect(screen.queryAllByLabelText(/, marked$/)).toHaveLength(0);

    await fireEvent.press(screen.getAllByLabelText(`String ${string}, fret ${fret}`)[1]);

    expect(screen.getByText(/^✓/)).toBeOnTheScreen();
    expect(markedOnBothNecks()).toContain(`String ${string}, fret ${fret}, marked`);
  });

  it('reveals the correct Position on the Stage window after a wrong tap', async () => {
    const { engine } = await setup();
    const { string, fret } = promptedPosition(engine);
    const wrong = fret === 5 ? 6 : 5;

    await fireEvent.press(screen.getAllByLabelText(`String ${string}, fret ${wrong}`)[1]);

    expect(screen.getByText('✗ Here it is')).toBeOnTheScreen();
    expect(markedOnBothNecks()).toContain(`String ${string}, fret ${fret}, marked`);
    expect(markedOnBothNecks()).not.toContain(`String ${string}, fret ${wrong}, marked`);
  });
});
