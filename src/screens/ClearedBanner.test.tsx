import { render, screen } from '@testing-library/react-native';

import { ClearedBanner } from './ClearedBanner';

describe('ClearedBanner', () => {
  it('names the Level the way Home does', async () => {
    await render(<ClearedBanner stage={{ level: 1, stage: 2, frets: { from: 13, to: 22 } }} />);

    expect(screen.getByText('★ Level 1 Notes · Stage 2 mastered')).toBeOnTheScreen();
  });
});
