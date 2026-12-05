import { formatValue } from '@mrzli-jslib/inspect';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { cn } from '../cn';
import { Button, type ButtonProps } from './button';
import {
  type CarouselApi,
  CarouselContext,
  type CarouselContextValue,
  type CarouselOptions,
  type CarouselPlugin,
  useCarousel,
} from './carousel-context';
import { CAROUSEL_ORIENTATIONS, type CarouselOrientation } from './carousel-orientations';
import { isOneOf } from './is-one-of';

// Adapted from shadcn's carousel (base-mira), fetched 2026-12-05, on Embla
// (embla-carousel-react). Its orientations are listed in
// carousel-orientations.ts, and its context and useCarousel are in
// carousel-context.ts. The gap between slides is 8 px, where shadcn's is
// 16 px, and the buttons stand 8 px outside the carousel, where shadcn's
// stand 24 px outside it. The buttons' corners follow the theme's radius,
// where shadcn's are rounded-full, and their icons are Lucide's ChevronLeft
// and ChevronRight, without the cn-rtl-flip style hook. A vertical carousel
// moves with the up and down arrow keys, where shadcn's takes the left and
// right ones in both orientations. The carousel runs a caller's
// onKeyDownCapture, and a button a caller's onClick, before its own action,
// which a caller's preventDefault stops, where shadcn's are replaced by the
// caller's. It stops listening to Embla's reInit event too when it unmounts,
// where shadcn's stops listening only to select.

// The keys that move a carousel of each orientation to the slides before and
// after.
const MOVE_KEYS = {
  horizontal: { prev: 'ArrowLeft', next: 'ArrowRight' },
  vertical: { prev: 'ArrowUp', next: 'ArrowDown' },
} as const satisfies Record<CarouselOrientation, { readonly prev: string; readonly next: string }>;

/**
 * The props of `Carousel`: a `<div>`'s, Embla's options and plugins, the
 * direction in which it moves, and a function that receives Embla's API.
 *
 * @example
 * const props: CarouselProps = { opts: { loop: true }, orientation: 'vertical' };
 */
export interface CarouselProps extends ComponentProps<'div'> {
  /** Embla's options, such as `loop` and `align`. The orientation sets its `axis`. */
  readonly opts?: CarouselOptions;
  /** Embla's plugins. */
  readonly plugins?: readonly CarouselPlugin[];
  /** The direction in which it moves, `'horizontal'` when left out. */
  readonly orientation?: CarouselOrientation;
  /** Receives Embla's API once Embla has started. */
  readonly setApi?: (api: CarouselApi) => void;
}

/**
 * A carousel, built on Embla: a row of `CarouselItem`s in a
 * `CarouselContent`, of which it shows as many as fit, and which the user
 * swipes or drags, moves with a `CarouselPrevious` and a `CarouselNext`, or
 * moves with the arrow keys while the focus is in it. With
 * `orientation='vertical'` the slides stand above each other and move up and
 * down. It is a region that assistive technology calls a carousel.
 *
 * @param props The carousel's props, such as `opts`, `orientation` and
 * `setApi`.
 * @returns The carousel.
 * @throws {Error} When `orientation` is not one of `CAROUSEL_ORIENTATIONS`.
 *
 * @example
 * <Carousel className='w-48'>
 *   <CarouselContent>
 *     <CarouselItem>Monday</CarouselItem>
 *     <CarouselItem>Tuesday</CarouselItem>
 *   </CarouselContent>
 *   <CarouselPrevious />
 *   <CarouselNext />
 * </Carousel>
 */
export function Carousel({
  orientation = 'horizontal',
  opts,
  setApi,
  plugins,
  className,
  onKeyDownCapture,
  ...props
}: CarouselProps): ReactNode {
  if (!isOneOf(orientation, CAROUSEL_ORIENTATIONS)) {
    throw new Error(
      `'orientation' must be one of ${CAROUSEL_ORIENTATIONS.join(', ')}, got ${formatValue(orientation)}`,
    );
  }
  const [carouselRef, api] = useEmblaCarousel(
    { ...opts, axis: orientation === 'horizontal' ? 'x' : 'y' },
    plugins === undefined ? undefined : [...plugins],
  );
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const scrollPrev = useCallback(() => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = useCallback(() => {
    api?.scrollNext();
  }, [api]);

  useEffect(() => {
    if (api !== undefined && setApi !== undefined) {
      setApi(api);
    }
  }, [api, setApi]);

  useEffect(() => {
    if (api === undefined) {
      return undefined;
    }
    // Embla calls an event's listener with its API.
    function update(emblaApi: NonNullable<CarouselApi>): void {
      setCanScrollPrev(emblaApi.canScrollPrev());
      setCanScrollNext(emblaApi.canScrollNext());
    }
    update(api);
    api.on('reInit', update);
    api.on('select', update);
    return (): void => {
      api.off('reInit', update);
      api.off('select', update);
    };
  }, [api]);

  const context = useMemo<CarouselContextValue>(
    () => ({
      carouselRef,
      api,
      orientation,
      scrollPrev,
      scrollNext,
      canScrollPrev,
      canScrollNext,
    }),
    [carouselRef, api, orientation, scrollPrev, scrollNext, canScrollPrev, canScrollNext],
  );

  const keys = MOVE_KEYS[orientation];
  return (
    <CarouselContext.Provider value={context}>
      <div
        // A region that assistive technology names a carousel through
        // aria-roledescription, which a <section> would hold too, but whose
        // styles and place in the page's outline a carousel doesn't need.
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
        role='region'
        aria-roledescription='carousel'
        data-slot='carousel'
        className={cn('relative', className)}
        onKeyDownCapture={(event: KeyboardEvent<HTMLDivElement>) => {
          onKeyDownCapture?.(event);
          if (event.defaultPrevented) {
            return;
          }
          if (event.key === keys.prev) {
            event.preventDefault();
            scrollPrev();
          } else if (event.key === keys.next) {
            event.preventDefault();
            scrollNext();
          }
        }}
        {...props}
      />
    </CarouselContext.Provider>
  );
}

// The classes of a carousel's row of slides, by its orientation: a negative
// margin that takes back the first slide's gap.
const CONTENT_CLASSES = {
  horizontal: '-ml-2',
  vertical: '-mt-2 flex-col',
} as const satisfies Record<CarouselOrientation, string>;

/**
 * The row of a `Carousel`'s slides, in a box that hides the slides that don't
 * fit. Its `className` goes to the row. It must be inside a `Carousel`.
 *
 * @param props The row's props, a `<div>`'s.
 * @returns The content.
 * @throws {Error} When no `Carousel` is around it.
 *
 * @example
 * <CarouselContent>
 *   <CarouselItem>Monday</CarouselItem>
 * </CarouselContent>
 */
export function CarouselContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const { carouselRef, orientation } = useCarousel();
  return (
    <div ref={carouselRef} data-slot='carousel-content' className='overflow-hidden'>
      <div className={cn('flex', CONTENT_CLASSES[orientation], className)} {...props} />
    </div>
  );
}

