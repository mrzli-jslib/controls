/**
 * The looks of an item of a menu, such as a `DropdownMenuItem`: in the text
 * color, on the accent background while highlighted (`'default'`), or in the
 * destructive color, for an action that deletes or can't be undone.
 *
 * @example
 * MENU_ITEM_VARIANTS.includes('destructive'); // true
 */
export const MENU_ITEM_VARIANTS = ['default', 'destructive'] as const;

/**
 * A look of an item of a menu, one of `MENU_ITEM_VARIANTS`.
 *
 * @example
 * const variant: MenuItemVariant = 'destructive';
 */
export type MenuItemVariant = (typeof MENU_ITEM_VARIANTS)[number];
