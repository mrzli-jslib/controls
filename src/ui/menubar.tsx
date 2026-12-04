import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { Menubar as MenubarPrimitive } from '@base-ui/react/menubar';
import { Check } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import {
  DropdownMenu,
  DropdownMenuContent,
  type DropdownMenuContentProps,
  DropdownMenuGroup,
  DropdownMenuItem,
  type DropdownMenuItemProps,
  DropdownMenuLabel,
  type DropdownMenuLabelProps,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  type DropdownMenuSubTriggerProps,
  DropdownMenuTrigger,
} from './dropdown-menu';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's menubar (base-mira), fetched 2026-12-04: built on the
// dropdown menu's parts, as shadcn's is, which take the menubar's data-slot.
// It is compact: the bar's padding is 2 px, where shadcn's is 4 px, and a
// trigger is 24 px tall, so that the bar is 30 px tall, where shadcn's is
// 36 px. The bar's border has the theme's color. A trigger shows its open menu
// through Base UI's data-popup-open, where shadcn's matches aria-expanded, has
// the muted background while it has the keyboard's focus, which shadcn's
// lacks, and dims while disabled. A menu is as wide as its items, where
// shadcn's, the dropdown menu's content, is as wide as its trigger, so that
// its items wrap. Its checkbox and radio items have their check mark at their
// start, as shadcn's do, 16 px for both, show other icons at 14 px, as
// shadcn's radio item does, where shadcn's checkbox item leaves them at
// Lucide's 24 px, and take no inset, which in shadcn's changes nothing.
// The parts that only pass the dropdown menu's on add none of its classes
// again, which shadcn's repeat. The corners follow the theme's radius, also a
// trigger's, where shadcn's is calc(var(--radius-md)-2px).

/**
 * A menubar, Base UI's: a row of `MenubarMenu`s, each opened by its
 * `MenubarTrigger`, as an application's menus are. The left and right arrow
 * keys move between its triggers.
 *
 * @param props The props of Base UI's menubar, such as `disabled`, `modal` and
 * `loopFocus`.
 * @returns The menubar.
 *
 * @example
 * <Menubar>
 *   <MenubarMenu>
 *     <MenubarTrigger>File</MenubarTrigger>
 *     <MenubarContent>
 *       <MenubarItem onClick={save}>Save</MenubarItem>
 *     </MenubarContent>
 *   </MenubarMenu>
 * </Menubar>
 */
export function Menubar({ className, ...props }: StyledProps<MenubarPrimitive.Props>): ReactNode {
  return (
    <MenubarPrimitive
      data-slot='menubar'
      className={cn('flex items-center rounded-lg border border-border p-0.5', className)}
      {...props}
    />
  );
}

/**
 * A menu of a `Menubar`: its `MenubarTrigger` and its `MenubarContent`. It
 * renders no element of its own.
 *
 * @template TPayload The type of the payload that a trigger gives the menu.
 * @param props The props of Base UI's menu root, such as `open` and
 * `onOpenChange`.
 * @returns The menu.
 *
 * @example
 * <MenubarMenu>
 *   <MenubarTrigger>File</MenubarTrigger>
 *   <MenubarContent>
 *     <MenubarItem onClick={save}>Save</MenubarItem>
 *   </MenubarContent>
 * </MenubarMenu>
 */
export function MenubarMenu<TPayload>(props: MenuPrimitive.Root.Props<TPayload>): ReactNode {
  return <DropdownMenu data-slot='menubar-menu' {...props} />;
}

/**
 * A group of a menu's items, under its `MenubarLabel` when it has one, which
 * names it.
 *
 * @param props The props of Base UI's menu group.
 * @returns The group.
 *
 * @example
 * <MenubarGroup>
 *   <MenubarLabel>Recent</MenubarLabel>
 *   <MenubarItem>Watchlist</MenubarItem>
 * </MenubarGroup>
 */
export function MenubarGroup(props: MenuPrimitive.Group.Props): ReactNode {
  return <DropdownMenuGroup data-slot='menubar-group' {...props} />;
}

/**
 * The portal that moves a menu's popup to the end of the document.
 * `MenubarContent` brings its own.
 *
 * @param props The props of Base UI's menu portal.
 * @returns The portal.
 *
 * @example
 * <MenubarPortal container={host} />
 */
export function MenubarPortal(props: MenuPrimitive.Portal.Props): ReactNode {
  return <DropdownMenuPortal data-slot='menubar-portal' {...props} />;
}

