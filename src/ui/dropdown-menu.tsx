import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { Check, ChevronRight } from 'lucide-react';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '../cn';
import {
  MENU_CHECK_INDICATOR_CLASSES,
  MENU_CHECK_ITEM_CLASSES,
  MENU_INSET_CLASSES,
  MENU_ITEM_CLASSES,
  MENU_ITEM_VARIANT_CLASSES,
  MENU_LABEL_CLASSES,
  MENU_POPUP_CLASSES,
  MENU_SEPARATOR_CLASSES,
  MENU_SHORTCUT_CLASSES,
  MENU_SUB_TRIGGER_CLASSES,
} from './menu-classes';
import type { MenuItemVariant } from './menu-item-variants';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's dropdown menu (base-mira), fetched 2026-12-04. Its
// classes are in menu-classes.ts, and the looks of its items are listed in
// menu-item-variants.ts. An item's colors and an inset padding are chosen from
// its variant and inset props, so that a caller's classes win, where shadcn's
// match data-variant and data-inset, which win over a caller's class, and
// data-inset also matches inset={false}. Its parts match the data attributes
// that Base UI documents: an item is highlighted through data-highlighted,
// where shadcn's matches :focus, and a submenu trigger shows its open submenu
// through data-popup-open alone, and dims while disabled. The corners follow
// the theme's radius.

/**
 * A dropdown menu, Base UI's menu: a button, its `DropdownMenuTrigger`, that
 * opens a popup of actions and settings, its `DropdownMenuContent`. It is open
 * while `open` says so, or, without `open`, from a click on its trigger until
 * an item runs, a click outside or Esc. The arrow keys move between its items,
 * and typing jumps to an item by its text.
 *
 * @template TPayload The type of the payload that a trigger gives the menu.
 * @param props The props of Base UI's menu root, such as `open`,
 * `defaultOpen`, `onOpenChange` and `modal`.
 * @returns The dropdown menu.
 *
 * @example
 * <DropdownMenu>
 *   <DropdownMenuTrigger render={<Button variant='outline' />}>Actions</DropdownMenuTrigger>
 *   <DropdownMenuContent>
 *     <DropdownMenuItem onClick={rename}>Rename</DropdownMenuItem>
 *     <DropdownMenuItem variant='destructive' onClick={remove}>
 *       Delete
 *     </DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 */
export function DropdownMenu<TPayload>(props: MenuPrimitive.Root.Props<TPayload>): ReactNode {
  return <MenuPrimitive.Root data-slot='dropdown-menu' {...props} />;
}

/**
 * The portal that moves a menu's popup to the end of the document.
 * `DropdownMenuContent` brings its own.
 *
 * @param props The props of Base UI's menu portal.
 * @returns The portal.
 *
 * @example
 * <DropdownMenuPortal container={host} />
 */
export function DropdownMenuPortal(props: MenuPrimitive.Portal.Props): ReactNode {
  return <MenuPrimitive.Portal data-slot='dropdown-menu-portal' {...props} />;
}

/**
 * The button that opens and closes its `DropdownMenu`. With `openOnHover`, it
 * also opens while the pointer rests on it. Its `render` prop renders it as
 * another element, such as a `Button`.
 *
 * @template TPayload The type of the payload that it gives the menu.
 * @param props The props of Base UI's menu trigger, such as `openOnHover` and
 * `disabled`.
 * @returns The trigger.
 *
 * @example
 * <DropdownMenuTrigger render={<Button variant='outline' />}>Actions</DropdownMenuTrigger>
 */
export function DropdownMenuTrigger<TPayload>(
  props: MenuPrimitive.Trigger.Props<TPayload>,
): ReactNode {
  return <MenuPrimitive.Trigger data-slot='dropdown-menu-trigger' {...props} />;
}

/**
 * The props of `DropdownMenuContent`: Base UI's menu popup's, and where it
 * stands, from its positioner's.
 *
 * @example
 * const props: DropdownMenuContentProps = { align: 'end', className: 'w-48' };
 */