// The classes of a slide, by its carousel's orientation: the gap before it.
const ITEM_CLASSES = {
  horizontal: 'pl-2',
  vertical: 'pt-2',
} as const satisfies Record<CarouselOrientation, string>;

/**
 * A slide of a `Carousel`, as wide as the carousel, or as tall in a vertical
 * one, unless a class gives it another size, such as `basis-1/3` for three at
 * once. It is a group that assistive technology calls a slide. It must be
 * inside a `Carousel`.
 *
 * @param props The `<div>`'s props.
 * @returns The slide.
 * @throws {Error} When no `Carousel` is around it.
 *
 * @example
 * <CarouselItem className='basis-1/3'>Monday</CarouselItem>
 */
export function CarouselItem({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const { orientation } = useCarousel();
  return (
    <div
      // A slide that assistive technology names through
      // aria-roledescription, a group of what it shows, which no tag gives
      // without a form's semantics.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='group'
      aria-roledescription='slide'
      data-slot='carousel-item'
      className={cn('min-w-0 shrink-0 grow-0 basis-full', ITEM_CLASSES[orientation], className)}
      {...props}
    />
  );
}

// The classes of the button to the slides before, by its carousel's
// orientation: at the left side's middle, or above the middle of the top, its
// chevron turned up.
const PREVIOUS_CLASSES = {
  horizontal: 'inset-y-0 -left-8 my-auto',
  vertical: '-top-8 left-1/2 -translate-x-1/2 rotate-90',
} as const satisfies Record<CarouselOrientation, string>;

/**
 * The button that moves a `Carousel` to the slides before, outside its left
 * side, or above it in a vertical carousel. It is disabled while the carousel
 * can't move back, and named "Previous slide" for assistive technology. It
 * runs a caller's `onClick` first, whose `preventDefault` keeps the carousel
 * from moving. It must be inside a `Carousel`.
 *
 * @param props The props of a `Button`, an outlined small square for an icon
 * when its `variant` and `size` are left out.
 * @returns The button.
 * @throws {Error} When no `Carousel` is around it.
 *
 * @example
 * <CarouselPrevious />
 */
export function CarouselPrevious({
  className,
  variant = 'outline',
  size = 'icon-sm',
  onClick,
  ...props
}: ButtonProps): ReactNode {
  const { orientation, scrollPrev, canScrollPrev } = useCarousel();
  return (
    <Button
      data-slot='carousel-previous'
      variant={variant}
      size={size}
      className={cn('absolute touch-manipulation', PREVIOUS_CLASSES[orientation], className)}
      disabled={!canScrollPrev}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          scrollPrev();
        }
      }}
      {...props}
    >
      <ChevronLeft />
      <span className='sr-only'>Previous slide</span>
    </Button>
  );
}

// The classes of the button to the slides after, by its carousel's
// orientation: at the right side's middle, or below the middle of the bottom,
// its chevron turned down.
const NEXT_CLASSES = {
  horizontal: 'inset-y-0 -right-8 my-auto',
  vertical: '-bottom-8 left-1/2 -translate-x-1/2 rotate-90',
} as const satisfies Record<CarouselOrientation, string>;

/**
 * The button that moves a `Carousel` to the slides after, outside its right
 * side, or below it in a vertical carousel. It is disabled while the carousel
 * can't move on, and named "Next slide" for assistive technology. It runs a
 * caller's `onClick` first, whose `preventDefault` keeps the carousel from
 * moving. It must be inside a `Carousel`.
 *
 * @param props The props of a `Button`, an outlined small square for an icon
 * when its `variant` and `size` are left out.
 * @returns The button.
 * @throws {Error} When no `Carousel` is around it.
 *
 * @example
 * <CarouselNext />
 */
export function CarouselNext({
  className,
  variant = 'outline',
  size = 'icon-sm',
  onClick,
  ...props
}: ButtonProps): ReactNode {
  const { orientation, scrollNext, canScrollNext } = useCarousel();
  return (
    <Button
      data-slot='carousel-next'
      variant={variant}
      size={size}
      className={cn('absolute touch-manipulation', NEXT_CLASSES[orientation], className)}
      disabled={!canScrollNext}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          scrollNext();
        }
      }}
      {...props}
    >
      <ChevronRight />
      <span className='sr-only'>Next slide</span>
    </Button>
  );
}
