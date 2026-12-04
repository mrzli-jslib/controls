import { NavigationMenu as NavigationMenuPrimitive } from '@base-ui/react/navigation-menu';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import { navigationMenuTriggerStyle } from './navigation-menu-trigger-style';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's navigation menu (base-mira), fetched 2026-12-04. Its
// trigger is 28 px tall, as a button is, where shadcn's is 36 px, with a
// padding of 4 px above and below and 8 px at its sides, where shadcn's are
// 6 px and 10 px. Its parts match the
// data attributes that Base UI documents: a trigger shows its open content
// through data-popup-open and dims through data-disabled, where shadcn's also
// matches data-open and :disabled, and a link is the current page through
// data-active, where shadcn's matches Radix's data-active='true'. The content
// slides in from the side of the trigger it comes from through Base UI's
// data-activation-direction, whose variants shadcn's writes in a form that
// Tailwind doesn't read, and leaves out shadcn's classes that match Radix's
// data-motion and a data-viewport that Base UI never sets. The popup's
// positioner holds a strip across the gap above it, so that the pointer stays
// over the menu on its way from the trigger to the popup, as Base UI's examples
// have it, where shadcn's gives the strip offsets but no height or absolute
// position, so it has none. shadcn's NavigationMenuIndicator is left out: its
// Base UI variant renders the trigger's icon part with Radix's indicator
// classes, which Base UI's attributes never match. The positioner is internal,
// since NavigationMenu renders it. The corners follow the theme's radius.

/**
 * The props of `NavigationMenu`: Base UI's navigation menu root's, and how its
 * popup is aligned with the trigger it opens from.
 *
 * @template TValue The type of the items' values.
 *
 * @example
 * const props: NavigationMenuProps<string> = { align: 'center', defaultValue: 'markets' };
 */
export interface NavigationMenuProps<TValue>
  extends
    StyledProps<NavigationMenuPrimitive.Root.Props<TValue>>,
    Pick<NavigationMenuPrimitive.Positioner.Props, 'align'> {}

/**
 * A navigation menu, Base UI's: a `<nav>` with a `NavigationMenuList` of
 * links and of triggers, each of which opens its `NavigationMenuContent` in a
 * popup below it while the pointer rests on it or after a click on it. The
 * popup is aligned with the trigger's start unless `align` says otherwise, 8
 * px below it, and changes its size to that of each content.
 *
 * @template TValue The type of the items' values.
 * @param props The navigation menu's props, such as `value`, the value of the
 * item whose content is open, `onValueChange`, `delay` and `closeDelay`.
 * @returns The navigation menu.
 *
 * @example
 * <NavigationMenu>
 *   <NavigationMenuList>
 *     <NavigationMenuItem>
 *       <NavigationMenuTrigger>Markets</NavigationMenuTrigger>
 *       <NavigationMenuContent>
 *         <NavigationMenuLink href='/stocks'>Stocks</NavigationMenuLink>
 *       </NavigationMenuContent>
 *     </NavigationMenuItem>
 *   </NavigationMenuList>
 * </NavigationMenu>
 */
export function NavigationMenu<TValue>({
  align = 'start',
  className,
  children,
  ...props
}: NavigationMenuProps<TValue>): ReactNode {
  return (
    <NavigationMenuPrimitive.Root
      data-slot='navigation-menu'
      className={cn('relative flex max-w-max flex-1 items-center justify-center', className)}
      {...props}
    >
      {children}
      <NavigationMenuPositioner align={align} />
    </NavigationMenuPrimitive.Root>
  );
}

/**
 * The list of a `NavigationMenu`'s items, in a row.
 *
 * @param props The props of Base UI's navigation menu list.
 * @returns The list.
 *
 * @example
 * <NavigationMenuList>
 *   <NavigationMenuItem>
 *     <NavigationMenuLink href='/docs' className={navigationMenuTriggerStyle()}>
 *       Docs
 *     </NavigationMenuLink>
 *   </NavigationMenuItem>
 * </NavigationMenuList>
 */
export function NavigationMenuList({
  className,
  ...props
}: StyledProps<NavigationMenuPrimitive.List.Props>): ReactNode {
  return (
    <NavigationMenuPrimitive.List
      data-slot='navigation-menu-list'
      className={cn('flex flex-1 list-none items-center justify-center gap-0', className)}
      {...props}
    />
  );
}

/**
 * An item of a `NavigationMenuList`: a `NavigationMenuTrigger` and its
 * `NavigationMenuContent`, or a `NavigationMenuLink`.
 *
 * @param props The props of Base UI's navigation menu item, such as `value`.
 * @returns The item.
 *
 * @example
 * <NavigationMenuItem value='markets'>
 *   <NavigationMenuTrigger>Markets</NavigationMenuTrigger>
 *   <NavigationMenuContent>
 *     <NavigationMenuLink href='/stocks'>Stocks</NavigationMenuLink>
 *   </NavigationMenuContent>
 * </NavigationMenuItem>
 */
