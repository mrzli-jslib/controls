// Which rows of a list of rows all one height are on screen, and where to
// scroll to show one. All sizes are in pixels.

/** What decides the rows to draw. */
export interface WindowInput {
  readonly scrollTop: number;
  readonly viewportHeight: number;
  readonly rowHeight: number;
  readonly count: number;
  /** The rows drawn beyond each edge of the viewport. */
  readonly overscan: number;
}

/** The rows from `first` up to, not including, `end`. */
export interface RowWindow {
  readonly first: number;
  readonly end: number;
}

/**
 * The rows to draw: those within the viewport, also in part, and the overscan
 * beyond each edge, within the list.
 *
 * @param input The scroll, the sizes and the overscan.
 * @returns The rows.
 */
export function windowOf(input: WindowInput): RowWindow {
  const { scrollTop, viewportHeight, rowHeight, count, overscan } = input;
  const first = Math.min(count, Math.max(0, Math.floor(scrollTop / rowHeight) - overscan));
  const end = Math.min(count, Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan);
  return { first, end: Math.max(end, first) };
}

/** What decides where to scroll to show a row. */
export interface RevealInput {
  readonly scrollTop: number;
  readonly viewportHeight: number;
  readonly rowHeight: number;
  readonly index: number;
}

/**
 * The scroll position that shows a row in full with the least movement: a row
 * above the viewport at its top, one below at its bottom.
 *
 * @param input The scroll, the sizes and the row.
 * @returns The position, or `undefined` when the row is shown in full already.
 */
export function scrollTopToReveal(input: RevealInput): number | undefined {
  const { scrollTop, viewportHeight, rowHeight, index } = input;
  const top = index * rowHeight;
  const bottom = top + rowHeight;
  if (top < scrollTop) {
    return top;
  }
  if (bottom > scrollTop + viewportHeight) {
    return Math.max(0, bottom - viewportHeight);
  }
  return undefined;
}
