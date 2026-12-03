import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar';
import { type ComponentProps, createContext, type ReactNode, useContext } from 'react';

import { cn } from '../cn';
import type { AvatarSize } from './avatar-sizes';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's avatar (base-mira), fetched 2026-12-03. Its sizes are
// listed in avatar-sizes.ts. Its corners follow the theme's radius, where
// shadcn's are rounded-full: the avatar, its image and its fallback, the ring
// over its edge, a badge and a group's count are all rounded-md. Its size
// classes are chosen from its size prop, and its parts take its size from a
// context, so that a caller's size class wins, where shadcn's classes match
// data-size, which wins over a caller's class. A group's count takes the size
// of the group's avatars through variables that the group sets, which a
// caller's size class replaces.

// The size classes of an avatar of each size.
const SIZE_CLASSES = {
  default: 'size-8',
  sm: 'size-6',
  lg: 'size-10',
} as const satisfies Record<AvatarSize, string>;

// The text size of a fallback in an avatar of each size.
const FALLBACK_TEXT_CLASSES = {
  default: 'text-sm',
  sm: 'text-xs',
  lg: 'text-sm',
} as const satisfies Record<AvatarSize, string>;

// The size classes of a badge, and of its icon, in an avatar of each size.
const BADGE_SIZE_CLASSES = {
  default: 'size-2.5 [&>svg]:size-2',
  sm: 'size-2 [&>svg]:hidden',
  lg: 'size-3 [&>svg]:size-2',
} as const satisfies Record<AvatarSize, string>;

// The size of the Avatar around a part.
const AvatarSizeContext = createContext<AvatarSize>('default');

/**
 * The props of `Avatar`: Base UI's avatar root's, and its size.
 *
 * @example
 * const props: AvatarProps = { size: 'lg' };
 */
export interface AvatarProps extends StyledProps<AvatarPrimitive.Root.Props> {
  /** The size, `'default'` when left out. */
  readonly size?: AvatarSize;
}

/**
 * A picture of a user or another entity, Base UI's avatar: an `AvatarImage`
 * that shows once it has loaded, and an `AvatarFallback` that shows until
 * then, and when the image fails or is left out. It has a thin ring over its
 * edge, and an `AvatarBadge` can mark its corner.
 *
 * @param props The avatar's props.
 * @returns The avatar.
 *
 * @example
 * <Avatar>
 *   <AvatarImage src='/people/ada.png' alt='Ada' />
 *   <AvatarFallback>AL</AvatarFallback>
 * </Avatar>
 */
export function Avatar({ className, size = 'default', ...props }: AvatarProps): ReactNode {
  return (
    <AvatarSizeContext.Provider value={size}>
      <AvatarPrimitive.Root
        data-slot='avatar'
        data-size={size}
        className={cn(
          'group/avatar relative flex shrink-0 rounded-md select-none after:absolute after:inset-0 after:rounded-md after:border after:border-border after:mix-blend-darken dark:after:mix-blend-lighten',
          SIZE_CLASSES[size],
          className,
        )}
        {...props}
      />
    </AvatarSizeContext.Provider>
  );
}

/**
 * The picture of an `Avatar`, Base UI's avatar image: an `<img>` that fills the
 * avatar once it has loaded, and is not in the page before.
 *
 * @param props The image's props, such as `src` and `alt`.
 * @returns The image.
 *
 * @example
 * <AvatarImage src='/people/ada.png' alt='Ada' />
 */
export function AvatarImage({
  className,
  ...props
}: StyledProps<AvatarPrimitive.Image.Props>): ReactNode {
  return (
    <AvatarPrimitive.Image
      data-slot='avatar-image'
      className={cn('aspect-square size-full rounded-md object-cover', className)}
      {...props}
    />
  );
}

/**
 * What an `Avatar` shows while its image loads, and when it has none or it
 * fails, Base UI's avatar fallback, such as initials. Its `delay` waits that
 * many milliseconds before it shows.
 *
 * @param props The fallback's props.
 * @returns The fallback.
 *
 * @example
 * <AvatarFallback>AL</AvatarFallback>
 */
export function AvatarFallback({
  className,
  ...props
}: StyledProps<AvatarPrimitive.Fallback.Props>): ReactNode {
  const size = useContext(AvatarSizeContext);
  return (
    <AvatarPrimitive.Fallback
      data-slot='avatar-fallback'
      className={cn(
        'flex size-full items-center justify-center rounded-md bg-muted text-muted-foreground',
        FALLBACK_TEXT_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}

/**
 * A small mark at the bottom end of an `Avatar`, such as a status dot, in the
 * primary color. It has room for an icon of 8 px, except in a small avatar.
 *
 * @param props The `<span>`'s props.
 * @returns The badge.
 *
 * @example
 * <AvatarBadge />
 */
export function AvatarBadge({ className, ...props }: ComponentProps<'span'>): ReactNode {
  const size = useContext(AvatarSizeContext);
  return (
    <span
      data-slot='avatar-badge'
      className={cn(
        'absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-md bg-primary text-primary-foreground bg-blend-color ring-2 ring-background select-none',
        BADGE_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    />
  );
}

/**
 * A row of overlapping `Avatar`s, each with a ring in the page's color, such
 * as the members of a team, which an `AvatarGroupCount` can end.
 *
 * @param props The `<div>`'s props.
 * @returns The group.
 *
 * @example
 * <AvatarGroup>
 *   <Avatar><AvatarFallback>AL</AvatarFallback></Avatar>
 *   <Avatar><AvatarFallback>GH</AvatarFallback></Avatar>
 *   <AvatarGroupCount>+3</AvatarGroupCount>
 * </AvatarGroup>
 */
export function AvatarGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='avatar-group'
      className={cn(
        'group/avatar-group flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background',
        // The size of the count and of its icon, for avatars of the lg or sm
        // size: the count falls back to those of the default size.
        'has-[[data-slot=avatar][data-size=lg]]:[--avatar-group-count-icon-size:--spacing(5)] has-[[data-slot=avatar][data-size=lg]]:[--avatar-group-count-size:--spacing(10)]',
        'has-[[data-slot=avatar][data-size=sm]]:[--avatar-group-count-icon-size:--spacing(3)] has-[[data-slot=avatar][data-size=sm]]:[--avatar-group-count-size:--spacing(6)]',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The count that ends an `AvatarGroup`, such as the number of members that
 * are not shown, in the size of the group's avatars.
 *
 * @param props The `<div>`'s props.
 * @returns The count.
 *
 * @example
 * <AvatarGroupCount>+3</AvatarGroupCount>
 */
export function AvatarGroupCount({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='avatar-group-count'
      className={cn(
        'relative flex size-[var(--avatar-group-count-size,--spacing(8))] shrink-0 items-center justify-center rounded-md bg-muted text-xs/relaxed text-muted-foreground ring-2 ring-background [&>svg]:size-[var(--avatar-group-count-icon-size,--spacing(4))]',
        className,
      )}
      {...props}
    />
  );
}
