/**
 * The directions in which a `Carousel` moves: sideways (`'horizontal'`) or up
 * and down (`'vertical'`).
 *
 * @example
 * CAROUSEL_ORIENTATIONS.map((orientation) => <Carousel key={orientation} orientation={orientation} />);
 */
export const CAROUSEL_ORIENTATIONS = ['horizontal', 'vertical'] as const;

/**
 * A direction in which a carousel moves, one of `CAROUSEL_ORIENTATIONS`.
 *
 * @example
 * const orientation: CarouselOrientation = 'vertical';
 */
export type CarouselOrientation = (typeof CAROUSEL_ORIENTATIONS)[number];
