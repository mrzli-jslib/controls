import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva } from 'class-variance-authority';
import {
  type ComponentProps,
  createContext,
  type ReactElement,
  type ReactNode,
  useContext,
} from 'react';

import { cn } from '../cn';
import type { ItemMediaVariant, ItemSize, ItemVariant } from './item-variants';
import { Separator } from './separator';

// Adapted from shadcn's item (base-mira), fetched 2026-12-03, with less padding
// and smaller gaps. Its looks and sizes are listed in item-variants.ts. Its
// focus ring is the button's, 2 px where shadcn's is 3 px, and its corners
// follow the theme's radius. A group has no role='list', which shadcn's sets
// without list items in it, and Oxlint prefers a tag to that role. The parts
// that follow the item's size take it from a context, and the group's gap
// follows its items' size through a variable, so that a caller's class wins,
// where shadcn's classes match data-size, which wins over a caller's class,
// and its group matches the data-size of anything in it.

// The size of the Item around a part.
const ItemSizeContext = createContext<ItemSize>('default');

/**
 * A list of `Item`s, in a column with a gap that is smaller for small items.
 *
 * @param props The `<div>`'s props.
 * @returns The group.
 *
 * @example
 * <ItemGroup>
 *   <Item>...</Item>
 *   <ItemSeparator />
 *   <Item>...</Item>
 * </ItemGroup>
 */
