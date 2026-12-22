import { render, screen } from '@testing-library/react-native';

import { MasteredBanner } from './MasteredBanner';

describe('MasteredBanner', () => {
  it('names the Level the way Home does', async () => {
    await render(<MasteredBanner stage={{ level: 1, stage: 2, frets: { from: 13, to: 22 } }} />);

    expect(screen.getByText('★ Level 1 Notes · Stage 2 mastered')).toBeOnTheScreen();
  });
});
