import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';

import { Toggle } from '../../../src/ui/toggle';
import { movePointerAway } from '../move-pointer-away';
import { themeColor } from '../theme-color';

describe('toggle', () => {
  describe('Toggle()', () => {
    describe('valid', () => {
      it('is pressed by a click, and tells it', async () => {
        const onPressedChange = vi.fn<(pressed: boolean, details: unknown) => void>();
        const screen = await render(<Toggle onPressedChange={onPressedChange}>Bold</Toggle>);
        const toggle = screen.getByRole('button', { name: 'Bold' });
        await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');
        await toggle.click();
        await expect.element(toggle).toHaveAttribute('aria-pressed', 'true');
        expect(onPressedChange).toHaveBeenCalledWith(true, expect.anything());
      });

      it('has the muted background while pressed', async () => {
        await movePointerAway();
        const screen = await render(
          <>
            <Toggle data-testid='off'>A</Toggle>
            <Toggle data-testid='on' defaultPressed>
              B
            </Toggle>
          </>,
        );
        await expect
          .element(screen.getByTestId('off'))
          .toHaveStyle({ backgroundColor: 'rgba(0, 0, 0, 0)' });
        await expect
          .element(screen.getByTestId('on'))
          .toHaveStyle({ backgroundColor: themeColor('--muted') });
      });

      it('does not change while disabled', async () => {
        const screen = await render(<Toggle disabled>Bold</Toggle>);
        const toggle = screen.getByRole('button', { name: 'Bold' });
        await toggle.click({ force: true });
        await expect.element(toggle).toHaveAttribute('aria-pressed', 'false');
      });

      it('is taller in a bigger size', async () => {
        const screen = await render(
          <>
            <Toggle size='sm'>S</Toggle>
            <Toggle>D</Toggle>
            <Toggle size='lg'>L</Toggle>
          </>,
        );
        const heights = ['S', 'D', 'L'].map(
          (name) => screen.getByRole('button', { name }).element().getBoundingClientRect().height,
        );
        expect(heights).toEqual([24, 28, 32]);
      });

      it('has a border in the outline look', async () => {
        const screen = await render(<Toggle variant='outline'>Bold</Toggle>);
        const toggle = screen.getByRole('button', { name: 'Bold' }).element();
        expect(getComputedStyle(toggle).borderTopWidth).toBe('1px');
      });

      it('has the default look and size when they are left out', async () => {
        const screen = await render(
          <>
            <Toggle data-testid='left-out'>A</Toggle>
            <Toggle data-testid='default' variant='default' size='default'>
              B
            </Toggle>
          </>,
        );
        const leftOut = screen.getByTestId('left-out').element().className;
        expect(leftOut).toBe(screen.getByTestId('default').element().className);
      });

      it('merges a class of className over its own', async () => {
        const screen = await render(<Toggle className='h-10'>Bold</Toggle>);
        const toggle = screen.getByRole('button', { name: 'Bold' }).element();
        expect(toggle.getBoundingClientRect().height).toBe(40);
      });
    });

    describe('throws', () => {
      it('for a look that is not one of the looks', async () => {
        const call = async () => {
          // The look is none of the list, to check the toggle's guard.
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          await render(<Toggle variant={'ghost' as 'default'}>A</Toggle>);
        };
        await expect(call()).rejects.toThrow(
          new Error(`'options.variant' must be one of default, outline, got "ghost"`),
        );
      });

      it('for a size that is not one of the sizes', async () => {
        const call = async () => {
          // The size is none of the list, to check the toggle's guard.
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          await render(<Toggle size={'xl' as 'default'}>A</Toggle>);
        };
        await expect(call()).rejects.toThrow(
          new Error(`'options.size' must be one of default, sm, lg, got "xl"`),
        );
      });
    });
  });
});
