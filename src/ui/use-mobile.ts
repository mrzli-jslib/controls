import { useSyncExternalStore } from 'react';

// Adapted from shadcn's mobile hook (base-mira), fetched 2026-12-04. It
// subscribes to a media query with React's useSyncExternalStore while a
// component that uses it is mounted, where shadcn's keeps the answer in a
// state that an effect sets, so that it is false on the first render. The query
// is the opposite of Tailwind's md variant, (width >= 48rem), so that the
// sidebar's md: classes and this hook agree at every width, where shadcn's
// compares with 767 px.

// A screen narrower than Tailwind's md breakpoint, 48rem (768 px).
const MOBILE_QUERY = '(width < 48rem)';

/**
 * Whether the screen is narrower than 768 px, Tailwind's `md` breakpoint, as a
 * phone's is. A component that calls it renders again when that changes.
 * `SidebarProvider` uses it to show its `Sidebar` as a sheet on such a screen.
 *
 * @returns Whether the screen is narrower than 768 px, `false` when the page is
 * rendered on a server.
 *
 * @example
 * const isMobile = useIsMobile();
 * return <DropdownMenuContent side={isMobile ? 'bottom' : 'right'}>{items}</DropdownMenuContent>;
 */
export function useIsMobile(): boolean {
  return useSyncExternalStore(subscribe, isMobileNow, isMobileOnServer);
}

// Calls onChange when the screen crosses the breakpoint, until the returned
// function is called.
function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
}

function isMobileNow(): boolean {
  return window.matchMedia(MOBILE_QUERY).matches;
}

// A server has no screen, so it renders the page as for a wide one.
function isMobileOnServer(): boolean {
  return false;
}
