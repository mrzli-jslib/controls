import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { ChevronLeft, ChevronRight, Ellipsis } from 'lucide-react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { cn } from '../cn';
import { type ButtonSize, buttonVariants } from './button-variants';

// Adapted from shadcn's pagination (base-mira), fetched 2026-12-04. A link is
// an <a> with the classes of buttonVariants, as the button's docs say a link
// that looks like a button is, where shadcn's renders the Button as an <a>,
// which Base UI's button, rendered as another element, gives the role button.
// Its render prop, Base UI's useRender, as the breadcrumb's link has it,
// renders it as another element, such as a router's link or a <button>.
// The previous and next links take the button's own padding beside their
// icon, 6 px, where shadcn's forces 8 px with an important class. The icons
// are Lucide's ChevronLeft, ChevronRight and Ellipsis, which shadcn's registry
// names ChevronLeftIcon, ChevronRightIcon and MoreHorizontalIcon in its icon
// placeholders, without the cn-rtl-flip class, a style hook that only the
// shadcn CLI fills in. The nav has no role, since a <nav> has it already.

/**
 * A pagination bar, a `<nav>` named `pagination`, centered in its box, that
 * holds a `PaginationContent`. A caller's `aria-label` replaces the name.
 *
 * @param props The `<nav>`'s props.
 * @returns The navigation.
 *
 * @example
 * <Pagination>
 *   <PaginationContent>
 *     <PaginationItem>
 *       <PaginationPrevious href='?page=1' />
 *     </PaginationItem>
 *     <PaginationItem>
 *       <PaginationLink href='?page=2' isActive>2</PaginationLink>
 *     </PaginationItem>
 *   </PaginationContent>
 * </Pagination>
 */
export function Pagination({ className, ...props }: ComponentProps<'nav'>): ReactNode {
  return (
    <nav
      aria-label='pagination'
      data-slot='pagination'
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    />
  );
}

/**
 * The list of a `Pagination`'s items, in a row with a gap of 2 px.
 *
 * @param props The `<ul>`'s props.
 * @returns The list.
 *
 * @example
 * <PaginationContent>
 *   <PaginationItem>
 *     <PaginationPrevious href='?page=1' />
 *   </PaginationItem>
 * </PaginationContent>
 */
export function PaginationContent({ className, ...props }: ComponentProps<'ul'>): ReactNode {
  return (
    <ul
      data-slot='pagination-content'
      className={cn('flex items-center gap-0.5', className)}
      {...props}
    />
  );
}

/**
 * An item of a `PaginationContent`, which holds a `PaginationLink`, a
 * `PaginationPrevious`, a `PaginationNext` or a `PaginationEllipsis`.
 *
 * @param props The `<li>`'s props.
 * @returns The item.
 *
 * @example
 * <PaginationItem>
 *   <PaginationLink href='?page=2'>2</PaginationLink>
 * </PaginationItem>
 */
export function PaginationItem(props: ComponentProps<'li'>): ReactNode {
  return <li data-slot='pagination-item' {...props} />;
}

/**
 * The props of `PaginationLink`: an `<a>`'s, with Base UI's `render` prop,
 * whether it is the current page and its size.
 *
 * @example
 * const props: PaginationLinkProps = { href: '?page=2', isActive: true, children: '2' };
 */
export interface PaginationLinkProps extends useRender.ComponentProps<'a'> {
  /** Whether the link is the current page, `false` when left out. */
  readonly isActive?: boolean;
  /** The size, one of `BUTTON_SIZES`, `'icon'` (a square) when left out. */
  readonly size?: ButtonSize;
}

/**
 * A link to a page, which looks like a button: outlined while it is the
 * current page, and plain until the pointer is over it otherwise. It is an
 * `<a>`, with `aria-current='page'` and `data-active` while it is the current
 * page. Its `render` prop renders it as another element, such as a router's
 * link, or a `<button>` for a pager that changes the page without an `href`,
 * which the keyboard reaches where an `<a>` without an `href` is skipped.
 *
 * @param props The link's props.
 * @returns The link.
 * @throws {Error} When `size` is not one of `BUTTON_SIZES`.
 *
 * @example
 * <PaginationLink href='?page=2' isActive>2</PaginationLink>
 *
 * @example
 * <PaginationLink render={<button type='button' />} onClick={() => { setPage(2); }}>
 *   2
 * </PaginationLink>
 */
export function PaginationLink({
  className,
  render,
  isActive = false,
  size = 'icon',
  ...props
}: PaginationLinkProps): ReactElement {
  return useRender({
    defaultTagName: 'a',
    props: mergeProps<'a'>(
      {
        'aria-current': isActive ? 'page' : undefined,
        className: buttonVariants({ variant: isActive ? 'outline' : 'ghost', size, className }),
      },
      props,
    ),
    render,
    state: { slot: 'pagination-link', active: isActive },
  });
}

/**
 * The props of `PaginationPrevious` and `PaginationNext`: a `PaginationLink`'s,
 * with the text of the link.
 *
 * @example
 * const props: PaginationStepProps = { href: '?page=1', text: 'Back' };
 */
export interface PaginationStepProps extends PaginationLinkProps {
  /** The text beside the arrow, which shows on a screen at least 640 px wide, `Previous` or `Next` when left out. */
  readonly text?: string;
}

/**
 * The link to the previous page: an arrow, and the text `Previous` on a screen
 * at least 640 px wide, named `Go to previous page` for assistive technology.
 * Its `render` prop renders it as another element, as `PaginationLink`'s does.
 *
 * @param props The link's props.
 * @returns The link.
 * @throws {Error} When `size` is not one of `BUTTON_SIZES`.
 *
 * @example
 * <PaginationPrevious href='?page=1' />
 */
export function PaginationPrevious({
  text = 'Previous',
  ...props
}: PaginationStepProps): ReactNode {
  return (
    <PaginationLink aria-label='Go to previous page' size='default' {...props}>
      <ChevronLeft data-icon='inline-start' />
      <span className='hidden sm:block'>{text}</span>
    </PaginationLink>
  );
}

/**
 * The link to the next page: the text `Next` on a screen at least 640 px wide,
 * and an arrow, named `Go to next page` for assistive technology. Its `render`
 * prop renders it as another element, as `PaginationLink`'s does.
 *
 * @param props The link's props.
 * @returns The link.
 * @throws {Error} When `size` is not one of `BUTTON_SIZES`.
 *
 * @example
 * <PaginationNext href='?page=3' />
 */
export function PaginationNext({ text = 'Next', ...props }: PaginationStepProps): ReactNode {
  return (
    <PaginationLink aria-label='Go to next page' size='default' {...props}>
      <span className='hidden sm:block'>{text}</span>
      <ChevronRight data-icon='inline-end' />
    </PaginationLink>
  );
}

/**
 * A mark for pages that are left out, a 28 px square with three dots, and the
 * text `More pages` that assistive technology skips.
 *
 * @param props The `<span>`'s props.
 * @returns The ellipsis.
 *
 * @example
 * <PaginationItem>
 *   <PaginationEllipsis />
 * </PaginationItem>
 */
export function PaginationEllipsis({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      aria-hidden
      data-slot='pagination-ellipsis'
      className={cn(
        "flex size-7 items-center justify-center [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      <Ellipsis />
      <span className='sr-only'>More pages</span>
    </span>
  );
}