export function NavigationMenuItem({
  className,
  ...props
}: StyledProps<NavigationMenuPrimitive.Item.Props>): ReactNode {
  return (
    <NavigationMenuPrimitive.Item
      data-slot='navigation-menu-item'
      className={cn('relative', className)}
      {...props}
    />
  );
}

/**
 * The button of a `NavigationMenuItem` that opens its content while the
 * pointer rests on it or after a click on it, with a chevron that turns while
 * the content is open, when it is on the muted background.
 *
 * @param props The props of Base UI's navigation menu trigger, such as
 * `disabled`.
 * @returns The trigger.
 *
 * @example
 * <NavigationMenuTrigger>Markets</NavigationMenuTrigger>
 */
export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: StyledProps<NavigationMenuPrimitive.Trigger.Props>): ReactNode {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot='navigation-menu-trigger'
      className={cn(navigationMenuTriggerStyle(), className)}
      {...props}
    >
      {children}{' '}
      <ChevronDown
        className='relative top-px ml-1 size-3 transition duration-300 group-data-popup-open/navigation-menu-trigger:rotate-180'
        aria-hidden='true'
      />
    </NavigationMenuPrimitive.Trigger>
  );
}

/**
 * The content of a `NavigationMenuItem`, which the popup shows while it is
 * open, such as a grid of `NavigationMenuLink`s. It fades in and slides in
 * from the side of the trigger it comes from.
 *
 * @param props The props of Base UI's navigation menu content.
 * @returns The content.
 *
 * @example
 * <NavigationMenuContent>
 *   <ul className='grid w-72 grid-cols-2'>
 *     <li>
 *       <NavigationMenuLink href='/stocks'>Stocks</NavigationMenuLink>
 *     </li>
 *   </ul>
 * </NavigationMenuContent>
 */
export function NavigationMenuContent({
  className,
  ...props
}: StyledProps<NavigationMenuPrimitive.Content.Props>): ReactNode {
  return (
    <NavigationMenuPrimitive.Content
      data-slot='navigation-menu-content'
      className={cn(
        'h-full w-auto p-1.5 transition-[opacity,transform,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] data-ending-style:opacity-0 data-starting-style:opacity-0 data-ending-style:data-[activation-direction=left]:translate-x-[50%] data-starting-style:data-[activation-direction=left]:translate-x-[-50%] data-ending-style:data-[activation-direction=right]:translate-x-[-50%] data-starting-style:data-[activation-direction=right]:translate-x-[50%] **:data-[slot=navigation-menu-link]:focus:ring-0 **:data-[slot=navigation-menu-link]:focus:outline-none',
        className,
      )}
      {...props}
    />
  );
}

// The popup of a navigation menu, below the trigger it opens from, which
// changes its size to that of each content. The strip before the positioner
// spans the gap between the trigger and the popup.
function NavigationMenuPositioner({
  align,
}: Pick<NavigationMenuPrimitive.Positioner.Props, 'align'>): ReactNode {
  return (
    <NavigationMenuPrimitive.Portal>
      <NavigationMenuPrimitive.Positioner
        side='bottom'
        sideOffset={8}
        align={align}
        alignOffset={0}
        className='isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] before:absolute data-instant:transition-none data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:-top-2 data-[side=bottom]:before:h-2 data-[side=top]:before:inset-x-0 data-[side=top]:before:-bottom-2 data-[side=top]:before:h-2'
      >
        <NavigationMenuPrimitive.Popup className='relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-xl bg-popover text-popover-foreground shadow ring-1 ring-foreground/10 transition-[opacity,transform,width,height,scale,translate] duration-[0.35s] ease-[cubic-bezier(0.22,1,0.36,1)] outline-none data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-90 data-starting-style:opacity-0'>
          <NavigationMenuPrimitive.Viewport className='relative size-full overflow-hidden' />
        </NavigationMenuPrimitive.Popup>
      </NavigationMenuPrimitive.Positioner>
    </NavigationMenuPrimitive.Portal>
  );
}

/**
 * A link of a navigation menu, in a `NavigationMenuContent`, or in the
 * `NavigationMenuList` in the look of a trigger, with
 * `navigationMenuTriggerStyle()`. It is on the muted background while the
 * pointer rests on it, and on a lighter one while it is the current page, with
 * `active`. Its `render` prop renders it as another element, such as a
 * router's link.
 *
 * @param props The props of Base UI's navigation menu link, such as `href`,
 * `active` and `closeOnClick`.
 * @returns The link.
 *
 * @example
 * <NavigationMenuLink href='/stocks' active={page === 'stocks'}>
 *   Stocks
 * </NavigationMenuLink>
 */
export function NavigationMenuLink({
  className,
  ...props
}: StyledProps<NavigationMenuPrimitive.Link.Props>): ReactNode {
  return (
    <NavigationMenuPrimitive.Link
      data-slot='navigation-menu-link'
      className={cn(
        "flex items-center gap-1.5 rounded-lg p-2 text-xs/relaxed transition-all outline-none hover:bg-muted focus:bg-muted focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-1 in-data-[slot=navigation-menu-content]:rounded-md data-active:bg-muted/50 data-active:hover:bg-muted data-active:focus:bg-muted [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}
