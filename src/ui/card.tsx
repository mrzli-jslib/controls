import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import type { CardSize } from './card-sizes';

// Adapted from shadcn's card (base-mira), fetched 2026-12-03. Its sizes are in
// card-sizes.ts. Its title takes no cn-font-heading, the shadcn CLI's style
// hook, and its corners follow the theme's radius. The corners of a first or
// last image go through selectors in :where(), and the padding above a first
// image through a variable, so a caller's class wins, where shadcn's child
// selector and has- class win over it.

/**
 * The props of `Card`: the `<div>`'s, and its size.
 *
 * @example
 * const props: CardProps = { size: 'sm' };
 */
export interface CardProps extends ComponentProps<'div'> {
  /** The size, `'default'` when left out. */
  readonly size?: CardSize;
}

/**
 * A box for a group of related content, on the theme's card color with a thin
 * ring. Its parts are a `CardHeader`, with a `CardTitle`, a `CardDescription`
 * and a `CardAction`, a `CardContent` and a `CardFooter`. An image that is its
 * first or last child fills the width of the card, and the card then has no
 * padding above a first one.
 *
 * @param props The card's props.
 * @returns The card.
 *
 * @example
 * <Card className='w-72'>
 *   <CardHeader>
 *     <CardTitle>Watchlist</CardTitle>
 *     <CardDescription>The symbols you follow.</CardDescription>
 *     <CardAction><Button size='sm'>Add</Button></CardAction>
 *   </CardHeader>
 *   <CardContent>AAPL, MSFT</CardContent>
 *   <CardFooter>12 symbols</CardFooter>
 * </Card>
 */
export function Card({ className, size = 'default', ...props }: CardProps): ReactNode {
  return (
    <div
      data-slot='card'
      data-size={size}
      className={cn(
        'group/card flex flex-col gap-(--card-spacing) overflow-hidden rounded-lg bg-card py-(--card-spacing) pt-(--card-top-spacing) text-xs/relaxed text-card-foreground ring-1 ring-foreground/10 [--card-spacing:--spacing(4)] [--card-top-spacing:var(--card-spacing)] has-[>img:first-child]:[--card-top-spacing:0px] data-[size=sm]:[--card-spacing:--spacing(3)] [:where(&>img:first-child)]:rounded-t-lg [:where(&>img:last-child)]:rounded-b-lg',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The top of a `Card`: its `CardTitle` and `CardDescription`, and a
 * `CardAction` at the end of both. A `border-b border-border` class gives it a line
 * under it and the space below the line.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <CardHeader>
 *   <CardTitle>Watchlist</CardTitle>
 * </CardHeader>
 */
export function CardHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='card-header'
      className={cn(
        'group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-lg px-(--card-spacing) has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-(--card-spacing)',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The title of a `Card`.
 *
 * @param props The `<div>`'s props.
 * @returns The title.
 *
 * @example
 * <CardTitle>Watchlist</CardTitle>
 */
export function CardTitle({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return <div data-slot='card-title' className={cn('text-sm font-medium', className)} {...props} />;
}

/**
 * The description of a `Card`, under its title, in a muted color.
 *
 * @param props The `<div>`'s props.
 * @returns The description.
 *
 * @example
 * <CardDescription>The symbols you follow.</CardDescription>
 */
export function CardDescription({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='card-description'
      className={cn('text-xs/relaxed text-muted-foreground', className)}
      {...props}
    />
  );
}

/**
 * Something at the end of a `CardHeader`, beside its title and description,
 * such as a button.
 *
 * @param props The `<div>`'s props.
 * @returns The action.
 *
 * @example
 * <CardAction><Button size='sm'>Add</Button></CardAction>
 */
export function CardAction({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='card-action'
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  );
}

/**
 * The main part of a `Card`, padded at its sides.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <CardContent>AAPL, MSFT</CardContent>
 */
export function CardContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div data-slot='card-content' className={cn('px-(--card-spacing)', className)} {...props} />
  );
}

/**
 * The bottom of a `Card`, a row. A `border-t border-border` class gives it a line
 * above it and the space above the line.
 *
 * @param props The `<div>`'s props.
 * @returns The footer.
 *
 * @example
 * <CardFooter>12 symbols</CardFooter>
 */
export function CardFooter({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='card-footer'
      className={cn(
        'flex items-center rounded-b-lg px-(--card-spacing) [.border-t]:pt-(--card-spacing)',
        className,
      )}
      {...props}
    />
  );
}
