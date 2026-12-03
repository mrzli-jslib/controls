/**
 * The looks of an `EmptyMedia`: plain (`'default'`), or an icon of 16 px in a
 * muted square (`'icon'`).
 *
 * @example
 * EMPTY_MEDIA_VARIANTS.map((variant) => <EmptyMedia key={variant} variant={variant} />);
 */
export const EMPTY_MEDIA_VARIANTS = ['default', 'icon'] as const;

/**
 * A look of an empty state's media, one of `EMPTY_MEDIA_VARIANTS`.
 *
 * @example
 * const variant: EmptyMediaVariant = 'icon';
 */
export type EmptyMediaVariant = (typeof EMPTY_MEDIA_VARIANTS)[number];
