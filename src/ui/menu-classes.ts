import type { MenuItemVariant } from './menu-item-variants';

// The classes of the parts that the dropdown menu and the context menu share,
// adapted from shadcn's (base-mira), whose two menus repeat them. Base UI's
// context menu has the menu's parts under names of its own, so each menu
// renders its own parts, with these classes. Base UI marks a highlighted item
// with data-highlighted, where shadcn's classes match :focus. An item, a
// submenu trigger and a checkbox or radio item are a group named menu-item, so
// that a shortcut in them takes the accent color while they are highlighted.

// The box of an open menu, below its trigger unless it stands elsewhere, which
// scrolls when it is taller than the room it has.
export const MENU_POPUP_CLASSES =
  'z-50 max-h-(--available-height) min-w-32 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 outline-none data-closed:animate-out data-closed:overflow-hidden data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2';

// An item that runs an action, of either look.
export const MENU_ITEM_CLASSES =
  "group/menu-item relative flex min-h-7 cursor-default items-center gap-2 rounded-md px-2 py-1 text-xs/relaxed outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5";

// The colors of an item of each look, and while it is highlighted.
export const MENU_ITEM_VARIANT_CLASSES: Readonly<Record<MenuItemVariant, string>> = {
  default:
    'data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground',
  destructive:
    'text-destructive data-highlighted:bg-destructive/10 data-highlighted:text-destructive dark:data-highlighted:bg-destructive/20 *:[svg]:text-destructive',
};

// An item that opens a submenu, on the accent background while its submenu is
// open, too.
export const MENU_SUB_TRIGGER_CLASSES =
  "group/menu-item flex min-h-7 cursor-default items-center gap-2 rounded-md px-2 py-1 text-xs outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground data-popup-open:bg-accent data-popup-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5";

// A checkbox or radio item, with room for its check mark at its end.
export const MENU_CHECK_ITEM_CLASSES =
  "group/menu-item relative flex min-h-7 cursor-default items-center gap-2 rounded-md py-1.5 pr-8 pl-2 text-xs outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5";

// The box of a checkbox or radio item's check mark, at the item's end.
export const MENU_CHECK_INDICATOR_CLASSES =
  'pointer-events-none absolute right-2 flex items-center justify-center';

// The label of a group of items.
export const MENU_LABEL_CLASSES = 'px-2 py-1.5 text-xs text-muted-foreground';

// The padding at the start of an item or a label with inset, which lines its
// text up with that of the items that start with an icon.
export const MENU_INSET_CLASSES = 'pl-7.5';

// A line between items or groups.
export const MENU_SEPARATOR_CLASSES = '-mx-1 my-1 h-px bg-border/50';

// The keys of an item's shortcut, at the item's end.
export const MENU_SHORTCUT_CLASSES =
  'ml-auto text-[0.625rem] tracking-widest text-muted-foreground group-data-highlighted/menu-item:text-accent-foreground';
