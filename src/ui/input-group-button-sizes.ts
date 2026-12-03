/**
 * The sizes of an `InputGroupButton`: a small button with a label (`'xs'`,
 * `'sm'`), or a square for an icon (`'icon-xs'`, `'icon-sm'`).
 *
 * @example
 * INPUT_GROUP_BUTTON_SIZES.map((size) => <InputGroupButton key={size} size={size}>{size}</InputGroupButton>);
 */
export const INPUT_GROUP_BUTTON_SIZES = ['xs', 'sm', 'icon-xs', 'icon-sm'] as const;

/**
 * A size of an input group's button, one of `INPUT_GROUP_BUTTON_SIZES`.
 *
 * @example
 * const size: InputGroupButtonSize = 'icon-xs';
 */
export type InputGroupButtonSize = (typeof INPUT_GROUP_BUTTON_SIZES)[number];
