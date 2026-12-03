/**
 * The sizes of an `IconButton`, the square sizes of a `Button`: `'icon'`, as
 * tall as an `Input`, and the extra small, small and large ones.
 *
 * @example
 * ICON_BUTTON_SIZES.includes('icon-sm'); // true
 */
export const ICON_BUTTON_SIZES = ['icon', 'icon-xs', 'icon-sm', 'icon-lg'] as const;

/**
 * A size of an `IconButton`, one of `ICON_BUTTON_SIZES`.
 *
 * @example
 * const size: IconButtonSize = 'icon-sm';
 */
export type IconButtonSize = (typeof ICON_BUTTON_SIZES)[number];
