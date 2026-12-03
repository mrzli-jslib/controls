/**
 * The sides of the page that a `SheetContent` stands at: its top, its right,
 * its bottom or its left.
 *
 * @example
 * SHEET_SIDES.map((side) => <SheetContent key={side} side={side} />);
 */
export const SHEET_SIDES = ['top', 'right', 'bottom', 'left'] as const;

/**
 * A side of the page for a sheet, one of `SHEET_SIDES`.
 *
 * @example
 * const side: SheetSide = 'left';
 */
export type SheetSide = (typeof SHEET_SIDES)[number];