export interface DropdownMenuContentProps
  extends
    StyledProps<MenuPrimitive.Popup.Props>,
    Pick<MenuPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {}

/**
 * The popup of an open `DropdownMenu`, below its trigger and aligned with its
 * start unless `side` and `align` say otherwise, 4 px away. It is as wide as
 * its trigger and at least 128 px, unless a class gives another width, and
 * scrolls when it is taller than the room below its trigger.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <DropdownMenuContent align='end' className='w-48'>
 *   <DropdownMenuItem onClick={rename}>Rename</DropdownMenuItem>
 * </DropdownMenuContent>
 */
export function DropdownMenuContent({
  align = 'start',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = 4,
  className,
  ...props
}: DropdownMenuContentProps): ReactNode {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        className='isolate z-50 outline-none'
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <MenuPrimitive.Popup
          data-slot='dropdown-menu-content'
          className={cn(MENU_POPUP_CLASSES, 'w-(--anchor-width)', className)}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

/**
 * A group of a menu's items, under its `DropdownMenuLabel` when it has one,
 * which names it.
 *
 * @param props The props of Base UI's menu group.
 * @returns The group.
 *
 * @example
 * <DropdownMenuGroup>
 *   <DropdownMenuLabel>List</DropdownMenuLabel>
 *   <DropdownMenuItem>Rename</DropdownMenuItem>
 * </DropdownMenuGroup>
 */
export function DropdownMenuGroup(props: MenuPrimitive.Group.Props): ReactNode {
  return <MenuPrimitive.Group data-slot='dropdown-menu-group' {...props} />;
}

/**
 * The props of `DropdownMenuLabel`: Base UI's menu group label's, and whether
 * its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: DropdownMenuLabelProps = { inset: true, children: 'List' };
 */
export interface DropdownMenuLabelProps extends StyledProps<MenuPrimitive.GroupLabel.Props> {
  /** Whether its text lines up with that of the items that start with an icon. */
  readonly inset?: boolean;
}

/**
 * The muted label of a `DropdownMenuGroup` or a `DropdownMenuRadioGroup`,
 * over its items, which also names the group for assistive technology.
 *
 * @param props The label's props.
 * @returns The label.
 *
 * @example
 * <DropdownMenuLabel>List</DropdownMenuLabel>
 */
export function DropdownMenuLabel({
  className,
  inset,
  ...props
}: DropdownMenuLabelProps): ReactNode {
  return (
    <MenuPrimitive.GroupLabel
      data-slot='dropdown-menu-label'
      data-inset={inset === true ? '' : undefined}
      className={cn(MENU_LABEL_CLASSES, inset === true && MENU_INSET_CLASSES, className)}
      {...props}
    />
  );
}

/**
 * The props of `DropdownMenuItem`: Base UI's menu item's, its look, and
 * whether its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: DropdownMenuItemProps = { variant: 'destructive', children: 'Delete' };
 */
export interface DropdownMenuItemProps extends StyledProps<MenuPrimitive.Item.Props> {
  /** The look, `'default'` when left out. */
  readonly variant?: MenuItemVariant;
  /** Whether its text lines up with that of the items that start with an icon. */
  readonly inset?: boolean;
}

/**
 * An item of a menu, which runs its `onClick` on a click, or on Enter while it
 * is highlighted, and then closes the menu, unless `closeOnClick` is `false`.
 * It is on the accent background while highlighted, or in the destructive
 * color with `variant='destructive'`. An icon before its text and a
 * `DropdownMenuShortcut` after it line up.
 *
 * @param props The item's props, such as `onClick`, `closeOnClick` and
 * `disabled`.
 * @returns The item.
 *
 * @example
 * <DropdownMenuItem onClick={rename}>
 *   <Pencil />
 *   Rename
 *   <DropdownMenuShortcut>F2</DropdownMenuShortcut>
 * </DropdownMenuItem>
 */
export function DropdownMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: DropdownMenuItemProps): ReactNode {
  return (
    <MenuPrimitive.Item
      data-slot='dropdown-menu-item'
      data-inset={inset === true ? '' : undefined}
      data-variant={variant}
      className={cn(
        MENU_ITEM_CLASSES,
        MENU_ITEM_VARIANT_CLASSES[variant],
        inset === true && MENU_INSET_CLASSES,
        className,
      )}
      {...props}
    />
  );
}

