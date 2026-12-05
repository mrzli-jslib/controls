import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { DirectionProvider } from '../../../src/ui/direction';
import { Slider } from '../../../src/ui/slider';
import { useDirection } from '../../../src/ui/use-direction';

// Shows the direction that useDirection reads.
function DirectionText() {
  return <span data-testid='direction'>{useDirection()}</span>;
}

describe('direction', () => {
  describe('DirectionProvider()', () => {
    it('sets the direction that its controls read', async () => {
      const screen = await render(
        <DirectionProvider direction='rtl'>
          <DirectionText />
        </DirectionProvider>,
      );
      await expect.element(screen.getByTestId('direction')).toHaveTextContent('rtl');
    });

    it('is left to right when its direction is left out', async () => {
      const screen = await render(
        <DirectionProvider>
          <DirectionText />
        </DirectionProvider>,
      );
      await expect.element(screen.getByTestId('direction')).toHaveTextContent('ltr');
    });

    it("turns a control's keys around, so that the left arrow moves a slider toward its end", async () => {
      const screen = await render(
        <div dir='rtl'>
          <DirectionProvider direction='rtl'>
            <Slider defaultValue={30} getThumbAriaLabel={() => 'Volume'} className='w-48' />
          </DirectionProvider>
        </div>,
      );
      const thumb = screen.getByRole('slider', { name: 'Volume' });
      thumb.element().focus();
      await userEvent.keyboard('{ArrowLeft}');
      await expect.element(thumb).toHaveProperty('value', '31');
    });

    it('renders no element of its own', async () => {
      const screen = await render(
        <div data-testid='box'>
          <DirectionProvider direction='rtl'>
            <span>Text</span>
          </DirectionProvider>
        </div>,
      );
      expect(screen.getByTestId('box').element().firstElementChild?.tagName).toBe('SPAN');
    });
  });
});
