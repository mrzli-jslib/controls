import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { TextButton } from '../../src/text-button';

describe('text-button', () => {
  describe('TextButton()', () => {
    it('is a button that is not a submit button, whose click calls back', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(<TextButton onClick={onClick}>Apple</TextButton>);
      const button = screen.getByRole('button', { name: 'Apple' });
      await expect.element(button).toHaveAttribute('type', 'button');
      await button.click();
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('is pressed with Enter once it has the focus', async () => {
      const onClick = vi.fn<() => void>();
      await render(<TextButton onClick={onClick}>Apple</TextButton>);
      await userEvent.tab();
      await userEvent.keyboard('{Enter}');
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('underlines its text only while the pointer is over it', async () => {
      const screen = await render(<TextButton>Apple</TextButton>);
      const button = screen.getByRole('button', { name: 'Apple' });
      await expect.element(button).toHaveStyle({ textDecorationLine: 'none' });
      await button.hover();
      await expect
        .element(button)
        .toHaveStyle({ textDecorationLine: 'underline', cursor: 'pointer' });
    });

    it('shows no pointer or underline while it is disabled', async () => {
      const screen = await render(<TextButton disabled>Apple</TextButton>);
      const button = screen.getByRole('button', { name: 'Apple' });
      await button.hover({ force: true });
      await expect.element(button).toHaveStyle({ textDecorationLine: 'none', cursor: 'default' });
    });

    it("keeps the caller's class beside its own", async () => {
      const screen = await render(<TextButton className='font-semibold'>Apple</TextButton>);
      await expect
        .element(screen.getByRole('button', { name: 'Apple' }))
        .toHaveClass('enabled:cursor-pointer', 'font-semibold');
    });
  });
});
