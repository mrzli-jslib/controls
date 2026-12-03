import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Skeleton } from '../../../src/ui/skeleton';

describe('skeleton', () => {
  describe('Skeleton()', () => {
    it('takes its size from its classes', async () => {
      const screen = await render(<Skeleton data-testid='box' className='h-4 w-40' />);
      const box = screen.getByTestId('box').element().getBoundingClientRect();
      expect(box.width).toBe(160);
      expect(box.height).toBe(16);
    });

    it('pulses', async () => {
      const screen = await render(<Skeleton data-testid='box' className='h-4 w-40' />);
      const box = screen.getByTestId('box').element();
      expect(getComputedStyle(box).animationName).toBe('pulse');
    });
  });
});