/**
 * A submenu of a menu: its `DropdownMenuSubTrigger`, an item that opens it,
 * and its `DropdownMenuSubContent`. It renders no element of its own.
 *
 * @param props The props of Base UI's menu submenu root, such as `open` and
 * `onOpenChange`.
 * @returns The submenu.
 *
 * @example
 * <DropdownMenuSub>
 *   <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
 *   <DropdownMenuSubContent>
 *     <DropdownMenuItem>Watchlist</DropdownMenuItem>
 *   </DropdownMenuSubContent>
 * </DropdownMenuSub>
 */
export function DropdownMenuSub(props: MenuPrimitive.SubmenuRoot.Props): ReactNode {
  return <MenuPrimitive.SubmenuRoot data-slot='dropdown-menu-sub' {...props} />;
}

/**
 * The props of `DropdownMenuSubTrigger`: Base UI's submenu trigger's, and
 * whether its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: DropdownMenuSubTriggerProps = { inset: true, children: 'Move to' };
 */
export interface DropdownMenuSubTriggerProps extends StyledProps<MenuPrimitive.SubmenuTrigger.Props> {
  /** Whether its text lines up with that of the items that start with an icon. */
  readonly inset?: boolean;
}

/**
 * The item of a `DropdownMenuSub` that opens its submenu, on a click, on the
 * right arrow key, or while the pointer rests on it, with a chevron at its
 * end. It is on the accent background while highlighted or while its submenu
 * is open.
 *
 * @param props The trigger's props.
 * @returns The trigger.
 *
 * @example
 * <DropdownMenuSubTrigger>Move to</DropdownMenuSubTrigger>
 */
export function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: DropdownMenuSubTriggerProps): ReactNode {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot='dropdown-menu-sub-trigger'
      data-inset={inset === true ? '' : undefined}
      className={cn(MENU_SUB_TRIGGER_CLASSES, inset === true && MENU_INSET_CLASSES, className)}
      {...props}
    >
      {children}
      <ChevronRight className='ml-auto' />
    </MenuPrimitive.SubmenuTrigger>
  );
}

/**
 * The popup of an open `DropdownMenuSub`, at the right of its trigger and
 * aligned with its top unless `side` and `align` say otherwise, as wide as its
 * items and at least 128 px.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <DropdownMenuSubContent>
 *   <DropdownMenuItem>Watchlist</DropdownMenuItem>
 * </DropdownMenuSubContent>
 */
