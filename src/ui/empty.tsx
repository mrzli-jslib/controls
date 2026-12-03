import { cva } from 'class-variance-authority';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import type { EmptyMediaVariant } from './empty-media-variants';

// Adapted from shadcn's empty (base-mira), fetched 2026-12-03: compact, with
// less padding and a smaller gap. The look of the media is listed in
// empty-media-variants.ts. The box has the theme's border color, which a
// caller's border class gives its width and the dashes show in, and its
// corners follow the theme's radius. Its title takes no cn-font-heading, the
// shadcn CLI's style hook, and its description is the <p> that its types say,
// where shadcn's renders a <div>.

/**
 * The state of a part of the page that has nothing to show yet, such as an
 * empty list: a centered column with its `EmptyHeader`, which holds an
 * `EmptyMedia`, an `EmptyTitle` and an `EmptyDescription`, and an
 * `EmptyContent` with the actions. It has a dashed border color, which shows
 * once a `border` class gives it a width.
 *
 * @param props The `<div>`'s props.
 * @returns The empty state.
 *
 * @example
 * <Empty className='border'>
 *   <EmptyHeader>
 *     <EmptyMedia variant='icon'><Inbox /></EmptyMedia>
 *     <EmptyTitle>No messages</EmptyTitle>
 *     <EmptyDescription>New messages show up here.</EmptyDescription>
 *   </EmptyHeader>
 *   <EmptyContent><Button size='sm'>Refresh</Button></EmptyContent>
 * </Empty>
 */
export function Empty({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='empty'
      className={cn(
        'flex w-full min-w-0 flex-1 flex-col items-center justify-center gap-3 rounded-xl border-dashed border-border p-3 text-center text-balance',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The top of an `Empty`: its media, title and description, in a narrow column.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <EmptyHeader><EmptyTitle>No messages</EmptyTitle></EmptyHeader>
 */
export function EmptyHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='empty-header'
      className={cn('flex max-w-sm flex-col items-center gap-1', className)}
      {...props}
    />
  );
}

const mediaVariantsOf = cva(
  'mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        icon: "flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4",
      } satisfies Record<EmptyMediaVariant, string>,
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

/**
 * The props of `EmptyMedia`: the `<div>`'s, and its look.
 *
 * @example
 * const props: EmptyMediaProps = { variant: 'icon' };
 */
export interface EmptyMediaProps extends ComponentProps<'div'> {
  /** The look, `'default'` when left out. */
  readonly variant?: EmptyMediaVariant;
}

/**
 * The icon or image at the top of an `EmptyHeader`, as it is or as an icon in
 * a muted square, a look of `EMPTY_MEDIA_VARIANTS`.
 *
 * @param props The media's props.
 * @returns The media.
 *
 * @example
 * <EmptyMedia variant='icon'><Inbox /></EmptyMedia>
 */
export function EmptyMedia({
  className,
  variant = 'default',
  ...props
}: EmptyMediaProps): ReactNode {
  return (
    <div
      data-slot='empty-icon'
      data-variant={variant}
      className={cn(mediaVariantsOf({ variant }), className)}
      {...props}
    />
  );
}

/**
 * The title of an `Empty`.
 *
 * @param props The `<div>`'s props.
 * @returns The title.
 *
 * @example
 * <EmptyTitle>No messages</EmptyTitle>
 */
export function EmptyTitle({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='empty-title'
      className={cn('text-sm font-medium tracking-tight', className)}
      {...props}
    />
  );
}

/**
 * The description of an `Empty`, in a muted color. A link in it is underlined.
 *
 * @param props The `<p>`'s props.
 * @returns The description.
 *
 * @example
 * <EmptyDescription>New messages show up here.</EmptyDescription>
 */
export function EmptyDescription({ className, ...props }: ComponentProps<'p'>): ReactNode {
  return (
    <p
      data-slot='empty-description'
      className={cn(
        'text-xs/relaxed text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The actions of an `Empty`, such as buttons, under its header.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <EmptyContent><Button size='sm'>Refresh</Button></EmptyContent>
 */
export function EmptyContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='empty-content'
      className={cn(
        'flex w-full max-w-sm min-w-0 flex-col items-center gap-2 text-xs/relaxed text-balance',
        className,
      )}
      {...props}
    />
  );
}
