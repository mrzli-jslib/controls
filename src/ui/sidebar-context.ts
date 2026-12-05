import { type Context, createContext, useContext } from 'react';

import type { SidebarState } from './sidebar-variants';

// The state that a SidebarProvider shares with its parts and with an app, from
// shadcn's sidebar (base-mira), fetched 2026-12-04. It is in a file of its own,
// since a component file exports only components.

/**
 * The state of a `SidebarProvider` and the functions that change it, which
 * `useSidebar` returns.
 *
 * @example
 * const { state, toggleSidebar }: SidebarContextValue = useSidebar();
 */
export interface SidebarContextValue {
  /** `'expanded'` while the sidebar is open on a wide screen, `'collapsed'` otherwise. */
  readonly state: SidebarState;
  /** Whether the sidebar is open on a wide screen. */
  readonly open: boolean;
  /** Opens or collapses the sidebar on a wide screen. */
  readonly setOpen: (open: boolean) => void;
  /** Whether the sheet of the sidebar is open on a narrow screen. */
  readonly openMobile: boolean;
  /** Opens or closes the sheet of the sidebar on a narrow screen. */
  readonly setOpenMobile: (open: boolean) => void;
  /** Whether the screen is narrower than 768 px, where the sidebar is a sheet. */
  readonly isMobile: boolean;
  /** Opens or closes the sidebar, or its sheet on a narrow screen. */
  readonly toggleSidebar: () => void;
}

// The state of the SidebarProvider around a part, undefined outside one.
export const SidebarContext: Context<SidebarContextValue | undefined> = createContext<
  SidebarContextValue | undefined
>(undefined);

/**
 * The state of the `SidebarProvider` around a component, and the functions
 * that change it, such as for a button of the app's own that collapses the
 * sidebar.
 *
 * @returns The state and the functions.
 * @throws {Error} When no `SidebarProvider` is around the component.
 *
 * @example
 * const { toggleSidebar } = useSidebar();
 * return <Button onClick={toggleSidebar}>Menu</Button>;
 */
export function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
}
