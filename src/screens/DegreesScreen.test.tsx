import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { createDegreeEngine, type DegreeEngine } from '../engine/degreeEngine';
import { fakePorts } from '../engine/fakes';
import { majorKeyName, pitchClassOf } from '../engine/theory';
import { DegreesScreen } from './DegreesScreen';

/** Lets the fake Player's already-resolved playback run to the end. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

const setup = async () => {
  const ports = fakePorts();
  const engine = createDegreeEngine({ ports });
  await render(<DegreesScreen engine={engine} />);
  return { engine, ...ports };
};

const currentPrompt = (engine: DegreeEngine) => {
  const { prompt } = engine.getState();
  if (!prompt) throw new Error('expected a Prompt');
  return prompt;
};

describe('DegreesScreen', () => {
  it('says to listen while the Prompt is playing', async () => {
    // A Player that never finishes keeps the Prompt sounding.
    const engine = createDegreeEngine({ ports: { ...fakePorts(), player: { play: () => new Promise(() => {}) } } });
    await render(<DegreesScreen engine={engine} />);

    expect(screen.getByText('Listen…')).toBeOnTheScreen();
  });

  it('asks for Degree 1, 3 or 5 once the Prompt has played', async () => {
    await setup();
    await settle();

    expect(screen.getByText('Which Degree?')).toBeOnTheScreen();
    ['1', '3', '5'].forEach((d) => expect(screen.getByRole('button', { name: `Degree ${d}` })).toBeOnTheScreen());
  });

  it('reveals the Degree in its key after a correct tap', async () => {
    const { engine } = await setup();
    await settle();
    const { item, tonicMidi } = currentPrompt(engine);

    await fireEvent.press(screen.getByRole('button', { name: `Degree ${item.degree}` }));

    expect(screen.getByText(new RegExp(`^✓ ${item.degree} in ${majorKeyName(pitchClassOf(tonicMidi))}`))).toBeOnTheScreen();
  });

  it('names the right Degree after a wrong tap', async () => {
    const { engine } = await setup();
    await settle();
    const { item, tonicMidi } = currentPrompt(engine);
    const wrong = ['1', '3', '5'].find((d) => d !== item.degree)!;

    await fireEvent.press(screen.getByRole('button', { name: `Degree ${wrong}` }));

    expect(screen.getByText(`✗ It’s ${item.degree} in ${majorKeyName(pitchClassOf(tonicMidi))}`)).toBeOnTheScreen();
  });

  it('offers Replay when the Prompt cannot be played', async () => {
    const player = { play: () => Promise.reject(new Error('no audio')) };
    await render(<DegreesScreen engine={createDegreeEngine({ ports: { ...fakePorts(), player } })} />);
    await settle();

    expect(screen.getByText('Couldn’t play the sound. Tap Replay.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Replay' })).toBeEnabled();
  });

  it('replays the Prompt on request', async () => {
    const { player } = await setup();
    await settle();
    const once = player.played.length;

    await fireEvent.press(screen.getByRole('button', { name: 'Replay' }));
    await settle();

    expect(player.played).toHaveLength(2 * once);
  });
});
