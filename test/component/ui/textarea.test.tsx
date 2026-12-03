import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Textarea } from '../../../src/ui/textarea';

describe('textarea', () => {
  describe('Textarea()', () => {
    it('takes typed text of several lines', async () => {
      const screen = await render(<Textarea aria-label='Notes' />);
      const textarea = screen.getByRole('textbox', { name: 'Notes' });
      await userEvent.fill(textarea, 'One\nTwo');
      await expect.element(textarea).toHaveValue('One\nTwo');
    });

    it('grows with its text', async () => {
      const screen = await render(<Textarea aria-label='Notes' className='w-40' />);
      const textarea = screen.getByRole('textbox', { name: 'Notes' });
      const before = textarea.element().getBoundingClientRect().height;
      await userEvent.fill(textarea, 'One\nTwo\nThree\nFour\nFive\nSix\nSeven');
      await expect
        .poll(() => textarea.element().getBoundingClientRect().height)
        .toBeGreaterThan(before);
    });
  });
});
