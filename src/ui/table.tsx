import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';

// Adapted from shadcn's table (base-mira), fetched 2026-12-03: compact, with
// lower heads and rows, its lines in the theme's border color, which shadcn
// sets on every element in a base style that the library leaves to the app, and
// a class for the box around the table.

/**
 * The props of `Table`: the `<table>`'s, and the classes of the box around it.
 *
 * @example
 * const props: TableProps = { containerClassName: 'max-h-64' };
 */
export interface TableProps extends ComponentProps<'table'> {
  /**
   * The classes of the box around the table, which scrolls a table wider than
   * it. With a height, such as `max-h-64`, it also scrolls the rows, and a
   * `TableHeader` with `sticky` stays on top. `overflow-visible` leaves the
   * scrolling to a box outside it.
   */
  readonly containerClassName?: string;
}

/**
 * A table of compact rows, inside a box that scrolls it when it is wider than
 * the box. Its parts are `TableHeader`, `TableBody` and `TableFooter`, of
 * `TableRow`s of `TableHead`s and `TableCell`s, and a `TableCaption`.
 *
 * @param props The table's props.
 * @returns The table in its box.
 *
 * @example
 * <Table>
 *   <TableHeader>
 *     <TableRow>
 *       <TableHead>Fruit</TableHead>
 *       <TableHead className='text-right'>Amount</TableHead>
 *     </TableRow>
 *   </TableHeader>
 *   <TableBody>
 *     <TableRow data-state='selected'>
 *       <TableCell>Apple</TableCell>
 *       <TableCell className='text-right'>12</TableCell>
 *     </TableRow>
 *   </TableBody>
 * </Table>
 */
export function Table({ className, containerClassName, ...props }: TableProps): ReactNode {
  return (
    <div
      data-slot='table-container'
      className={cn('relative w-full overflow-x-auto', containerClassName)}
    >
      <table
        data-slot='table'
        className={cn('w-full caption-bottom text-xs', className)}
        {...props}
      />
    </div>
  );
}

// The header sets the color of its heads, so that a sticky one mutes them and a
// head's own class still wins, and its rows' lines below.
const HEADER_CLASSES = 'text-foreground [&_tr]:border-b';

// With `sticky`, the whole header sticks with `sticky top-0`, above the rows'
// positioned content, such as a checkbox, and on a background that hides the
// rows under it. Its lines cannot be the rows' borders: a table's borders are
// collapsed into one grid that scrolls with the rows, so a line would go away
// while the header stays. They are inset shadows instead: the header's own for
// the line below it, and a head's for the line below its row, in a selector in
// :where() so that a head's own class wins. The rows' borders must outrank
// `TableRow`'s own, so their selector is not in :where().
const STICKY_HEADER_CLASSES =
  'sticky top-0 z-10 bg-background text-muted-foreground shadow-[inset_0_-1px_0_var(--border)] [&_tr]:border-b-0 [:where(&_tr:not(:last-child)_th)]:shadow-[inset_0_-1px_0_var(--border)]';

/**
 * The props of `TableHeader`: the `<thead>`'s, and whether it sticks.
 *
 * @example
 * const props: TableHeaderProps = { sticky: true };
 */
export interface TableHeaderProps extends ComponentProps<'thead'> {
  /**
   * Whether the header stays on top while the rows scroll under it, with all
   * its rows, muted, and with its line below, which stays with it. It sticks to
   * the top of the nearest box that scrolls, so the `Table`'s box needs a
   * height, such as `containerClassName='max-h-64'`, or `overflow-visible`
   * there leaves the scrolling to a box around it.
   */
  readonly sticky?: boolean;
}

/**
 * The head of a `Table`: its rows of `TableHead`s, with a line under them. With
 * `sticky`, it stays on top while the rows scroll.
 *
 * @param props The `<thead>`'s props, and `sticky`.
 * @returns The head.
 *
 * @example
 * <Table containerClassName='max-h-64'>
 *   <TableHeader sticky>
 *     <TableRow>
 *       <TableHead>Fruit</TableHead>
 *     </TableRow>
 *   </TableHeader>
 * </Table>
 */
export function TableHeader({ className, sticky = false, ...props }: TableHeaderProps): ReactNode {
  return (
    <thead
      data-slot='table-header'
      className={cn(sticky ? STICKY_HEADER_CLASSES : HEADER_CLASSES, className)}
      {...props}
    />
  );
}

/**
 * The body of a `Table`: its rows, a line between each two.
 *
 * @param props The `<tbody>`'s props.
 * @returns The body.
 *
 * @example
 * <TableBody>
 *   <TableRow>
 *     <TableCell>Apple</TableCell>
 *   </TableRow>
 * </TableBody>
 */
export function TableBody({ className, ...props }: ComponentProps<'tbody'>): ReactNode {
  return (
    <tbody
      data-slot='table-body'
      className={cn('[&_tr:last-child]:border-0', className)}
      {...props}
    />
  );
}

/**
 * The foot of a `Table`, such as its totals, on a muted background with a line
 * above it.
 *
 * @param props The `<tfoot>`'s props.
 * @returns The foot.
 *
 * @example
 * <TableFooter>
 *   <TableRow>
 *     <TableCell>Total</TableCell>
 *   </TableRow>
 * </TableFooter>
 */
export function TableFooter({ className, ...props }: ComponentProps<'tfoot'>): ReactNode {
  return (
    <tfoot
      data-slot='table-footer'
      className={cn(
        'border-t border-border bg-muted/50 font-medium [&>tr]:last:border-b-0',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A row of a `Table`, with a line under it, lit up under the pointer, and on
 * the muted background while `data-state` is `'selected'`.
 *
 * @param props The `<tr>`'s props.
 * @returns The row.
 *
 * @example
 * <TableRow data-state={isSelected ? 'selected' : undefined} className='cursor-pointer'>
 *   <TableCell>Apple</TableCell>
 * </TableRow>
 */
export function TableRow({ className, ...props }: ComponentProps<'tr'>): ReactNode {
  return (
    <tr
      data-slot='table-row'
      className={cn(
        'border-b border-border transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A heading cell of a `Table`. It takes its color from the part of the table
 * it is in: a `TableHeader` sets it, muted when sticky, and elsewhere, such as
 * a row's head in a `TableBody`, it is the color around the table.
 *
 * @param props The `<th>`'s props.
 * @returns The cell.
 *
 * @example
 * <TableHead className='text-right'>Amount</TableHead>
 */
export function TableHead({ className, ...props }: ComponentProps<'th'>): ReactNode {
  return (
    <th
      data-slot='table-head'
      className={cn(
        'h-7 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A cell of a `Table`.
 *
 * @param props The `<td>`'s props.
 * @returns The cell.
 *
 * @example
 * <TableCell className='text-right'>12</TableCell>
 */
export function TableCell({ className, ...props }: ComponentProps<'td'>): ReactNode {
  return (
    <td
      data-slot='table-cell'
      className={cn(
        'h-7 px-2 py-0.5 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The caption of a `Table`, under it in a muted color.
 *
 * @param props The `<caption>`'s props.
 * @returns The caption.
 *
 * @example
 * <TableCaption>The amounts of the last harvest.</TableCaption>
 */
export function TableCaption({ className, ...props }: ComponentProps<'caption'>): ReactNode {
  return (
    <caption
      data-slot='table-caption'
      className={cn('mt-2 text-xs text-muted-foreground', className)}
      {...props}
    />
  );
}
