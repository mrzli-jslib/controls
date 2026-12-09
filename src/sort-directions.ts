/**
 * The directions a table's column can be sorted in: not at all (`'none'`),
 * rising (`'ascending'`) or falling (`'descending'`), the values of ARIA's
 * `aria-sort`.
 *
 * @example
 * SORT_DIRECTIONS.map((direction) => <SortableHead key={direction} direction={direction} onSort={sort}>Weight</SortableHead>);
 */
export const SORT_DIRECTIONS = ['none', 'ascending', 'descending'] as const;

/**
 * A direction of a column's sort, one of `SORT_DIRECTIONS`.
 *
 * @example
 * const direction: SortDirection = 'ascending';
 */
export type SortDirection = (typeof SORT_DIRECTIONS)[number];
