import { ContextMenu as ContextMenuPrimitive } from '@base-ui/react/context-menu';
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

// Adapted from shadcn's context menu (base-mira), fetched 2026-12-04. Its
// classes, which the dropdown menu shares, are in menu-classes.ts, and the
// looks of its items are listed in menu-item-variants.ts. An item's colors and
// an inset padding are chosen from its variant and inset props, so that a
// caller's classes win, where shadcn's match data-variant and data-inset,
// which win over a caller's class, and data-inset also matches inset={false}.
// Its parts match the data attributes that Base UI documents: an item is
// highlighted through data-highlighted, where shadcn's matches :focus, and a
// submenu trigger shows its open submenu through data-popup-open alone, and
// dims while disabled. A submenu stands as the dropdown menu's does, with its
// first item beside its trigger, where shadcn's stands 4 px lower, as the
// context menu does below the pointer. The corners follow the theme's radius.

/**
 * A context menu, Base UI's: an area, its `ContextMenuTrigger`, that opens a
 * popup of actions and settings, its `ContextMenuContent`, at the pointer on a
 * right click or a long press. It is open while `open` says so, or, without
 * `open`, until an item runs, a click outside or Esc. The arrow keys move
 * between its items, and typing jumps to an item by its text. Users may not
 * find a context menu, so its actions are also elsewhere on the page, as Base
 * UI's guidelines say.
 *
 * @param props The props of Base UI's context menu root, such as `open`,
 * `onOpenChange` and `disabled`.
 * @returns The context menu.
 *
 * @example
 * <ContextMenu>
 *   <ContextMenuTrigger className='h-32 border border-dashed'>The chart</ContextMenuTrigger>
 *   <ContextMenuContent>
 *     <ContextMenuItem onClick={copy}>Copy image</ContextMenuItem>
 *     <ContextMenuItem variant='destructive' onClick={remove}>
 *       Remove
 *     </ContextMenuItem>
 *   </ContextMenuContent>
 * </ContextMenu>
 */
export function ContextMenu(props: ContextMenuPrimitive.Root.Props): ReactNode {
  return <ContextMenuPrimitive.Root data-slot='context-menu' {...props} />;
}

/**
 * The portal that moves a context menu's popup to the end of the document.
 * `ContextMenuContent` brings its own.
 *
 * @param props The props of Base UI's menu portal.
 * @returns The portal.
 *
 * @example
 * <ContextMenuPortal container={host} />
 */
export function ContextMenuPortal(props: ContextMenuPrimitive.Portal.Props): ReactNode {
  return <ContextMenuPrimitive.Portal data-slot='context-menu-portal' {...props} />;
}

/**
 * The area that opens its `ContextMenu` on a right click or a long press, with
 * its text not selectable, so that a long press opens the menu.
 *
 * @param props The props of Base UI's context menu trigger.
 * @returns The area.
 *
 * @example
 * <ContextMenuTrigger className='h-32 border border-dashed'>The chart</ContextMenuTrigger>
 */
export function ContextMenuTrigger({
  className,
  ...props
}: StyledProps<ContextMenuPrimitive.Trigger.Props>): ReactNode {
  return (
    <ContextMenuPrimitive.Trigger
      data-slot='context-menu-trigger'
      className={cn('select-none', className)}
      {...props}
    />
  );
}

/**
 * The props of `ContextMenuContent`: Base UI's menu popup's, and where it
 * stands, from its positioner's.
 *
 * @example
 * const props: ContextMenuContentProps = { side: 'left', className: 'w-48' };
 */
export interface ContextMenuContentProps
  extends
    StyledProps<ContextMenuPrimitive.Popup.Props>,
    Pick<ContextMenuPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'> {}

/**
 * The popup of an open `ContextMenu`, at the right of the pointer and 4 px
 * below it unless `side` and `align` say otherwise, as wide as its items and
 * at least 128 px. It scrolls when it is taller than the room it has.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <ContextMenuContent className='w-48'>
 *   <ContextMenuItem onClick={copy}>Copy image</ContextMenuItem>
 * </ContextMenuContent>
 */
export function ContextMenuContent({
  className,
  align = 'start',
  alignOffset = 4,
  side = 'right',
  sideOffset = 0,
  ...props
}: ContextMenuContentProps): ReactNode {
  return (
    <ContextMenuPrimitive.Portal>
      <ContextMenuPrimitive.Positioner
        className='isolate z-50 outline-none'
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
      >
        <ContextMenuPrimitive.Popup
          data-slot='context-menu-content'
          className={cn(MENU_POPUP_CLASSES, className)}
          {...props}
        />
      </ContextMenuPrimitive.Positioner>
    </ContextMenuPrimitive.Portal>
  );
}

