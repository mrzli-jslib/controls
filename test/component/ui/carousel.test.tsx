import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '../../../src/ui/carousel';
import type { CarouselApi } from '../../../src/ui/carousel-context';
import type { CarouselOrientation } from '../../../src/ui/carousel-orientations';

const DAYS = ['Monday', 'Tuesday', 'Wednesday'] as const;

interface DaysProps {
  readonly orientation?: CarouselOrientation;
  readonly setApi?: (api: CarouselApi) => void;
  readonly onNextClick?: (event: { readonly preventDefault: () => void }) => void;
  readonly previousClassName?: string;
}

// A carousel of three days, one at a time, with its buttons.
function Days({ orientation, setApi, onNextClick, previousClassName }: DaysProps): ReactNode {
  return (
    <Carousel
      orientation={orientation}
      setApi={setApi}
      className='m-12 w-48'
      data-testid='carousel'
    >
      <CarouselContent className={orientation === 'vertical' ? 'h-24' : undefined}>
        {DAYS.map((day) => (
          <CarouselItem key={day} data-testid={day}>
            <div className='h-20 border border-border'>{day}</div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious className={previousClassName} />
      <CarouselNext onClick={onNextClick} />
    </Carousel>
  );
}

describe('carousel', () => {
  describe('Carousel()', () => {
    it('rejects an orientation that is not one of the orientations', async () => {
      // oxlint-disable-next-line typescript/no-unsafe-type-assertion
      const orientation = 'diagonal' as unknown as CarouselOrientation;
      const call = async () => {
        await render(<Carousel orientation={orientation} />);
      };
      await expect(call()).rejects.toThrow(
        new Error(`'orientation' must be one of horizontal, vertical, got "diagonal"`),
      );
    });

    it('is a region that assistive technology calls a carousel', async () => {
      const screen = await render(<Days />);
      await expect
        .element(screen.getByTestId('carousel'))
        .toHaveAttribute('aria-roledescription', 'carousel');
      await expect.element(screen.getByRole('region')).toBeInTheDocument();
    });

    it('gives Embla’s API to setApi', async () => {
      const setApi = vi.fn<(api: CarouselApi) => void>();
      await render(<Days setApi={setApi} />);
      await expect.poll(() => setApi.mock.calls.length).toBeGreaterThan(0);
      const api = setApi.mock.calls[0]?.[0];
      expect(api?.slideNodes()).toHaveLength(3);
    });

    interface Example {
      readonly description: string;
      readonly orientation: CarouselOrientation;
      readonly key: string;
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'moves on with the right arrow key when horizontal',
        orientation: 'horizontal',
        key: '{ArrowRight}',
      },
      {
        description: 'moves on with the down arrow key when vertical',
        orientation: 'vertical',
        key: '{ArrowDown}',
      },
    ];
    for (const { description, orientation, key } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(<Days orientation={orientation} />);
        const previous = screen.getByRole('button', { name: 'Previous slide' });
        await expect.element(previous).toBeDisabled();
        screen.getByRole('button', { name: 'Next slide' }).element().focus();
        await userEvent.keyboard(key);
        await expect.element(previous).toBeEnabled();
      });
    }

    it('takes no right arrow key when vertical', async () => {
      const setApi = vi.fn<(api: CarouselApi) => void>();
      const screen = await render(<Days orientation='vertical' setApi={setApi} />);
      await expect.poll(() => setApi.mock.calls.length).toBeGreaterThan(0);
      screen.getByRole('button', { name: 'Next slide' }).element().focus();
      await userEvent.keyboard('{ArrowRight}');
      expect(setApi.mock.calls[0]?.[0]?.selectedScrollSnap()).toBe(0);
    });
  });

  describe('CarouselContent()', () => {
    it('shows one slide at a time, each as wide as the carousel', async () => {
      const screen = await render(<Days />);
      const carousel = screen.getByTestId('carousel').element().getBoundingClientRect();
      const first = screen.getByTestId('Monday').element().getBoundingClientRect();
      expect(first.width).toBe(carousel.width + 8);
    });

    it('throws outside a Carousel', async () => {
      const call = async () => {
        await render(<CarouselContent />);
      };
      await expect(call()).rejects.toThrow(new Error('useCarousel must be used within a Carousel'));
    });
  });

  describe('CarouselItem()', () => {
    it('is a group that assistive technology calls a slide, 8 px after the one before', async () => {
      const screen = await render(<Days />);
      const item = screen.getByTestId('Monday');
      await expect.element(item).toHaveAttribute('role', 'group');
      await expect.element(item).toHaveAttribute('aria-roledescription', 'slide');
      expect(getComputedStyle(item.element()).paddingLeft).toBe('8px');
    });

    it('stands 8 px below the one before when vertical', async () => {
      const screen = await render(<Days orientation='vertical' />);
      expect(getComputedStyle(screen.getByTestId('Monday').element()).paddingTop).toBe('8px');
    });
  });

  describe('CarouselPrevious()', () => {
    it('moves back to the slides before', async () => {
      const screen = await render(<Days />);
      const previous = screen.getByRole('button', { name: 'Previous slide' });
      await userEvent.click(screen.getByRole('button', { name: 'Next slide' }));
      await expect.element(previous).toBeEnabled();
      await userEvent.click(previous);
      await expect.element(previous).toBeDisabled();
    });

    it('stands 8 px outside the carousel’s left side', async () => {
      const screen = await render(<Days />);
      const carousel = screen.getByTestId('carousel').element().getBoundingClientRect();
      const previous = screen
        .getByRole('button', { name: 'Previous slide' })
        .element()
        .getBoundingClientRect();
      expect(carousel.left - previous.right).toBe(8);
    });

    it('takes a position of its caller over its own', async () => {
      const screen = await render(<Days previousClassName='left-0' />);
      const carousel = screen.getByTestId('carousel').element().getBoundingClientRect();
      const previous = screen
        .getByRole('button', { name: 'Previous slide' })
        .element()
        .getBoundingClientRect();
      expect(previous.left).toBe(carousel.left);
    });
  });

  describe('CarouselNext()', () => {
    it('moves on to the slides after, and is disabled at the last', async () => {
      const screen = await render(<Days />);
      const next = screen.getByRole('button', { name: 'Next slide' });
      await userEvent.click(next);
      await expect.element(screen.getByRole('button', { name: 'Previous slide' })).toBeEnabled();
      await userEvent.click(next);
      await expect.element(next).toBeDisabled();
    });

    it('runs a caller’s onClick and then moves on', async () => {
      const onNextClick = vi.fn<() => void>();
      const screen = await render(<Days onNextClick={onNextClick} />);
      await userEvent.click(screen.getByRole('button', { name: 'Next slide' }));
      expect(onNextClick).toHaveBeenCalledOnce();
      await expect.element(screen.getByRole('button', { name: 'Previous slide' })).toBeEnabled();
    });

    it('runs a caller’s onClick first, whose preventDefault keeps it from moving', async () => {
      const onNextClick = vi.fn<(event: { readonly preventDefault: () => void }) => void>(
        (event) => {
          event.preventDefault();
        },
      );
      const setApi = vi.fn<(api: CarouselApi) => void>();
      const screen = await render(<Days onNextClick={onNextClick} setApi={setApi} />);
      await expect.poll(() => setApi.mock.calls.length).toBeGreaterThan(0);
      await userEvent.click(screen.getByRole('button', { name: 'Next slide' }));
      expect(onNextClick).toHaveBeenCalledOnce();
      expect(setApi.mock.calls[0]?.[0]?.selectedScrollSnap()).toBe(0);
    });
  });
});