export function DropdownMenuSubContent({
  align = 'start',
  alignOffset = -3,
  side = 'right',
  sideOffset = 0,
  className,
  ...props
}: DropdownMenuContentProps): ReactNode {
  return (
    <DropdownMenuContent
      data-slot='dropdown-menu-sub-content'
      className={cn('w-auto', className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

/**
 * The props of `DropdownMenuCheckboxItem`: Base UI's menu checkbox item's, and
 * whether its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: DropdownMenuCheckboxItemProps = { checked: true, children: 'Show volume' };
 */
export interface DropdownMenuCheckboxItemProps extends StyledProps<MenuPrimitive.CheckboxItem.Props> {
  /** Whether its text lines up with that of the items that start with an icon. */
  readonly inset?: boolean;
}

/**
 * An item of a menu that is ticked or not, as a checkbox is, with a check mark
 * at its end while ticked. A click on it, or Enter while it is highlighted,
 * ticks or unticks it and leaves the menu open, unless `closeOnClick` is
 * `true`.
 *
 * @param props The item's props, such as `checked`, `defaultChecked` and
 * `onCheckedChange`.
 * @returns The item.
 *
 * @example
 * <DropdownMenuCheckboxItem checked={showVolume} onCheckedChange={setShowVolume}>
 *   Show volume
 * </DropdownMenuCheckboxItem>
 */
export function DropdownMenuCheckboxItem({
  className,
  children,
  inset,
  ...props
}: DropdownMenuCheckboxItemProps): ReactNode {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot='dropdown-menu-checkbox-item'
      data-inset={inset === true ? '' : undefined}
      className={cn(MENU_CHECK_ITEM_CLASSES, inset === true && MENU_INSET_CLASSES, className)}
      {...props}
    >
      <span
        className={MENU_CHECK_INDICATOR_CLASSES}
        data-slot='dropdown-menu-checkbox-item-indicator'
      >
        <MenuPrimitive.CheckboxItemIndicator>
          <Check />
        </MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

/**
 * A group of `DropdownMenuRadioItem`s, of which one is picked: its `value`,
 * kept by the group unless the caller keeps it, with `onValueChange`.
 *
 * @param props The props of Base UI's menu radio group, such as `value`,
 * `defaultValue` and `onValueChange`.
 * @returns The group.
 *
 * @example
 * <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
 *   <DropdownMenuRadioItem value='name'>Name</DropdownMenuRadioItem>
 *   <DropdownMenuRadioItem value='price'>Price</DropdownMenuRadioItem>
 * </DropdownMenuRadioGroup>
 */
export function DropdownMenuRadioGroup(props: MenuPrimitive.RadioGroup.Props): ReactNode {
  return <MenuPrimitive.RadioGroup data-slot='dropdown-menu-radio-group' {...props} />;
}

/**
 * The props of `DropdownMenuRadioItem`: Base UI's menu radio item's, and
 * whether its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: DropdownMenuRadioItemProps = { value: 'name', children: 'Name' };
 */
export interface DropdownMenuRadioItemProps extends StyledProps<MenuPrimitive.RadioItem.Props> {
  /** Whether its text lines up with that of the items that start with an icon. */
  readonly inset?: boolean;
}

/**
 * An item of a `DropdownMenuRadioGroup`, with a check mark at its end while it
 * is picked. A click on it, or Enter while it is highlighted, picks its
 * `value` and leaves the menu open, unless `closeOnClick` is `true`.
 *
 * @param props The item's props, such as `value` and `disabled`.
 * @returns The item.
 *
 * @example
 * <DropdownMenuRadioItem value='name'>Name</DropdownMenuRadioItem>
 */
export function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: DropdownMenuRadioItemProps): ReactNode {
  return (
    <MenuPrimitive.RadioItem
      data-slot='dropdown-menu-radio-item'
      data-inset={inset === true ? '' : undefined}
      className={cn(MENU_CHECK_ITEM_CLASSES, inset === true && MENU_INSET_CLASSES, className)}
      {...props}
    >
      <span className={MENU_CHECK_INDICATOR_CLASSES} data-slot='dropdown-menu-radio-item-indicator'>
        <MenuPrimitive.RadioItemIndicator>
          <Check />
        </MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

/**
 * A line between the items or groups of a menu.
 *
 * @param props The props of Base UI's separator.
 * @returns The line.
 *
 * @example
 * <DropdownMenuSeparator />
 */
export function DropdownMenuSeparator({
  className,
  ...props
}: StyledProps<MenuPrimitive.Separator.Props>): ReactNode {
  return (
    <MenuPrimitive.Separator
      data-slot='dropdown-menu-separator'
      className={cn(MENU_SEPARATOR_CLASSES, className)}
      {...props}
    />
  );
}

/**
 * The keys that run an item, at the item's end, muted, or in the accent color
 * while the item is highlighted. It only shows them: the app handles the keys.
 *
 * @param props The `<span>`'s props.
 * @returns The shortcut.
 *
 * @example
 * <DropdownMenuShortcut>⌘R</DropdownMenuShortcut>
 */
export function DropdownMenuShortcut({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='dropdown-menu-shortcut'
      className={cn(MENU_SHORTCUT_CLASSES, className)}
      {...props}
    />
  );
}
