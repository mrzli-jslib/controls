/// <reference types="@vitest/browser-playwright" />
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { cdp } from 'vitest/browser';

import { Button } from '../../../src/ui/button';
import { BUTTON_SIZES } from '../../../src/ui/button-variants';

describe('button', () => {
  describe('Button()', () => {
    it('is a plain button, which does not submit its form', async () => {
      const onSubmit = vi.fn<() => void>();
      const screen = await render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <Button>Save</Button>
        </form>,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      await expect.element(button).toHaveAttribute('type', 'button');
      await button.click();
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it('submits its form with type submit', async () => {
      const onSubmit = vi.fn<() => void>();
      const screen = await render(
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
        >
          <Button type='submit'>Save</Button>
        </form>,
      );
      await screen.getByRole('button', { name: 'Save' }).click();
      expect(onSubmit).toHaveBeenCalledOnce();
    });

    it('calls onClick on a click', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(<Button onClick={onClick}>Save</Button>);
      await screen.getByRole('button', { name: 'Save' }).click();
      expect(onClick).toHaveBeenCalledOnce();
    });

    it('is disabled with disabled', async () => {
      const screen = await render(<Button disabled>Save</Button>);
      await expect.element(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });

    it('is as tall as its size says, and a caller class wins over its own', async () => {
      const screen = await render(
        <>
          <Button>Default</Button>
          <Button size='sm'>Small</Button>
          <Button className='h-9'>Tall</Button>
        </>,
      );
      await expect
        .element(screen.getByRole('button', { name: 'Default' }))
        .toHaveStyle({ height: '28px' });
      await expect
        .element(screen.getByRole('button', { name: 'Small' }))
        .toHaveStyle({ height: '24px' });
      await expect
        .element(screen.getByRole('button', { name: 'Tall' }))
        .toHaveStyle({ height: '36px' });
    });

    it('has square corners in the theme', async () => {
      const screen = await render(<Button>Save</Button>);
      await expect
        .element(screen.getByRole('button', { name: 'Save' }))
        .toHaveStyle({ borderRadius: '0px' });
    });

    it('renders as another element that takes the button role', async () => {
      const onClick = vi.fn<() => void>();
      const screen = await render(
        <Button render={<div />} nativeButton={false} onClick={onClick}>
          Save
        </Button>,
      );
      const button = screen.getByRole('button', { name: 'Save' });
      await expect.element(button).toHaveProperty('tagName', 'DIV');
      await button.click();
      expect(onClick).toHaveBeenCalledOnce();
    });

    describe('while pressed', () => {
      const HOLD_MS = 1000;

      // The names x and y are the ones of the DevTools protocol's mouse events.
      /* oxlint-disable id-length */
      function centerOf(element: Element): { readonly x: number; readonly y: number } {
        const rect = element.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
      /* oxlint-enable id-length */

      async function press(element: Element): Promise<void> {
        const point = { ...centerOf(element), button: 'left' as const };
        const session = cdp();
        await session.send('Input.dispatchMouseEvent', { ...point, type: 'mouseMoved' });
        await session.send('Input.dispatchMouseEvent', {
          ...point,
          type: 'mousePressed',
          clickCount: 1,
        });
        await new Promise((resolve) => setTimeout(resolve, HOLD_MS));
      }

      async function release(element: Element): Promise<void> {
        await cdp().send('Input.dispatchMouseEvent', {
          ...centerOf(element),
          button: 'left',
          type: 'mouseReleased',
          clickCount: 1,
        });
      }

      function textTop(element: Element): number {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().top;
      }

      interface Box {
        readonly top: number;
        readonly left: number;
        readonly width: number;
        readonly height: number;
      }

      interface PressResult {
        readonly wasActive: boolean;
        readonly boxBefore: Box;
        readonly boxPressed: Box;
        readonly textShift: number;
      }

      function boxOf(element: Element): Box {
        const { top, left, width, height } = element.getBoundingClientRect();
        return { top, left, width, height };
      }

      // Presses the button, measures its box and how far its text moved down,
      // and releases it.
      async function measurePress(element: Element): Promise<PressResult> {
        const boxBefore = boxOf(element);
        const textBefore = textTop(element);
        await press(element);
        try {
          return {
            wasActive: element.matches(':active'),
            boxBefore,
            boxPressed: boxOf(element),
            textShift: textTop(element) - textBefore,
          };
        } finally {
          await release(element);
        }
      }

      it.each(BUTTON_SIZES)(
        'moves the content of a %s button down 1px and keeps its box',
        async (size) => {
          const screen = await render(
            <Button size={size} className='m-4'>
              Go
            </Button>,
          );
          const result = await measurePress(screen.getByRole('button', { name: 'Go' }).element());
          expect(result.wasActive).toBe(true);
          expect(result.boxPressed).toEqual(result.boxBefore);
          expect(result.textShift).toBeCloseTo(1, 1);
        },
      );

      it('moves the content of a button with an automatic height down 1px and keeps its box', async () => {
        const screen = await render(<Button className='m-4 h-auto'>Go</Button>);
        const result = await measurePress(screen.getByRole('button', { name: 'Go' }).element());
        expect(result.wasActive).toBe(true);
        expect(result.boxPressed).toEqual(result.boxBefore);
        expect(result.textShift).toBeCloseTo(1, 1);
      });

      it('keeps a vertical padding set through --button-py while pressed', async () => {
        const screen = await render(<Button className='m-4 h-auto [--button-py:8px]'>Go</Button>);
        const element = screen.getByRole('button', { name: 'Go' }).element();
        await expect.element(element).toHaveStyle({ paddingTop: '8px', paddingBottom: '8px' });
        const result = await measurePress(element);
        expect(result.wasActive).toBe(true);
        expect(result.boxPressed).toEqual(result.boxBefore);
        expect(result.textShift).toBeCloseTo(1, 1);
      });

      it('does not move the content of a button whose --button-py is 0', async () => {
        const screen = await render(<Button className='m-4 h-auto [--button-py:0px]'>Go</Button>);
        const result = await measurePress(screen.getByRole('button', { name: 'Go' }).element());
        expect(result.wasActive).toBe(true);
        expect(result.boxPressed).toEqual(result.boxBefore);
        expect(result.textShift).toBeCloseTo(0, 1);
      });

      it('does not make a scrolling box overflow when a button flush with its bottom is held', async () => {
        const screen = await render(
          <div
            data-testid='box'
            style={{
              height: 100,
              width: 200,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
            }}
          >
            <div style={{ display: 'flex' }}>
              <Button size='icon-sm'>Go</Button>
            </div>
          </div>,
        );
        const box = screen.getByTestId('box').element();
        const element = screen.getByRole('button', { name: 'Go' }).element();
        expect(box.scrollHeight).toBe(box.clientHeight);
        await press(element);
        try {
          expect(element.matches(':active')).toBe(true);
          expect(box.scrollHeight).toBe(box.clientHeight);
        } finally {
          await release(element);
        }
      });
    });
  });
});