/**
 * A group of a menu's items, under its `ContextMenuLabel` when it has one,
 * which names it.
 *
 * @param props The props of Base UI's menu group.
 * @returns The group.
 *
 * @example
 * <ContextMenuGroup>
 *   <ContextMenuLabel>List</ContextMenuLabel>
 *   <ContextMenuItem>Rename</ContextMenuItem>
 * </ContextMenuGroup>
 */
export function ContextMenuGroup(props: ContextMenuPrimitive.Group.Props): ReactNode {
  return <ContextMenuPrimitive.Group data-slot='context-menu-group' {...props} />;
}

/**
 * The props of `ContextMenuLabel`: Base UI's menu group label's, and whether
 * its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: ContextMenuLabelProps = { inset: true, children: 'List' };
 */
export interface ContextMenuLabelProps extends StyledProps<ContextMenuPrimitive.GroupLabel.Props> {
  /** Whether its text lines up with that of the items that start with an icon. */
  readonly inset?: boolean;
}

/**
 * The muted label of a `ContextMenuGroup` or a `ContextMenuRadioGroup`,
 * over its items, which also names the group for assistive technology.
 *
 * @param props The label's props.
 * @returns The label.
 *
 * @example
 * <ContextMenuLabel>List</ContextMenuLabel>
 */
export function ContextMenuLabel({ className, inset, ...props }: ContextMenuLabelProps): ReactNode {
  return (
    <ContextMenuPrimitive.GroupLabel
      data-slot='context-menu-label'
      data-inset={inset === true ? '' : undefined}
      className={cn(MENU_LABEL_CLASSES, inset === true && MENU_INSET_CLASSES, className)}
      {...props}
    />
  );
}

/**
 * The props of `ContextMenuItem`: Base UI's menu item's, its look, and
 * whether its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: ContextMenuItemProps = { variant: 'destructive', children: 'Delete' };
 */