/**
 * The button of a `MenubarMenu` in its `Menubar`, which opens and closes the
 * menu, on the muted background while the pointer rests on it, while it has
 * the keyboard's focus and while its menu is open.
 *
 * @template TPayload The type of the payload that it gives the menu.
 * @param props The props of Base UI's menu trigger, such as `disabled`.
 * @returns The trigger.
 *
 * @example
 * <MenubarTrigger>File</MenubarTrigger>
 */
export function MenubarTrigger<TPayload>({
  className,
  ...props
}: StyledProps<MenuPrimitive.Trigger.Props<TPayload>>): ReactNode {
  return (
    <DropdownMenuTrigger
      data-slot='menubar-trigger'
      className={cn(
        'flex h-6 items-center rounded-sm px-2 text-xs/relaxed font-medium outline-hidden select-none hover:bg-muted focus-visible:bg-muted data-disabled:pointer-events-none data-disabled:opacity-50 data-popup-open:bg-muted',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The popup of an open `MenubarMenu`, below its trigger and aligned with the
 * menubar's start for the first menu, unless `side` and `align` say otherwise,
 * 3 px below the menubar, as wide as its items and at least 128 px.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <MenubarContent className='w-48'>
 *   <MenubarItem onClick={save}>Save</MenubarItem>
 * </MenubarContent>
 */
export function MenubarContent({
  className,
  align = 'start',
  alignOffset = -3,
  sideOffset = 6,
  ...props
}: DropdownMenuContentProps): ReactNode {
  return (
    <DropdownMenuContent
      data-slot='menubar-content'
      align={align}
      alignOffset={alignOffset}
      sideOffset={sideOffset}
      className={cn('w-auto', className)}
      {...props}
    />
  );
}

/**
 * An item of a menu, a `DropdownMenuItem`: it runs its `onClick` and closes
 * the menu, on the accent background while highlighted, or in the destructive
 * color with `variant='destructive'`.
 *
 * @param props The item's props, such as `onClick`, `variant` and `inset`.
 * @returns The item.
 *
 * @example
 * <MenubarItem onClick={save}>
 *   Save
 *   <MenubarShortcut>⌘S</MenubarShortcut>
 * </MenubarItem>
 */
export function MenubarItem(props: DropdownMenuItemProps): ReactNode {
  return <DropdownMenuItem data-slot='menubar-item' {...props} />;
}

// A checkbox or radio item of a menubar's menu, with its check mark at its
// start.
const CHECK_ITEM_CLASSES =
  "relative flex min-h-7 cursor-default items-center gap-2 rounded-md py-1.5 pr-2 pl-7.5 text-xs outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5";

// The box of a checkbox or radio item's 16 px check mark, at the item's start.
const CHECK_INDICATOR_CLASSES =
  'pointer-events-none absolute left-2 flex size-4 items-center justify-center';

/**
 * An item of a menu that is ticked or not, as a checkbox is, with a check mark
 * at its start while ticked, so that its text lines up with that of the items
 * that start with an icon. A click on it, or Enter while it is highlighted,
 * ticks or unticks it and leaves the menu open, unless `closeOnClick` is
 * `true`.
 *
 * @param props The props of Base UI's menu checkbox item, such as `checked`,
 * `defaultChecked` and `onCheckedChange`.
 * @returns The item.
 *
 * @example
 * <MenubarCheckboxItem checked={showGrid} onCheckedChange={setShowGrid}>
 *   Show the grid
 * </MenubarCheckboxItem>
 */
export function MenubarCheckboxItem({
  className,
  children,
  ...props
}: StyledProps<MenuPrimitive.CheckboxItem.Props>): ReactNode {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot='menubar-checkbox-item'
      className={cn(CHECK_ITEM_CLASSES, className)}
      {...props}
    >
      <span className={CHECK_INDICATOR_CLASSES}>
        <MenuPrimitive.CheckboxItemIndicator>
          <Check className='size-4' />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

/**
 * A group of `MenubarRadioItem`s, of which one is picked: its `value`, kept by
 * the group unless the caller keeps it, with `onValueChange`.
 *
 * @param props The props of Base UI's menu radio group, such as `value`,
 * `defaultValue` and `onValueChange`.
 * @returns The group.
 *
 * @example
 * <MenubarRadioGroup value={style} onValueChange={setStyle}>
 *   <MenubarRadioItem value='candles'>Candles</MenubarRadioItem>
 *   <MenubarRadioItem value='line'>Line</MenubarRadioItem>
 * </MenubarRadioGroup>
 */
export function MenubarRadioGroup(props: MenuPrimitive.RadioGroup.Props): ReactNode {
  return <DropdownMenuRadioGroup data-slot='menubar-radio-group' {...props} />;
}

/**
 * An item of a `MenubarRadioGroup`, with a check mark at its start while it
 * is picked, so that its text lines up with that of the items that start with
 * an icon. A click on it, or Enter while it is highlighted, picks its `value`
 * and leaves the menu open, unless `closeOnClick` is `true`.
 *
 * @param props The props of Base UI's menu radio item, such as `value` and
 * `disabled`.
 * @returns The item.
 *
 * @example
 * <MenubarRadioItem value='candles'>Candles</MenubarRadioItem>
 */
export function MenubarRadioItem({
  className,
  children,
  ...props
}: StyledProps<MenuPrimitive.RadioItem.Props>): ReactNode {
  return (
    <MenuPrimitive.RadioItem
      data-slot='menubar-radio-item'
      className={cn(CHECK_ITEM_CLASSES, className)}
      {...props}
    >
      <span className={CHECK_INDICATOR_CLASSES}>
        <MenuPrimitive.RadioItemIndicator>
          <Check className='size-4' />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

/**
 * The muted label of a `MenubarGroup` or a `MenubarRadioGroup`, over its
 * items, which also names the group for assistive technology, a
 * `DropdownMenuLabel`.
 *
 * @param props The label's props, such as `inset`.
 * @returns The label.
 *
 * @example
 * <MenubarLabel>Recent</MenubarLabel>
 */
export function MenubarLabel(props: DropdownMenuLabelProps): ReactNode {
  return <DropdownMenuLabel data-slot='menubar-label' {...props} />;
}

/**
 * A line between the items or groups of a menu.
 *
 * @param props The props of Base UI's separator.
 * @returns The line.
 *
 * @example
 * <MenubarSeparator />
 */
export function MenubarSeparator(props: StyledProps<MenuPrimitive.Separator.Props>): ReactNode {
  return <DropdownMenuSeparator data-slot='menubar-separator' {...props} />;
}

/**
 * The keys that run an item, at the item's end, muted, or in the accent color
 * while the item is highlighted. It only shows them: the app handles the keys.
 *
 * @param props The `<span>`'s props.
 * @returns The shortcut.
 *
 * @example
 * <MenubarShortcut>⌘S</MenubarShortcut>
 */
export function MenubarShortcut(props: ComponentProps<'span'>): ReactNode {
  return <DropdownMenuShortcut data-slot='menubar-shortcut' {...props} />;
}

/**
 * A submenu of a menu: its `MenubarSubTrigger`, an item that opens it, and its
 * `MenubarSubContent`. It renders no element of its own.
 *
 * @param props The props of Base UI's menu submenu root, such as `open` and
 * `onOpenChange`.
 * @returns The submenu.
 *
 * @example
 * <MenubarSub>
 *   <MenubarSubTrigger>Export</MenubarSubTrigger>
 *   <MenubarSubContent>
 *     <MenubarItem>CSV</MenubarItem>
 *   </MenubarSubContent>
 * </MenubarSub>
 */
export function MenubarSub(props: MenuPrimitive.SubmenuRoot.Props): ReactNode {
  return <DropdownMenuSub data-slot='menubar-sub' {...props} />;
}

/**
 * The item of a `MenubarSub` that opens its submenu, a
 * `DropdownMenuSubTrigger`, with a chevron at its end.
 *
 * @param props The trigger's props, such as `inset`.
 * @returns The trigger.
 *
 * @example
 * <MenubarSubTrigger>Export</MenubarSubTrigger>
 */
export function MenubarSubTrigger(props: DropdownMenuSubTriggerProps): ReactNode {
  return <DropdownMenuSubTrigger data-slot='menubar-sub-trigger' {...props} />;
}

/**
 * The popup of an open `MenubarSub`, at the right of its trigger, a
 * `DropdownMenuSubContent`.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <MenubarSubContent>
 *   <MenubarItem>CSV</MenubarItem>
 * </MenubarSubContent>
 */
export function MenubarSubContent(props: DropdownMenuContentProps): ReactNode {
  return <DropdownMenuSubContent data-slot='menubar-sub-content' {...props} />;
}
