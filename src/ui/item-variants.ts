/**
 * The looks of an `Item`: with no background and no border (`'default'`), with
 * a border (`'outline'`), or on a muted background (`'muted'`).
 *
 * @example
 * ITEM_VARIANTS.map((variant) => <Item key={variant} variant={variant}>{variant}</Item>);
 */
export const ITEM_VARIANTS = ['default', 'outline', 'muted'] as const;

/**
 * A look of an item, one of `ITEM_VARIANTS`.
 *
 * @example
 * const variant: ItemVariant = 'outline';
 */
export type ItemVariant = (typeof ITEM_VARIANTS)[number];

/**
 * The sizes of an `Item`: `'default'` and `'sm'`, which have the same padding
 * and gap and differ in the gap of their group, and `'xs'`, with less padding,
 * a smaller image as its media and a smaller gap in its group.
 *
 * @example
 * ITEM_SIZES.map((size) => <Item key={size} size={size}>{size}</Item>);
 */
export const ITEM_SIZES = ['default', 'sm', 'xs'] as const;

/**
 * A size of an item, one of `ITEM_SIZES`.
 *
 * @example
 * const size: ItemSize = 'xs';
 */
export type ItemSize = (typeof ITEM_SIZES)[number];

/**
 * The looks of an `ItemMedia`: plain (`'default'`), an icon of 16 px
 * (`'icon'`), or an image that fills a small square (`'image'`).
 *
 * @example
 * ITEM_MEDIA_VARIANTS.map((variant) => <ItemMedia key={variant} variant={variant} />);
 */
export const ITEM_MEDIA_VARIANTS = ['default', 'icon', 'image'] as const;

/**
 * A look of an item's media, one of `ITEM_MEDIA_VARIANTS`.
 *
 * @example
 * const variant: ItemMediaVariant = 'image';
 */
export type ItemMediaVariant = (typeof ITEM_MEDIA_VARIANTS)[number];
