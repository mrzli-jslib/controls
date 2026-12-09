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
   * `TableHeader` with `sticky` stays on top. `overflow-visible` leaves the scrolling to
   * a box outside it.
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

// With `sticky`, a head cell sticks with `sticky top-0` and a background that
// hides the rows under it. Its line below cannot be the row's border: a table's
// borders are collapsed into one grid that scrolls with the rows, so the line
// goes away while the cell stays. It is an inset shadow on the cell instead.
const STICKY_HEAD_CLASSES =
  '[&_th]:sticky [&_th]:top-0 [&_th]:bg-background [&_th]:text-muted-foreground [&_th]:shadow-[inset_0_-1px_0_var(--border)]';

/**
 * The props of `TableHeader`: the `<thead>`'s, and whether its heads stick.
 *
 * @example
 * const props: TableHeaderProps = { sticky: true };
 */
export interface TableHeaderProps extends ComponentProps<'thead'> {
  /**
   * Whether the heads stay on top while the rows scroll under them, muted, with
   * their line below, which stays with them. They stick to the top of the
   * nearest box that scrolls, so the `Table`'s box needs a height, such as
   * `containerClassName='max-h-64'`, or `overflow-visible` there leaves the
   * scrolling to a box around it. Its classes apply to every `th` in the
   * header and win over a class on a head cell, and every head sticks at the
   * top, so it suits a header of one row: the heads of a second row would
   * stick over the first.
   */
  readonly sticky?: boolean;
}

/**
 * The head of a `Table`: its rows of `TableHead`s, with a line under them. With
 * `sticky`, the heads stay on top while the rows scroll, which suits a header
 * of one row.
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
      className={cn('[&_tr]:border-b', sticky && STICKY_HEAD_CLASSES, className)}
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
 * A heading cell of a `Table`.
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
        'h-7 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0',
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
