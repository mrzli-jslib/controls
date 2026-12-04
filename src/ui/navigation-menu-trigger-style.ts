/**
 * The classes of a `NavigationMenuTrigger`, for a `NavigationMenuLink` that
 * stands in a `NavigationMenuList` beside the triggers and should look like
 * them: 28 px tall, on the muted background while the pointer rests on it or
 * it has the focus.
 *
 * @returns The classes.
 *
 * @example
 * <NavigationMenuLink href='/docs' className={navigationMenuTriggerStyle()}>
 *   Docs
 * </NavigationMenuLink>
 */
export function navigationMenuTriggerStyle(): string {
  return 'group/navigation-menu-trigger inline-flex h-7 w-max items-center justify-center rounded-lg px-2 py-1 text-xs/relaxed font-medium transition-all outline-none hover:bg-muted focus:bg-muted focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-1 data-disabled:pointer-events-none data-disabled:opacity-50 data-popup-open:bg-muted/50 data-popup-open:hover:bg-muted';
}
