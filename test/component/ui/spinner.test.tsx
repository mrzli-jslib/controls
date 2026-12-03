import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import { Spinner } from '../../../src/ui/spinner';

describe('spinner', () => {
  describe('Spinner()', () => {
    it('is a status named Loading', async () => {
      const screen = await render(<Spinner />);
      await expect.element(screen.getByRole('status', { name: 'Loading' })).toBeInTheDocument();
    });

    it('takes another name from aria-label', async () => {
      const screen = await render(<Spinner aria-label='Saving' />);
      await expect.element(screen.getByRole('status', { name: 'Saving' })).toBeInTheDocument();
    });

    it('is 16 px, and spins', async () => {
      const screen = await render(<Spinner />);
      const spinner = screen.getByRole('status');
      const box = spinner.element().getBoundingClientRect();
      expect(box.width).toBe(16);
      expect(getComputedStyle(spinner.element()).animationName).toBe('spin');
    });

    it('takes a size class over its own', async () => {
      const screen = await render(<Spinner className='size-8' />);
      expect(screen.getByRole('status').element().getBoundingClientRect().width).toBe(32);
    });
  });
});
