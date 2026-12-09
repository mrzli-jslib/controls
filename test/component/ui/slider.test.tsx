import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Slider } from '../../../src/ui/slider';

describe('slider', () => {
  describe('Slider()', () => {
    describe('valid', () => {
      it('has a thumb for a number, named by getThumbAriaLabel', async () => {
        const screen = await render(
          <Slider defaultValue={30} getThumbAriaLabel={() => 'Volume'} className='w-48' />,
        );
        const thumb = screen.getByRole('slider', { name: 'Volume' });
        await expect.element(thumb).toHaveProperty('value', '30');
        expect(screen.getByRole('slider').elements()).toHaveLength(1);
      });

      it('has a thumb for each number of a range', async () => {
        const names = ['From', 'To'];
        const screen = await render(
          <Slider
            defaultValue={[20, 60]}
            getThumbAriaLabel={(index) => names[index] ?? ''}
            className='w-48'
          />,
        );
        await expect
          .element(screen.getByRole('slider', { name: 'From' }))
          .toHaveProperty('value', '20');
        await expect
          .element(screen.getByRole('slider', { name: 'To' }))
          .toHaveProperty('value', '60');
      });

      it('has one thumb when it has neither a value nor a default value', async () => {
        const screen = await render(<Slider className='w-48' />);
        expect(screen.getByRole('slider').elements()).toHaveLength(1);
      });

      it('follows the number of values of a controlled range', async () => {
        const screen = await render(<Slider value={[10, 20, 30]} className='w-48' />);
        expect(screen.getByRole('slider').elements()).toHaveLength(3);
      });

      it('moves with the arrow keys, and tells the new value', async () => {
        const onValueChange = vi.fn<(value: number, details: unknown) => void>();
        const screen = await render(
          <Slider
            defaultValue={30}
            onValueChange={onValueChange}
            getThumbAriaLabel={() => 'Volume'}
            className='w-48'
          />,
        );
        screen.getByRole('slider', { name: 'Volume' }).element().focus();
        await userEvent.keyboard('{ArrowRight}');
        expect(onValueChange).toHaveBeenCalledWith(31, expect.anything());
        await expect
          .element(screen.getByRole('slider', { name: 'Volume' }))
          .toHaveProperty('value', '31');
      });

      it('tells the value text of each thumb from getThumbAriaValueText', async () => {
        const days = ['Mon', 'Tue', 'Wed', 'Thu'];
        const screen = await render(
          <Slider
            defaultValue={[0, 2]}
            max={3}
            getThumbAriaLabel={(index) => (index === 0 ? 'From' : 'To')}
            getThumbAriaValueText={(value, index) => `${index}:${days[value]}`}
            className='w-48'
          />,
        );
        await expect
          .element(screen.getByRole('slider', { name: 'From' }))
          .toHaveAttribute('aria-valuetext', '0:Mon');
        await expect
          .element(screen.getByRole('slider', { name: 'To' }))
          .toHaveAttribute('aria-valuetext', '1:Wed');
      });

      it('shows no thumb label without getThumbLabel', async () => {
        const screen = await render(<Slider defaultValue={30} className='w-48' data-testid='s' />);
        expect(screen.getByTestId('s').element().querySelector('output')).toBeNull();
      });

      it('shows a thumb label only while the thumb is focused, and follows the value', async () => {
        const screen = await render(
          <Slider
            defaultValue={[20, 60]}
            getThumbAriaLabel={(index) => (index === 0 ? 'From' : 'To')}
            getThumbLabel={(value, index) => `${index === 0 ? 'A' : 'B'}${value}`}
            className='mt-10 w-48'
          />,
        );
        const labelA = screen.getByText('A20');
        const labelB = screen.getByText('B60');
        await expect.element(labelA).not.toBeVisible();
        await expect.element(labelB).not.toBeVisible();
        await userEvent.tab();
        await expect.element(labelA).toBeVisible();
        await expect.element(labelB).not.toBeVisible();
        await userEvent.keyboard('{ArrowRight}');
        await expect.element(screen.getByText('A21')).toBeVisible();
      });

      it('shows a thumb label while the thumb is hovered', async () => {
        const screen = await render(
          <Slider
            defaultValue={30}
            getThumbAriaLabel={() => 'Volume'}
            getThumbLabel={(value) => `v${value}`}
            className='mt-10 w-48'
            data-testid='s'
          />,
        );
        await expect.element(screen.getByText('v30')).not.toBeVisible();
        const thumb = screen.getByTestId('s').element().querySelector('[data-slot=slider-thumb]');
        expect(thumb).not.toBeNull();
        if (thumb !== null) {
          await userEvent.hover(thumb);
        }
        await expect.element(screen.getByText('v30')).toBeVisible();
      });

      it('hides the thumb label from assistive technology', async () => {
        const screen = await render(
          <Slider defaultValue={30} getThumbLabel={(value) => `v${value}`} className='w-48' />,
        );
        expect(screen.getByText('v30').element().getAttribute('aria-hidden')).toBe('true');
      });

      it('has a 6 px track', async () => {
        const screen = await render(<Slider defaultValue={30} className='w-48' data-testid='s' />);
        const track = screen.getByTestId('s').element().querySelector('[data-slot=slider-track]');
        expect(track?.getBoundingClientRect().height).toBe(6);
      });

      it('moves the thumb for a press a few pixels above the track', async () => {
        const onValueChange = vi.fn<(value: number, details: unknown) => void>();
        const screen = await render(
          <Slider
            defaultValue={30}
            onValueChange={onValueChange}
            getThumbAriaLabel={() => 'Volume'}
            className='w-48'
            data-testid='slider'
          />,
        );
        const root = screen.getByTestId('slider').element();
        const track = root.querySelector('[data-slot=slider-track]');
        if (track === null) {
          throw new Error('the slider has no track');
        }
        const rootRect = root.getBoundingClientRect();
        const trackRect = track.getBoundingClientRect();
        await userEvent.click(root, {
          // oxlint-disable-next-line id-length -- Playwright's position keys are x and y.
          position: { x: rootRect.width * 0.8, y: trackRect.top - rootRect.top - 4 },
        });
        expect(onValueChange.mock.lastCall?.[0]).toBeGreaterThan(60);
      });

      it('dims while disabled', async () => {
        const screen = await render(
          <Slider defaultValue={30} disabled className='w-48' data-testid='slider' />,
        );
        const control = screen.getByTestId('slider').element().querySelector('[data-disabled]');
        expect(control).not.toBeNull();
        const dimmed = [...screen.getByTestId('slider').element().querySelectorAll('*')].some(
          (element) => getComputedStyle(element).opacity === '0.5',
        );
        expect(dimmed).toBe(true);
      });

      it('is as wide as its parent when horizontal', async () => {
        const screen = await render(
          <div className='flex w-52'>
            <Slider defaultValue={30} data-testid='slider' />
          </div>,
        );
        const slider = screen.getByTestId('slider').element().getBoundingClientRect();
        expect(slider.width).toBe(208);
      });

      it('is as tall as its parent when vertical', async () => {
        const screen = await render(
          <div className='h-52'>
            <Slider defaultValue={30} orientation='vertical' data-testid='slider' />
          </div>,
        );
        const slider = screen.getByTestId('slider').element().getBoundingClientRect();
        expect(slider.height).toBe(208);
      });

      it('takes a width or a height of className over its own', async () => {
        const screen = await render(
          <>
            <Slider defaultValue={30} className='w-20' data-testid='horizontal' />
            <Slider
              defaultValue={30}
              orientation='vertical'
              className='h-52'
              data-testid='vertical'
            />
          </>,
        );
        const horizontal = screen.getByTestId('horizontal').element().getBoundingClientRect();
        const vertical = screen.getByTestId('vertical').element().getBoundingClientRect();
        expect(horizontal.width).toBe(80);
        expect(vertical.height).toBe(208);
      });

      it('is 18 px wide when vertical and only as wide as its track and padding', async () => {
        const screen = await render(
          <div className='flex h-52'>
            <Slider defaultValue={30} orientation='vertical' data-testid='slider' />
          </div>,
        );
        expect(screen.getByTestId('slider').element().getBoundingClientRect().width).toBe(18);
      });

      it('is at least 160 px tall when vertical, also with a smaller height', async () => {
        const screen = await render(
          <>
            <Slider
              defaultValue={30}
              orientation='vertical'
              className='h-20'
              data-testid='slider'
            />
            <div data-testid='below'>Below</div>
          </>,
        );
        const slider = screen.getByTestId('slider').element().getBoundingClientRect();
        const below = screen.getByTestId('below').element().getBoundingClientRect();
        expect(slider.height).toBe(160);
        expect(below.top).toBe(slider.bottom);
      });
    });

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly props: { readonly value?: unknown; readonly defaultValue?: unknown };
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'a value that is a string',
          props: { value: '3' },
          message: `'value' must be a finite number or a non-empty array of finite numbers, got "3"`,
        },
        {
          description: 'a default value that is NaN',
          props: { defaultValue: Number.NaN },
          message: `'defaultValue' must be a finite number or a non-empty array of finite numbers, got NaN`,
        },
        {
          description: 'an empty array',
          props: { value: [] },
          message: `'value' must be a finite number or a non-empty array of finite numbers, got []`,
        },
        {
          description: 'an array with a value that is not a number',
          props: { defaultValue: [1, 'a'] },
          message: `'defaultValue' must be a finite number or a non-empty array of finite numbers, got [1,"a"]`,
        },
      ];
      for (const { description, props, message } of INVALID_EXAMPLES) {
        it(description, async () => {
          const call = async () => {
            await render(<Slider {...(props as object)} />);
          };
          await expect(call()).rejects.toThrow(new Error(message));
        });
      }
    });
  });
});
