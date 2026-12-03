import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { ToggleGroup, ToggleGroupItem } from '../../../src/ui/toggle-group';
import type { ToggleSize } from '../../../src/ui/toggle-variants';

describe('toggle-group', () => {
  describe('ToggleGroup()', () => {
    describe('valid', () => {
      it('presses one item at a time, and tells the pressed values', async () => {
        const onValueChange = vi.fn<(value: string[], details: unknown) => void>();
        const screen = await render(
          <ToggleGroup aria-label='Align' onValueChange={onValueChange}>
            <ToggleGroupItem value='left'>Left</ToggleGroupItem>
            <ToggleGroupItem value='right'>Right</ToggleGroupItem>
          </ToggleGroup>,
        );
        const left = screen.getByRole('button', { name: 'Left' });
        const right = screen.getByRole('button', { name: 'Right' });
        await left.click();
        expect(onValueChange).toHaveBeenLastCalledWith(['left'], expect.anything());
        await right.click();
        expect(onValueChange).toHaveBeenLastCalledWith(['right'], expect.anything());
        await expect.element(left).toHaveAttribute('aria-pressed', 'false');
        await expect.element(right).toHaveAttribute('aria-pressed', 'true');
      });

      it('presses several items with multiple', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Style' multiple defaultValue={['bold']}>
            <ToggleGroupItem value='bold'>Bold</ToggleGroupItem>
            <ToggleGroupItem value='italic'>Italic</ToggleGroupItem>
          </ToggleGroup>,
        );
        await screen.getByRole('button', { name: 'Italic' }).click();
        await expect
          .element(screen.getByRole('button', { name: 'Bold' }))
          .toHaveAttribute('aria-pressed', 'true');
        await expect
          .element(screen.getByRole('button', { name: 'Italic' }))
          .toHaveAttribute('aria-pressed', 'true');
      });

      it('is named by aria-label', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align'>
            <ToggleGroupItem value='left'>Left</ToggleGroupItem>
          </ToggleGroup>,
        );
        await expect.element(screen.getByRole('group', { name: 'Align' })).toBeVisible();
      });

      it('gives its items its size and look', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align' size='lg' variant='outline'>
            <ToggleGroupItem value='left'>Left</ToggleGroupItem>
          </ToggleGroup>,
        );
        const item = screen.getByRole('button', { name: 'Left' }).element();
        expect(item.getBoundingClientRect().height).toBe(32);
        expect(getComputedStyle(item).borderTopWidth).toBe('1px');
      });

      it("gives its items its size and look over the items' own", async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align' size='sm' variant='default'>
            <ToggleGroupItem value='left' size='lg' variant='outline'>
              Left
            </ToggleGroupItem>
          </ToggleGroup>,
        );
        const item = screen.getByRole('button', { name: 'Left' }).element();
        expect(item.getBoundingClientRect().height).toBe(24);
        expect(getComputedStyle(item).borderTopWidth).toBe('0px');
      });

      it('leaves a gap between the items, and none with spacing 0', async () => {
        const screen = await render(
          <>
            <ToggleGroup aria-label='Apart'>
              <ToggleGroupItem value='a'>A</ToggleGroupItem>
              <ToggleGroupItem value='b'>B</ToggleGroupItem>
            </ToggleGroup>
            <ToggleGroup aria-label='Joined' spacing={0}>
              <ToggleGroupItem value='c'>C</ToggleGroupItem>
              <ToggleGroupItem value='d'>D</ToggleGroupItem>
            </ToggleGroup>
          </>,
        );
        const gap = (first: string, second: string) =>
          screen.getByRole('button', { name: second }).element().getBoundingClientRect().left -
          screen.getByRole('button', { name: first }).element().getBoundingClientRect().right;
        expect(gap('A', 'B')).toBe(8);
        expect(gap('C', 'D')).toBe(0);
      });

      it('stacks its items when vertical', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align' orientation='vertical'>
            <ToggleGroupItem value='top'>Top</ToggleGroupItem>
            <ToggleGroupItem value='bottom'>Bottom</ToggleGroupItem>
          </ToggleGroup>,
        );
        const top = screen.getByRole('button', { name: 'Top' }).element().getBoundingClientRect();
        const bottom = screen
          .getByRole('button', { name: 'Bottom' })
          .element()
          .getBoundingClientRect();
        expect(bottom.top).toBeGreaterThanOrEqual(top.bottom);
        expect(bottom.left).toBe(top.left);
      });

      it('does not press anything while disabled', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align' disabled>
            <ToggleGroupItem value='left'>Left</ToggleGroupItem>
          </ToggleGroup>,
        );
        const left = screen.getByRole('button', { name: 'Left' });
        await left.click({ force: true });
        await expect.element(left).toHaveAttribute('aria-pressed', 'false');
      });

      it('keeps a style of its caller beside its gap', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align' style={{ opacity: 0.5 }}>
            <ToggleGroupItem value='left'>Left</ToggleGroupItem>
          </ToggleGroup>,
        );
        const group = screen.getByRole('group').element();
        expect(group.style.opacity).toBe('0.5');
        expect(group.style.getPropertyValue('--gap')).toBe('2');
      });

      it('moves between the items of a vertical group with the arrow down key', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align' orientation='vertical'>
            <ToggleGroupItem value='top'>Top</ToggleGroupItem>
            <ToggleGroupItem value='bottom'>Bottom</ToggleGroupItem>
          </ToggleGroup>,
        );
        screen.getByRole('button', { name: 'Top' }).element().focus();
        await userEvent.keyboard('{ArrowDown}');
        expect(document.activeElement).toBe(
          screen.getByRole('button', { name: 'Bottom' }).element(),
        );
      });

      it('keeps the gap beside a style that is a function of the state', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align' style={() => ({ opacity: 0.5 })}>
            <ToggleGroupItem value='left'>Left</ToggleGroupItem>
          </ToggleGroup>,
        );
        const group = screen.getByRole('group').element();
        expect(group.style.opacity).toBe('0.5');
        expect(group.style.getPropertyValue('--gap')).toBe('2');
      });

      it('merges a class of className over its own', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align' className='w-40'>
            <ToggleGroupItem value='left'>Left</ToggleGroupItem>
          </ToggleGroup>,
        );
        const group = screen.getByRole('group').element();
        expect(group.classList.contains('w-40')).toBe(true);
        expect(group.classList.contains('w-fit')).toBe(false);
      });
    });

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly spacing: unknown;
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'a negative spacing',
          spacing: -1,
          message: `'spacing' must be a non-negative, finite number, got -1`,
        },
        {
          description: 'a spacing that is NaN',
          spacing: Number.NaN,
          message: `'spacing' must be a non-negative, finite number, got NaN`,
        },
        {
          description: 'a spacing that is a string',
          spacing: '2',
          message: `'spacing' must be a non-negative, finite number, got "2"`,
        },
      ];
      for (const { description, spacing, message } of INVALID_EXAMPLES) {
        it(description, async () => {
          const call = async () => {
            // The table's spacing is not always a number, to check the group's guard.
            // oxlint-disable-next-line typescript/no-unsafe-type-assertion
            await render(<ToggleGroup aria-label='A' spacing={spacing as number} />);
          };
          await expect(call()).rejects.toThrow(new Error(message));
        });
      }

      it('for a look that is not one of the looks, when it has an item', async () => {
        const call = async () => {
          await render(
            // The look is none of the list, to check the items' guard.
            // oxlint-disable-next-line typescript/no-unsafe-type-assertion
            <ToggleGroup aria-label='A' variant={'ghost' as 'default'}>
              <ToggleGroupItem value='a'>A</ToggleGroupItem>
            </ToggleGroup>,
          );
        };
        await expect(call()).rejects.toThrow(
          new Error(`'options.variant' must be one of default, outline, got "ghost"`),
        );
      });
    });
  });

  describe('ToggleGroupItem()', () => {
    describe('valid', () => {
      it('is a plain toggle outside a group', async () => {
        const screen = await render(<ToggleGroupItem value='a'>A</ToggleGroupItem>);
        const item = screen.getByRole('button', { name: 'A' }).element();
        expect(item.getBoundingClientRect().height).toBe(28);
      });

      it('has its own size and look outside a group', async () => {
        const screen = await render(
          <ToggleGroupItem value='a' size='lg' variant='outline'>
            A
          </ToggleGroupItem>,
        );
        const item = screen.getByRole('button', { name: 'A' }).element();
        expect(item.getBoundingClientRect().height).toBe(32);
        expect(getComputedStyle(item).borderTopWidth).toBe('1px');
      });

      it('has its own size and look when its group gives none', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align'>
            <ToggleGroupItem value='left' size='lg' variant='outline'>
              Left
            </ToggleGroupItem>
            <ToggleGroupItem value='right'>Right</ToggleGroupItem>
          </ToggleGroup>,
        );
        const left = screen.getByRole('button', { name: 'Left' }).element();
        const right = screen.getByRole('button', { name: 'Right' }).element();
        expect(left.getBoundingClientRect().height).toBe(32);
        expect(getComputedStyle(left).borderTopWidth).toBe('1px');
        expect(right.getBoundingClientRect().height).toBe(28);
        expect(getComputedStyle(right).borderTopWidth).toBe('0px');
      });

      it('merges a class of className over its own', async () => {
        const screen = await render(
          <ToggleGroup aria-label='Align'>
            <ToggleGroupItem value='left' className='h-10'>
              Left
            </ToggleGroupItem>
          </ToggleGroup>,
        );
        const item = screen.getByRole('button', { name: 'Left' }).element();
        expect(item.getBoundingClientRect().height).toBe(40);
      });
    });

    describe('throws', () => {
      it('for a size of its own that is not one of the sizes', async () => {
        // The size is none of the list, to check the item's guard.
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        const size = 'xl' as ToggleSize;
        const call = async () => {
          await render(
            <ToggleGroup aria-label='A'>
              <ToggleGroupItem value='a' size={size}>
                A
              </ToggleGroupItem>
            </ToggleGroup>,
          );
        };
        await expect(call()).rejects.toThrow(
          new Error(`'options.size' must be one of default, sm, lg, got "xl"`),
        );
      });
    });
  });
});
