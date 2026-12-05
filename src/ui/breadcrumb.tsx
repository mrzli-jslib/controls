import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { ChevronRight, Ellipsis } from 'lucide-react';
import type { ComponentProps, ReactElement, ReactNode } from 'react';

import { cn } from '../cn';

// Adapted from shadcn's breadcrumb (base-mira), fetched 2026-12-04: compact,
// with a gap of 4 px between the items, where shadcn's is 6 px. Its
// separator's icon is Lucide's ChevronRight and its ellipsis's is Lucide's
// Ellipsis, which shadcn's registry names ChevronRightIcon and
// MoreHorizontalIcon in its icon placeholders, without the cn-rtl-flip class,
// a style hook that only the shadcn CLI fills in.

/**
 * A breadcrumb trail, the path to the current page: a `<nav>` named
 * `breadcrumb` that holds a `BreadcrumbList`. A caller's `aria-label` replaces
 * the name.
 *
 * @param props The `<nav>`'s props.
 * @returns The navigation.
 *
 * @example
 * <Breadcrumb>
 *   <BreadcrumbList>
 *     <BreadcrumbItem>
 *       <BreadcrumbLink href='/'>Home</BreadcrumbLink>
 *     </BreadcrumbItem>
 *     <BreadcrumbSeparator />
 *     <BreadcrumbItem>
 *       <BreadcrumbPage>Recipes</BreadcrumbPage>
 *     </BreadcrumbItem>
 *   </BreadcrumbList>
 * </Breadcrumb>
 */
export function Breadcrumb(props: ComponentProps<'nav'>): ReactNode {
  return <nav aria-label='breadcrumb' data-slot='breadcrumb' {...props} />;
}

/**
 * The ordered list of a `Breadcrumb`'s items and separators, in a row that
 * wraps, in the muted color.
 *
 * @param props The `<ol>`'s props.
 * @returns The list.
 *
 * @example
 * <BreadcrumbList>
 *   <BreadcrumbItem>Home</BreadcrumbItem>
 * </BreadcrumbList>
 */
export function BreadcrumbList({ className, ...props }: ComponentProps<'ol'>): ReactNode {
  return (
    <ol
      data-slot='breadcrumb-list'
      className={cn(
        'flex flex-wrap items-center gap-1 text-xs/relaxed wrap-break-word text-muted-foreground',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A step of a `BreadcrumbList`, which holds a `BreadcrumbLink`, a
 * `BreadcrumbPage` or a `BreadcrumbEllipsis`.
 *
 * @param props The `<li>`'s props.
 * @returns The item.
 *
 * @example
 * <BreadcrumbItem>
 *   <BreadcrumbLink href='/'>Home</BreadcrumbLink>
 * </BreadcrumbItem>
 */
export function BreadcrumbItem({ className, ...props }: ComponentProps<'li'>): ReactNode {
  return (
    <li
      data-slot='breadcrumb-item'
      className={cn('inline-flex items-center gap-1', className)}
      {...props}
    />
  );
}

/**
 * The props of `BreadcrumbLink`: an `<a>`'s, with Base UI's `render` prop.
 *
 * @example
 * const props: BreadcrumbLinkProps = { href: '/', children: 'Home' };
 */
export type BreadcrumbLinkProps = useRender.ComponentProps<'a'>;

/**
 * A link to an earlier page of the trail, which takes the foreground color
 * while the pointer is over it. It is an `<a>`; its `render` prop renders it
 * as another element, such as a router's link.
 *
 * @param props The link's props.
 * @returns The link.
 *
 * @example
 * <BreadcrumbLink href='/'>Home</BreadcrumbLink>
 */
export function BreadcrumbLink({ className, render, ...props }: BreadcrumbLinkProps): ReactElement {
  return useRender({
    defaultTagName: 'a',
    props: mergeProps<'a'>(
      { className: cn('transition-colors hover:text-foreground', className) },
      props,
    ),
    render,
    state: { slot: 'breadcrumb-link' },
  });
}

/**
 * The current page, the last step of the trail, in the foreground color. It is
 * a `<span>`, not a link, with the role `link` and `aria-disabled`, as shadcn's
 * has it, and `aria-current='page'`.
 *
 * @param props The `<span>`'s props.
 * @returns The page.
 *
 * @example
 * <BreadcrumbPage>Recipes</BreadcrumbPage>
 */
export function BreadcrumbPage({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='breadcrumb-page'
      // The role that shadcn's has, for the current page: a disabled link,
      // which no tag gives.
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role='link'
      aria-disabled='true'
      aria-current='page'
      className={cn('font-normal text-foreground', className)}
      {...props}
    />
  );
}

/**
 * The mark between two steps, an item of the list that assistive technology
 * skips. It shows a chevron unless it has children.
 *
 * @param props The `<li>`'s props.
 * @returns The separator.
 *
 * @example
 * <BreadcrumbSeparator>/</BreadcrumbSeparator>
 */
export function BreadcrumbSeparator({
  children,
  className,
  ...props
}: ComponentProps<'li'>): ReactNode {
  return (
    <li
      data-slot='breadcrumb-separator'
      // The role that shadcn's has: the item only separates.
      role='presentation'
      aria-hidden='true'
      className={cn('[&>svg]:size-3.5', className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  );
}

/**
 * A mark for steps of the trail that are left out, three dots with the text
 * `More` that assistive technology skips, which an item holds.
 *
 * @param props The `<span>`'s props.
 * @returns The ellipsis.
 *
 * @example
 * <BreadcrumbItem>
 *   <BreadcrumbEllipsis />
 * </BreadcrumbItem>
 */
export function BreadcrumbEllipsis({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='breadcrumb-ellipsis'
      // The role that shadcn's has: it only marks.
      role='presentation'
      aria-hidden='true'
      className={cn('flex size-4 items-center justify-center [&>svg]:size-3.5', className)}
      {...props}
    >
      <Ellipsis />
      <span className='sr-only'>More</span>
    </span>
  );
}