export function ItemGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='item-group'
      className={cn(
        'group/item-group flex w-full flex-col gap-(--item-group-gap) [--item-group-gap:--spacing(2)] has-[[data-slot=item][data-size=sm]]:[--item-group-gap:--spacing(1.5)] has-[[data-slot=item][data-size=xs]]:[--item-group-gap:--spacing(1)]',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A line between two `Item`s of an `ItemGroup`, a horizontal `Separator`.
 *
 * @param props The separator's props.
 * @returns The separator.
 *
 * @example
 * <ItemSeparator />
 */
export function ItemSeparator({
  className,
  ...props
}: ComponentProps<typeof Separator>): ReactNode {
  return (
    <Separator
      data-slot='item-separator'
      orientation='horizontal'
      className={cn('my-1', className)}
      {...props}
    />
  );
}

const itemVariantsOf = cva(
  'group/item flex w-full flex-wrap items-center rounded-md border text-xs/relaxed transition-colors duration-100 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 [a]:transition-colors [a]:hover:bg-muted',
  {
    variants: {
      variant: {
        default: 'border-transparent',
        outline: 'border-border',
        muted: 'border-transparent bg-muted/50',
      } satisfies Record<ItemVariant, string>,
      size: {
        default: 'gap-2 px-2 py-1.5',
        sm: 'gap-2 px-2 py-1.5',
        xs: 'gap-2 px-1.5 py-1 in-data-[slot=dropdown-menu-content]:p-0 in-data-[slot=menu-content]:p-0',
      } satisfies Record<ItemSize, string>,
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

/**
 * The props of `Item`: a `<div>`'s, with Base UI's `render` prop, and its look
 * and size.
 *
 * @example
 * const props: ItemProps = { variant: 'outline', size: 'sm' };
 */
export interface ItemProps extends useRender.ComponentProps<'div'> {
  /** The look, `'default'` when left out. */
  readonly variant?: ItemVariant;
  /** The size, `'default'` when left out. */
  readonly size?: ItemSize;
}

/**
 * A row for a piece of content with a media, a title, a description and
 * actions, such as an entry of a list. Its parts are an `ItemMedia`, an
 * `ItemContent` with an `ItemTitle` and an `ItemDescription`, `ItemActions`,
 * and an `ItemHeader` and `ItemFooter`, which take a row of their own. It is
 * a `<div>`; its `render` prop renders it as another element, such as a link,
 * which then has a hover color.
 *
 * @param props The item's props.
 * @returns The item.
 *
 * @example
 * <Item variant='outline'>
 *   <ItemMedia variant='icon'><File /></ItemMedia>
 *   <ItemContent>
 *     <ItemTitle>report.pdf</ItemTitle>
 *     <ItemDescription>Uploaded today.</ItemDescription>
 *   </ItemContent>
 *   <ItemActions><Button size='sm'>Open</Button></ItemActions>
 * </Item>
 */
export function Item({
  className,
  variant = 'default',
  size = 'default',
  render,
  ...props
}: ItemProps): ReactElement {
  const item = useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      { className: cn(itemVariantsOf({ variant, size }), className) },
      props,
    ),
    render,
    state: { slot: 'item', variant, size },
  });
  return <ItemSizeContext.Provider value={size}>{item}</ItemSizeContext.Provider>;
}

const mediaVariantsOf = cva(
  'flex shrink-0 items-center justify-center gap-2 group-has-data-[slot=item-description]/item:translate-y-0.5 group-has-data-[slot=item-description]/item:self-start [&_svg]:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        icon: "[&_svg:not([class*='size-'])]:size-4",
        image: 'overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover',
      } satisfies Record<ItemMediaVariant, string>,
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

// The size of an image as the media of an item of each size.
const MEDIA_IMAGE_SIZE_CLASSES = {
  default: 'size-8',
  sm: 'size-8',
  xs: 'size-6',
} as const satisfies Record<ItemSize, string>;

// The gap between the title and the description of an item of each size.
const CONTENT_GAP_CLASSES = {
  default: 'gap-1',
  sm: 'gap-1',
  xs: 'gap-0.5',
} as const satisfies Record<ItemSize, string>;

/**
 * The props of `ItemMedia`: the `<div>`'s, and its look.
 *
 * @example
 * const props: ItemMediaProps = { variant: 'image' };
 */
export interface ItemMediaProps extends ComponentProps<'div'> {
  /** The look, `'default'` when left out. */
  readonly variant?: ItemMediaVariant;
}

/**
 * The icon, image or avatar at the start of an `Item`. An image is 32 px, and
 * 24 px in an item of the `'xs'` size.
 *
 * @param props The media's props.
 * @returns The media.
 *
 * @example
 * <ItemMedia variant='icon'><File /></ItemMedia>
 */
export function ItemMedia({ className, variant = 'default', ...props }: ItemMediaProps): ReactNode {
  const size = useContext(ItemSizeContext);
  return (
    <div
      data-slot='item-media'
      data-variant={variant}
      className={cn(
        mediaVariantsOf({ variant }),
        variant === 'image' ? MEDIA_IMAGE_SIZE_CLASSES[size] : undefined,
        className,
      )}
      {...props}
    />
  );
}

/**
 * The title and description of an `Item`, in a column that takes the space
 * between its media and its actions.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <ItemContent>
 *   <ItemTitle>report.pdf</ItemTitle>
 * </ItemContent>
 */
export function ItemContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const size = useContext(ItemSizeContext);
  return (
    <div
      data-slot='item-content'
      className={cn(
        'flex flex-1 flex-col [&+[data-slot=item-content]]:flex-none',
        CONTENT_GAP_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}

/**
 * The title of an `Item`, in a medium weight.
 *
 * @param props The `<div>`'s props.
 * @returns The title.
 *
 * @example
 * <ItemTitle>report.pdf</ItemTitle>
 */
export function ItemTitle({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='item-title'
      className={cn(
        'line-clamp-1 flex w-fit items-center gap-2 text-xs/relaxed leading-snug font-medium underline-offset-4',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The description of an `Item`, in a muted color, on two lines at most. A link
 * in it is underlined.
 *
 * @param props The `<p>`'s props.
 * @returns The description.
 *
 * @example
 * <ItemDescription>Uploaded today.</ItemDescription>
 */
export function ItemDescription({ className, ...props }: ComponentProps<'p'>): ReactNode {
  return (
    <p
      data-slot='item-description'
      className={cn(
        'line-clamp-2 text-left text-xs/relaxed font-normal text-muted-foreground [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The actions of an `Item`, such as buttons, at its end.
 *
 * @param props The `<div>`'s props.
 * @returns The actions.
 *
 * @example
 * <ItemActions><Button size='sm'>Open</Button></ItemActions>
 */
export function ItemActions({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div data-slot='item-actions' className={cn('flex items-center gap-2', className)} {...props} />
  );
}

/**
 * A row of an `Item` above the rest of its parts, with its own content.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <ItemHeader>Today</ItemHeader>
 */
export function ItemHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='item-header'
      className={cn('flex basis-full items-center justify-between gap-2', className)}
      {...props}
    />
  );
}

/**
 * A row of an `Item` below the rest of its parts, with its own content.
 *
 * @param props The `<div>`'s props.
 * @returns The footer.
 *
 * @example
 * <ItemFooter>2 files</ItemFooter>
 */
export function ItemFooter({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='item-footer'
      className={cn('flex basis-full items-center justify-between gap-2', className)}
      {...props}
    />
  );
}
