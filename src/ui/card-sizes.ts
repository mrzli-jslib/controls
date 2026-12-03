/**
 * The sizes of a `Card`: its padding and the gap between its parts are 16 px
 * (`'default'`) or 12 px (`'sm'`).
 *
 * @example
 * CARD_SIZES.map((size) => <Card key={size} size={size}>{size}</Card>);
 */
export const CARD_SIZES = ['default', 'sm'] as const;

/**
 * A size of a card, one of `CARD_SIZES`.
 *
 * @example
 * const size: CardSize = 'sm';
 */
export type CardSize = (typeof CARD_SIZES)[number];
