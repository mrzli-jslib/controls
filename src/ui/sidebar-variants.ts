// The closed sets of the sidebar's props, from shadcn's sidebar (base-mira),
// fetched 2026-12-04.

/**
 * The sides of the page that a `Sidebar` stands at.
 *
 * @example
 * SIDEBAR_SIDES.map((side) => <Sidebar key={side} side={side} />);
 */
export const SIDEBAR_SIDES = ['left', 'right'] as const;

/**
 * A side of the page for a sidebar, one of `SIDEBAR_SIDES`.
 *
 * @example
 * const side: SidebarSide = 'right';
 */
export type SidebarSide = (typeof SIDEBAR_SIDES)[number];

/**
 * The looks of a `Sidebar`: a panel against the edge of the page, with a
 * border toward the page (`'sidebar'`), a panel that floats inside the edge,
 * with a ring and a shadow (`'floating'`), or a panel on the sidebar's color
 * beside a `SidebarInset` that floats on it (`'inset'`).
 *
 * @example
 * SIDEBAR_VARIANTS.map((variant) => <Sidebar key={variant} variant={variant} />);
 */
export const SIDEBAR_VARIANTS = ['sidebar', 'floating', 'inset'] as const;

/**
 * A look of a sidebar, one of `SIDEBAR_VARIANTS`.
 *
 * @example
 * const variant: SidebarVariant = 'floating';
 */
export type SidebarVariant = (typeof SIDEBAR_VARIANTS)[number];

/**
 * How a `Sidebar` collapses: it slides off the page (`'offcanvas'`), it narrows
 * to its icons (`'icon'`), or it doesn't (`'none'`).
 *
 * @example
 * SIDEBAR_COLLAPSIBLES.map((collapsible) => <Sidebar key={collapsible} collapsible={collapsible} />);
 */
export const SIDEBAR_COLLAPSIBLES = ['offcanvas', 'icon', 'none'] as const;

/**
 * How a sidebar collapses, one of `SIDEBAR_COLLAPSIBLES`.
 *
 * @example
 * const collapsible: SidebarCollapsible = 'icon';
 */
export type SidebarCollapsible = (typeof SIDEBAR_COLLAPSIBLES)[number];

/**
 * The states of a sidebar on a wide screen: open (`'expanded'`) or collapsed.
 *
 * @example
 * SIDEBAR_STATES.includes(useSidebar().state);
 */
export const SIDEBAR_STATES = ['expanded', 'collapsed'] as const;

/**
 * A state of a sidebar, one of `SIDEBAR_STATES`.
 *
 * @example
 * const state: SidebarState = 'collapsed';
 */
export type SidebarState = (typeof SIDEBAR_STATES)[number];

/**
 * The looks of a `SidebarMenuButton`: plain until the pointer is over it
 * (`'default'`), or on the page's background with a line around it
 * (`'outline'`).
 *
 * @example
 * SIDEBAR_MENU_BUTTON_VARIANTS.map((variant) => <SidebarMenuButton key={variant} variant={variant} />);
 */
export const SIDEBAR_MENU_BUTTON_VARIANTS = ['default', 'outline'] as const;

/**
 * A look of a sidebar's menu button, one of `SIDEBAR_MENU_BUTTON_VARIANTS`.
 *
 * @example
 * const variant: SidebarMenuButtonVariant = 'outline';
 */
export type SidebarMenuButtonVariant = (typeof SIDEBAR_MENU_BUTTON_VARIANTS)[number];

/**
 * The sizes of a `SidebarMenuButton`: 28 px tall (`'default'`), 24 px tall
 * (`'sm'`), or 44 px tall (`'lg'`), for two lines beside an avatar.
 *
 * @example
 * SIDEBAR_MENU_BUTTON_SIZES.map((size) => <SidebarMenuButton key={size} size={size} />);
 */
export const SIDEBAR_MENU_BUTTON_SIZES = ['default', 'sm', 'lg'] as const;

/**
 * A size of a sidebar's menu button, one of `SIDEBAR_MENU_BUTTON_SIZES`.
 *
 * @example
 * const size: SidebarMenuButtonSize = 'lg';
 */
export type SidebarMenuButtonSize = (typeof SIDEBAR_MENU_BUTTON_SIZES)[number];

/**
 * The sizes of a `SidebarMenuSubButton`, `'sm'` and `'md'`, which look the
 * same in the library's dense look, and which its `data-size` attribute
 * holds for an app's own classes.
 *
 * @example
 * SIDEBAR_MENU_SUB_BUTTON_SIZES.map((size) => <SidebarMenuSubButton key={size} size={size} />);
 */
export const SIDEBAR_MENU_SUB_BUTTON_SIZES = ['sm', 'md'] as const;

/**
 * A size of a sidebar's submenu button, one of `SIDEBAR_MENU_SUB_BUTTON_SIZES`.
 *
 * @example
 * const size: SidebarMenuSubButtonSize = 'sm';
 */
export type SidebarMenuSubButtonSize = (typeof SIDEBAR_MENU_SUB_BUTTON_SIZES)[number];