export interface ContextMenuItemProps extends StyledProps<ContextMenuPrimitive.Item.Props> {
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
 * `ContextMenuShortcut` after it line up.
 *
 * @param props The item's props, such as `onClick`, `closeOnClick` and
 * `disabled`.
 * @returns The item.
 *
 * @example
 * <ContextMenuItem onClick={rename}>
 *   <Pencil />
 *   Rename
 *   <ContextMenuShortcut>F2</ContextMenuShortcut>
 * </ContextMenuItem>
 */
export function ContextMenuItem({
  className,
  inset,
  variant = 'default',
  ...props
}: ContextMenuItemProps): ReactNode {
  return (
    <ContextMenuPrimitive.Item
      data-slot='context-menu-item'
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
 * A submenu of a menu: its `ContextMenuSubTrigger`, an item that opens it,
 * and its `ContextMenuSubContent`. It renders no element of its own.
 *
 * @param props The props of Base UI's menu submenu root, such as `open` and
 * `onOpenChange`.
 * @returns The submenu.
 *
 * @example
 * <ContextMenuSub>
 *   <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
 *   <ContextMenuSubContent>
 *     <ContextMenuItem>Watchlist</ContextMenuItem>
 *   </ContextMenuSubContent>
 * </ContextMenuSub>
 */
export function ContextMenuSub(props: ContextMenuPrimitive.SubmenuRoot.Props): ReactNode {
  return <ContextMenuPrimitive.SubmenuRoot data-slot='context-menu-sub' {...props} />;
}

/**
 * The props of `ContextMenuSubTrigger`: Base UI's submenu trigger's, and
 * whether its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: ContextMenuSubTriggerProps = { inset: true, children: 'Move to' };
 */
export interface ContextMenuSubTriggerProps extends StyledProps<ContextMenuPrimitive.SubmenuTrigger.Props> {
  /** Whether its text lines up with that of the items that start with an icon. */
  readonly inset?: boolean;
}

/**
 * The item of a `ContextMenuSub` that opens its submenu, on a click, on the
 * right arrow key, or while the pointer rests on it, with a chevron at its
 * end. It is on the accent background while highlighted or while its submenu
 * is open.
 *
 * @param props The trigger's props.
 * @returns The trigger.
 *
 * @example
 * <ContextMenuSubTrigger>Move to</ContextMenuSubTrigger>
 */
export function ContextMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: ContextMenuSubTriggerProps): ReactNode {
  return (
    <ContextMenuPrimitive.SubmenuTrigger
      data-slot='context-menu-sub-trigger'
      data-inset={inset === true ? '' : undefined}
      className={cn(MENU_SUB_TRIGGER_CLASSES, inset === true && MENU_INSET_CLASSES, className)}
      {...props}
    >
      {children}
      <ChevronRight className='ml-auto' />
    </ContextMenuPrimitive.SubmenuTrigger>
  );
}

/**
 * The popup of an open `ContextMenuSub`, at the right of its trigger with its
 * first item beside the trigger, unless `side` and `align` say otherwise, as
 * wide as its items and at least 128 px, with a larger shadow than the menu's.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <ContextMenuSubContent>
 *   <ContextMenuItem>Watchlist</ContextMenuItem>
 * </ContextMenuSubContent>
 */
export function ContextMenuSubContent({
  align = 'start',
  alignOffset = -3,
  side = 'right',
  sideOffset = 0,
  className,
  ...props
}: ContextMenuContentProps): ReactNode {
  return (
    <ContextMenuContent
      data-slot='context-menu-sub-content'
      className={cn('shadow-lg', className)}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

/**
 * The props of `ContextMenuCheckboxItem`: Base UI's menu checkbox item's, and
 * whether its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: ContextMenuCheckboxItemProps = { checked: true, children: 'Show volume' };
 */
export interface ContextMenuCheckboxItemProps extends StyledProps<ContextMenuPrimitive.CheckboxItem.Props> {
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
 * <ContextMenuCheckboxItem checked={showVolume} onCheckedChange={setShowVolume}>
 *   Show volume
 * </ContextMenuCheckboxItem>
 */
export function ContextMenuCheckboxItem({
  className,
  children,
  inset,
  ...props
}: ContextMenuCheckboxItemProps): ReactNode {
  return (
    <ContextMenuPrimitive.CheckboxItem
      data-slot='context-menu-checkbox-item'
      data-inset={inset === true ? '' : undefined}
      className={cn(MENU_CHECK_ITEM_CLASSES, inset === true && MENU_INSET_CLASSES, className)}
      {...props}
    >
      <span
        className={MENU_CHECK_INDICATOR_CLASSES}
        data-slot='context-menu-checkbox-item-indicator'
      >
        <ContextMenuPrimitive.CheckboxItemIndicator>
          <Check />
        </ContextMenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.CheckboxItem>
  );
}

/**
 * A group of `ContextMenuRadioItem`s, of which one is picked: its `value`,
 * kept by the group unless the caller keeps it, with `onValueChange`.
 *
 * @param props The props of Base UI's menu radio group, such as `value`,
 * `defaultValue` and `onValueChange`.
 * @returns The group.
 *
 * @example
 * <ContextMenuRadioGroup value={sort} onValueChange={setSort}>
 *   <ContextMenuRadioItem value='name'>Name</ContextMenuRadioItem>
 *   <ContextMenuRadioItem value='price'>Price</ContextMenuRadioItem>
 * </ContextMenuRadioGroup>
 */
export function ContextMenuRadioGroup(props: ContextMenuPrimitive.RadioGroup.Props): ReactNode {
  return <ContextMenuPrimitive.RadioGroup data-slot='context-menu-radio-group' {...props} />;
}

/**
 * The props of `ContextMenuRadioItem`: Base UI's menu radio item's, and
 * whether its text lines up with that of the items that start with an icon.
 *
 * @example
 * const props: ContextMenuRadioItemProps = { value: 'name', children: 'Name' };
 */
export interface ContextMenuRadioItemProps extends StyledProps<ContextMenuPrimitive.RadioItem.Props> {
  /** Whether its text lines up with that of the items that start with an icon. */
  readonly inset?: boolean;
}

/**
 * An item of a `ContextMenuRadioGroup`, with a check mark at its end while it
 * is picked. A click on it, or Enter while it is highlighted, picks its
 * `value` and leaves the menu open, unless `closeOnClick` is `true`.
 *
 * @param props The item's props, such as `value` and `disabled`.
 * @returns The item.
 *
 * @example
 * <ContextMenuRadioItem value='name'>Name</ContextMenuRadioItem>
 */
export function ContextMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: ContextMenuRadioItemProps): ReactNode {
  return (
    <ContextMenuPrimitive.RadioItem
      data-slot='context-menu-radio-item'
      data-inset={inset === true ? '' : undefined}
      className={cn(MENU_CHECK_ITEM_CLASSES, inset === true && MENU_INSET_CLASSES, className)}
      {...props}
    >
      <span className={MENU_CHECK_INDICATOR_CLASSES} data-slot='context-menu-radio-item-indicator'>
        <ContextMenuPrimitive.RadioItemIndicator>
          <Check />
        </ContextMenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </ContextMenuPrimitive.RadioItem>
  );
}

/**
 * A line between the items or groups of a menu.
 *
 * @param props The props of Base UI's separator.
 * @returns The line.
 *
 * @example
 * <ContextMenuSeparator />
 */
export function ContextMenuSeparator({
  className,
  ...props
}: StyledProps<ContextMenuPrimitive.Separator.Props>): ReactNode {
  return (
    <ContextMenuPrimitive.Separator
      data-slot='context-menu-separator'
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
 * <ContextMenuShortcut>⌘R</ContextMenuShortcut>
 */
export function ContextMenuShortcut({ className, ...props }: ComponentProps<'span'>): ReactNode {
  return (
    <span
      data-slot='context-menu-shortcut'
      className={cn(MENU_SHORTCUT_CLASSES, className)}
      {...props}
    />
  );
}
