import type useEmblaCarousel from 'embla-carousel-react';
import { type Context, createContext, useContext } from 'react';

import type { CarouselOrientation } from './carousel-orientations';

// The state that a Carousel shares with its parts and with an app, from
// shadcn's carousel (base-mira), fetched 2026-12-05. It is in a file of its
// own, since a component file exports only components.

/**
 * The API of a `Carousel`'s Embla carousel, which `setApi` and `useCarousel`
 * give, `undefined` until Embla has started, such as for its `selectedScrollSnap`
 * and its `on('select', …)` event.
 *
 * @example
 * const [api, setApi] = useState<CarouselApi>();
 */
export type CarouselApi = ReturnType<typeof useEmblaCarousel>[1];

/**
 * The options of a `Carousel`'s Embla carousel, such as `loop` and `align`.
 *
 * @example
 * const options: CarouselOptions = { loop: true };
 */
export type CarouselOptions = NonNullable<Parameters<typeof useEmblaCarousel>[0]>;

/**
 * A plugin of a `Carousel`'s Embla carousel, such as one that plays it.
 *
 * @example
 * const plugins: readonly CarouselPlugin[] = [];
 */
export type CarouselPlugin = NonNullable<Parameters<typeof useEmblaCarousel>[1]>[number];

/**
 * The state of a `Carousel` and the functions that move it, which
 * `useCarousel` returns.
 *
 * @example
 * const { canScrollNext, scrollNext }: CarouselContextValue = useCarousel();
 */
export interface CarouselContextValue {
  /** The ref of the element whose content Embla moves, which `CarouselContent` takes. */
  readonly carouselRef: ReturnType<typeof useEmblaCarousel>[0];
  /** Embla's API, `undefined` until Embla has started. */
  readonly api: CarouselApi;
  /** The direction in which the carousel moves. */
  readonly orientation: CarouselOrientation;
  /** Moves the carousel to the slides before. */
  readonly scrollPrev: () => void;
  /** Moves the carousel to the slides after. */
  readonly scrollNext: () => void;
  /** Whether the carousel can move to the slides before. */
  readonly canScrollPrev: boolean;
  /** Whether the carousel can move to the slides after. */
  readonly canScrollNext: boolean;
}

// The state of the Carousel around a part, undefined outside one.
export const CarouselContext: Context<CarouselContextValue | undefined> = createContext<
  CarouselContextValue | undefined
>(undefined);

/**
 * The state of the `Carousel` around a component, and the functions that move
 * it, such as for buttons of the app's own.
 *
 * @returns The state and the functions.
 * @throws {Error} When no `Carousel` is around the component.
 *
 * @example
 * const { canScrollNext, scrollNext } = useCarousel();
 * return <Button disabled={!canScrollNext} onClick={scrollNext}>More</Button>;
 */
export function useCarousel(): CarouselContextValue {
  const context = useContext(CarouselContext);
  if (context === undefined) {
    throw new Error('useCarousel must be used within a Carousel');
  }
  return context;
}
