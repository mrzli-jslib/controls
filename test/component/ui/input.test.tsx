import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Input } from '../../../src/ui/input';

describe('input', () => {
  describe('Input()', () => {
    it('takes typed text', async () => {
      const screen = await render(<Input aria-label='Name' />);
      const input = screen.getByRole('textbox', { name: 'Name' });
      await userEvent.fill(input, 'Watch list');
      await expect.element(input).toHaveValue('Watch list');
    });

    it('is as tall as a button, and a caller class wins over its own', async () => {
      const screen = await render(
        <>
          <Input aria-label='Default' />
          <Input aria-label='Narrow' className='w-16' />
        </>,
      );
      await expect
        .element(screen.getByRole('textbox', { name: 'Default' }))
        .toHaveStyle({ height: '28px' });
      await expect
        .element(screen.getByRole('textbox', { name: 'Narrow' }))
        .toHaveStyle({ width: '64px' });
    });

    it('is disabled with disabled', async () => {
      const screen = await render(<Input aria-label='Name' disabled />);
      await expect.element(screen.getByRole('textbox', { name: 'Name' })).toBeDisabled();
    });
  });
});
