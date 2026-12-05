import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { DirectionProvider } from '../../../src/ui/direction';
import { useDirection } from '../../../src/ui/use-direction';

// Shows the direction that useDirection reads.
function DirectionText() {
  return <span data-testid='direction'>{useDirection()}</span>;
}

describe('use-direction', () => {
  describe('useDirection()', () => {
    it('is the direction of the nearest provider', async () => {
      const screen = await render(
        <DirectionProvider direction='ltr'>
          <DirectionProvider direction='rtl'>
            <DirectionText />
          </DirectionProvider>
        </DirectionProvider>,
      );
      await expect.element(screen.getByTestId('direction')).toHaveTextContent('rtl');
    });

    it('is left to right outside a provider', async () => {
      const screen = await render(<DirectionText />);
      await expect.element(screen.getByTestId('direction')).toHaveTextContent('ltr');
    });
  });
});
