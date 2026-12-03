/**
 * The sizes of a `Switch`: 28 by 16.6 px (`'default'`) or 24 by 14 px
 * (`'sm'`).
 *
 * @example
 * SWITCH_SIZES.map((size) => <Switch key={size} size={size} aria-label={size} />);
 */
export const SWITCH_SIZES = ['default', 'sm'] as const;

/**
 * A size of a switch, one of `SWITCH_SIZES`.
 *
 * @example
 * const size: SwitchSize = 'sm';
 */
export type SwitchSize = (typeof SWITCH_SIZES)[number];
