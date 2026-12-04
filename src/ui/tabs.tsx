import { Tabs as TabsPrimitive } from '@base-ui/react/tabs';
import { createContext, type ReactNode, useContext } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';
import { type TabsListVariant, type TabsOrientation, tabsListVariants } from './tabs-list-variants';

// Adapted from shadcn's tabs (base-mira), fetched 2026-12-04: compact, with
// less padding. The list's looks and the directions are in
// tabs-list-variants.ts. The classes that depend on the direction or the
// list's look are chosen from the props, through contexts, so that a caller's
// classes win, where shadcn's match the data attributes of the tabs and the
// list, which win over a caller's class. A tab matches Base UI's data-active
// and data-disabled, where shadcn's also matches disabled and aria-disabled,
// and has the button's focus ring. The tabs pass their orientation on to Base
// UI's root, which shadcn's does not, so that vertical tabs move with the up
// and down arrow keys.

const TabsOrientationContext = createContext<TabsOrientation>('horizontal');
const TabsListVariantContext = createContext<TabsListVariant>('default');

// The classes of a tab that depend on the tabs' direction.
const TAB_ORIENTATION_CLASSES = {
  horizontal: 'after:inset-x-0 after:-bottom-[3px] after:h-0.5',
  vertical: 'w-full justify-start py-1 after:inset-y-0 after:-right-[3px] after:w-0.5',
} as const satisfies Record<TabsOrientation, string>;

// The classes of a tab that depend on its list's look.
const TAB_VARIANT_CLASSES = {
  default:
    'data-active:bg-background data-active:text-foreground dark:data-active:border-input dark:data-active:bg-input/30 dark:data-active:text-foreground',
  line: 'bg-transparent data-active:bg-transparent data-active:text-foreground data-active:after:opacity-100 dark:data-active:border-transparent dark:data-active:bg-transparent dark:data-active:text-foreground',
} as const satisfies Record<TabsListVariant, string>;

/**
 * Tabs, Base UI's: a `TabsList` of `TabsTrigger`s, each showing its
 * `TabsContent` while it is the active tab. The active tab is the one whose
 * `value` is the tabs' `value`, or, uncontrolled, its `defaultValue`, which is
 * the first tab's when left out. The arrow keys move between the triggers.
 *
 * @param props The props of Base UI's tabs root, such as `value`,
 * `defaultValue`, `onValueChange` and `orientation`, `'horizontal'` when left
 * out.
 * @returns The tabs.
 *
 * @example
 * <Tabs defaultValue='chart'>
 *   <TabsList>
 *     <TabsTrigger value='chart'>Chart</TabsTrigger>
 *     <TabsTrigger value='table'>Table</TabsTrigger>
 *   </TabsList>
 *   <TabsContent value='chart'>The chart.</TabsContent>
 *   <TabsContent value='table'>The table.</TabsContent>
 * </Tabs>
 */
export function Tabs({
  className,
  orientation = 'horizontal',
  ...props
}: StyledProps<TabsPrimitive.Root.Props>): ReactNode {
  return (
    <TabsOrientationContext.Provider value={orientation}>
      <TabsPrimitive.Root
        data-slot='tabs'
        orientation={orientation}
        className={cn('flex gap-2', orientation === 'horizontal' && 'flex-col', className)}
        {...props}
      />
    </TabsOrientationContext.Provider>
  );
}

/**
 * The props of `TabsList`: Base UI's tabs list's, with its look.
 *
 * @example
 * const props: TabsListProps = { variant: 'line' };
 */
export interface TabsListProps extends StyledProps<TabsPrimitive.List.Props> {
  /** The look, `'default'` (a muted box) when left out. */
  readonly variant?: TabsListVariant;
}

/**
 * The row, or the column in vertical tabs, of `TabsTrigger`s, in one of the
 * looks of `tabsListVariants`. It is 28 px tall in horizontal tabs.
 *
 * @param props The list's props.
 * @returns The list.
 * @throws {Error} When `variant` is not one of `TABS_LIST_VARIANTS`, or the
 * tabs' `orientation` not one of `TABS_ORIENTATIONS`.
 *
 * @example
 * <TabsList variant='line'>
 *   <TabsTrigger value='chart'>Chart</TabsTrigger>
 * </TabsList>
 */
export function TabsList({
  className,
  variant = 'default',
  children,
  ...props
}: TabsListProps): ReactNode {
  const orientation = useContext(TabsOrientationContext);
  return (
    <TabsPrimitive.List
      data-slot='tabs-list'
      data-variant={variant}
      className={tabsListVariants({ variant, orientation, className })}
      {...props}
    >
      <TabsListVariantContext.Provider value={variant}>{children}</TabsListVariantContext.Provider>
    </TabsPrimitive.List>
  );
}

/**
 * The button that makes its tab active, Base UI's tab. The active one stands
 * out of its list: on the page's background in the default look, with a line
 * below it, or beside it in vertical tabs, in the line look.
 *
 * @param props The props of Base UI's tab, such as `value`, which names the
 * tab, and `disabled`.
 * @returns The trigger.
 *
 * @example
 * <TabsTrigger value='chart'>Chart</TabsTrigger>
 */
export function TabsTrigger({
  className,
  ...props
}: StyledProps<TabsPrimitive.Tab.Props>): ReactNode {
  const orientation = useContext(TabsOrientationContext);
  const variant = useContext(TabsListVariantContext);
  return (
    <TabsPrimitive.Tab
      data-slot='tabs-trigger'
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-foreground/60 transition-all outline-none after:absolute after:bg-foreground after:opacity-0 after:transition-opacity hover:text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 has-data-[icon=inline-end]:pr-1 has-data-[icon=inline-start]:pl-1 data-disabled:pointer-events-none data-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        TAB_ORIENTATION_CLASSES[orientation],
        TAB_VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}

/**
 * The content of a tab, Base UI's tabs panel, shown while the tab with the
 * same `value` is active.
 *
 * @param props The props of Base UI's tabs panel, such as `value` and
 * `keepMounted`.
 * @returns The panel.
 *
 * @example
 * <TabsContent value='chart'>The chart.</TabsContent>
 */
export function TabsContent({
  className,
  ...props
}: StyledProps<TabsPrimitive.Panel.Props>): ReactNode {
  return (
    <TabsPrimitive.Panel
      data-slot='tabs-content'
      className={cn('flex-1 text-xs/relaxed outline-none', className)}
      {...props}
    />
  );
}
