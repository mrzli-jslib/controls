import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { PanelLeft } from 'lucide-react';
import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { cn } from '../cn';
import { Button } from './button';
import { Input } from './input';
import { Separator } from './separator';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './sheet';
import { SidebarContext, type SidebarContextValue, useSidebar } from './sidebar-context';
import type {
  SidebarCollapsible,
  SidebarMenuButtonSize,
  SidebarMenuButtonVariant,
  SidebarMenuSubButtonSize,
  SidebarSide,
  SidebarVariant,
} from './sidebar-variants';
import { Skeleton } from './skeleton';
import { Tooltip, TooltipContent, type TooltipContentProps, TooltipTrigger } from './tooltip';
import { useIsMobile } from './use-mobile';

// Adapted from shadcn's sidebar (base-mira), fetched 2026-12-04: dense, with
// rows of 28 px where shadcn's are 32 px, and square corners that follow the
// theme's radius, where shadcn's add or take 2 px. It is built on the library's
// sheet, button, input, separator, skeleton and tooltip, and its icon is
// Lucide's PanelLeft, which shadcn's registry names PanelLeftIcon, without the
// cn-rtl-flip style hook.
//
// It reads no global at the module's level. Whether the screen is narrow comes
// from useIsMobile, which subscribes to a media query while the provider is
// mounted, and the provider listens for its keyboard shortcut on the window in
// an effect. It keeps its open state in React's state, or the caller's, where
// shadcn's also writes it to a cookie: an app keeps it with defaultOpen and
// onOpenChange.
//
// The classes that depend on the sidebar's side, look and collapsed state are
// chosen in code, from the Sidebar's props and from a context that it gives
// its parts, so that a caller's class wins, where shadcn's match the data
// attributes of the sidebar and win over a caller's class. The sidebar still
// sets those attributes, for an app's own classes, such as
// group-data-[collapsible=icon]:hidden.

// The widths of the sidebar: open, as a sheet on a narrow screen, and narrowed
// to its icons, a 28 px button with 8 px at each side.
const SIDEBAR_WIDTH = '16rem';
const SIDEBAR_WIDTH_MOBILE = '18rem';
const SIDEBAR_WIDTH_ICON = '2.75rem';

// The key that toggles the sidebar with Ctrl or Cmd.
const SIDEBAR_KEYBOARD_SHORTCUT = 'b';

// How a Sidebar around a part stands and is collapsed.
interface SidebarLayout {
  readonly side: SidebarSide;
  // How the sidebar is collapsed while it is, as its data-collapsible says:
  // off the page or to its icons. Undefined while it is open, while it is a
  // sheet on a narrow screen, and when it doesn't collapse.
  readonly collapsed: Exclude<SidebarCollapsible, 'none'> | undefined;
}

// The side of a Sidebar without side, and of the parts that no Sidebar is
// around.
const DEFAULT_SIDEBAR_SIDE: SidebarSide = 'left';

const SidebarLayoutContext = createContext<SidebarLayout>({
  side: DEFAULT_SIDEBAR_SIDE,
  collapsed: undefined,
});

// Whether the Sidebar around a part shows only its icons.
function useIconsOnly(): boolean {
  return useContext(SidebarLayoutContext).collapsed === 'icon';
}

/**
 * The props of `SidebarProvider`: the `<div>`'s, and whether the sidebar is
 * open on a wide screen.
 *
 * @example
 * const props: SidebarProviderProps = { defaultOpen: false };
 */
export interface SidebarProviderProps extends ComponentProps<'div'> {
  /** Whether the sidebar starts open, without `open`, `true` when left out. */
  readonly defaultOpen?: boolean;
  /** Whether the sidebar is open on a wide screen, which the caller then keeps. */
  readonly open?: boolean;
  /** Called with whether the sidebar is to be open, when it opens or collapses on a wide screen. */
  readonly onOpenChange?: (open: boolean) => void;
}

/**
 * The box of a page with a `Sidebar`, which holds its state for the parts and
 * for `useSidebar`: a row at least as tall as the screen, with the sidebar
 * and a `SidebarInset` in it. On a screen at least 768 px wide, the sidebar is
 * open while `open` says so, or, without `open`, from `defaultOpen` until a
 * `SidebarTrigger`, a `SidebarRail` or Ctrl+B (Cmd+B on a Mac) toggles it. On
 * a narrower screen, it is a sheet, closed until they open it. The sidebar is
 * 256 px wide, 288 px as a sheet, and 44 px narrowed to its icons, which the
 * variables `--sidebar-width` and `--sidebar-width-icon` in `style` change.
 *
 * @param props The box's props.
 * @returns The box.
 *
 * @example
 * <SidebarProvider defaultOpen={saved} onOpenChange={save}>
 *   <Sidebar>
 *     <SidebarContent>...</SidebarContent>
 *   </Sidebar>
 *   <SidebarInset>
 *     <SidebarTrigger />
 *   </SidebarInset>
 * </SidebarProvider>
 */
export function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  className,
  style,
  children,
  ...props
}: SidebarProviderProps): ReactNode {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = useState(false);
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;

  const setOpen = useCallback(
    (value: boolean) => {
      if (openProp === undefined) {
        setUncontrolledOpen(value);
      }
      onOpenChange?.(value);
    },
    [openProp, onOpenChange],
  );

  const toggleSidebar = useCallback(() => {
    if (isMobile) {
      setOpenMobile((value) => !value);
    } else {
      setOpen(!open);
    }
  }, [isMobile, open, setOpen]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return (): void => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleSidebar]);

  const value = useMemo<SidebarContextValue>(
    () => ({
      state: open ? 'expanded' : 'collapsed',
      open,
      setOpen,
      openMobile,
      setOpenMobile,
      isMobile,
      toggleSidebar,
    }),
    [open, setOpen, openMobile, isMobile, toggleSidebar],
  );

  return (
    <SidebarContext value={value}>
      <div
        data-slot='sidebar-wrapper'
        style={
          {
            '--sidebar-width': SIDEBAR_WIDTH,
            '--sidebar-width-icon': SIDEBAR_WIDTH_ICON,
            ...style,
          } as CSSProperties
        }
        className={cn(
          'group/sidebar-wrapper flex min-h-svh w-full has-[[data-slot=sidebar][data-variant=inset]]:bg-sidebar',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext>
  );
}

/**
 * The props of `Sidebar`: the `<div>`'s, its side, its look and how it
 * collapses.
 *
 * @example
 * const props: SidebarProps = { side: 'right', collapsible: 'icon' };
 */
export interface SidebarProps extends ComponentProps<'div'> {
  /** The side of the page, `'left'` when left out. */
  readonly side?: SidebarSide;
  /** The look, one of `SIDEBAR_VARIANTS`, `'sidebar'` when left out. */
  readonly variant?: SidebarVariant;
  /** How it collapses, one of `SIDEBAR_COLLAPSIBLES`, `'offcanvas'` when left out. */
  readonly collapsible?: SidebarCollapsible;
}

/**
 * A sidebar, the panel of a page's navigation, in a `SidebarProvider`, on the
 * sidebar's colors: a column of a `SidebarHeader`, a `SidebarContent` that
 * scrolls, and a `SidebarFooter`. On a screen at least 768 px wide, it stands
 * at the side of the page that `side` says, as tall as the screen, and keeps
 * its room in the row beside a `SidebarInset`. Collapsed, it slides off the
 * page, or, with `collapsible='icon'`, narrows to its menu buttons' icons,
 * whose tooltips then show; with `collapsible='none'` it is a plain column
 * that doesn't collapse. On a narrower screen, it is a sheet from that side,
 * which its trigger opens. Its `className` and other props go to the panel.
 *
 * @param props The sidebar's props.
 * @returns The sidebar.
 * @throws {Error} When no `SidebarProvider` is around it.
 *
 * @example
 * <Sidebar collapsible='icon'>
 *   <SidebarHeader>Workspace</SidebarHeader>
 *   <SidebarContent>
 *     <SidebarGroup>...</SidebarGroup>
 *   </SidebarContent>
 *   <SidebarRail />
 * </Sidebar>
 */
export function Sidebar({
  side = DEFAULT_SIDEBAR_SIDE,
  variant = 'sidebar',
  collapsible = 'offcanvas',
  className,
  style,
  children,
  ...props
}: SidebarProps): ReactNode {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();
  const collapsed =
    collapsible !== 'none' && !isMobile && state === 'collapsed' ? collapsible : undefined;
  const layout = useMemo<SidebarLayout>(() => ({ side, collapsed }), [side, collapsed]);

  if (collapsible === 'none') {
    return (
      <SidebarLayoutContext value={layout}>
        <div
          data-slot='sidebar'
          className={cn(
            'flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground',
            className,
          )}
          style={style}
          {...props}
        >
          {children}
        </div>
      </SidebarLayoutContext>
    );
  }

  if (isMobile) {
    return (
      <SidebarLayoutContext value={layout}>
        <Sheet
          open={openMobile}
          onOpenChange={(open) => {
            setOpenMobile(open);
          }}
        >
          <SheetContent
            data-sidebar='sidebar'
            data-slot='sidebar'
            data-mobile='true'
            side={side}
            showCloseButton={false}
            className={cn('w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground', className)}
            style={{ '--sidebar-width': SIDEBAR_WIDTH_MOBILE, ...style } as CSSProperties}
            {...props}
          >
            <SheetHeader className='sr-only'>
              <SheetTitle>Sidebar</SheetTitle>
              <SheetDescription>Displays the mobile sidebar.</SheetDescription>
            </SheetHeader>
            <div className='flex h-full w-full flex-col'>{children}</div>
          </SheetContent>
        </Sheet>
      </SidebarLayoutContext>
    );
  }

  const floats = variant === 'floating' || variant === 'inset';
  return (
    <SidebarLayoutContext value={layout}>
      <div
        className='group peer hidden text-sidebar-foreground md:block'
        data-state={state}
        data-collapsible={collapsed ?? ''}
        data-variant={variant}
        data-side={side}
        data-slot='sidebar'
      >
        {/* The room of the sidebar in the row, which the fixed panel stands over. */}
        <div
          data-slot='sidebar-gap'
          className={cn(
            'relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear',
            side === 'right' && 'rotate-180',
            collapsed === 'offcanvas' && 'w-0',
            collapsed === 'icon' &&
              (floats
                ? 'w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]'
                : 'w-(--sidebar-width-icon)'),
          )}
        />
        <div
          data-slot='sidebar-container'
          data-side={side}
          className={cn(
            'fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex',
            side === 'left' ? 'left-0' : 'right-0',
            collapsed === 'offcanvas' &&
              (side === 'left'
                ? 'left-[calc(var(--sidebar-width)*-1)]'
                : 'right-[calc(var(--sidebar-width)*-1)]'),
            floats ? 'p-2' : cn('border-sidebar-border', side === 'left' ? 'border-r' : 'border-l'),
            collapsed === 'icon' &&
              (floats
                ? 'w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]'
                : 'w-(--sidebar-width-icon)'),
            className,
          )}
          style={style}
          {...props}
        >
          <div
            data-sidebar='sidebar'
            data-slot='sidebar-inner'
            className={cn(
              'flex size-full flex-col bg-sidebar',
              variant === 'floating' && 'rounded-lg shadow-sm ring-1 ring-sidebar-border',
            )}
          >
            {children}
          </div>
        </div>
      </div>
    </SidebarLayoutContext>
  );
}

/**
 * A 24 px square button that opens or collapses the sidebar, or opens its
 * sheet on a narrow screen, with Lucide's panel icon, named `Toggle Sidebar`
 * for assistive technology. It runs a caller's `onClick` first.
 *
 * @param props The props of the `Button` it renders.
 * @returns The button.
 * @throws {Error} When no `SidebarProvider` is around it.
 *
 * @example
 * <SidebarTrigger />
 */
export function SidebarTrigger({
  className,
  onClick,
  ...props
}: ComponentProps<typeof Button>): ReactNode {
  const { toggleSidebar } = useSidebar();
  return (
    <Button
      data-sidebar='trigger'
      data-slot='sidebar-trigger'
      variant='ghost'
      size='icon-sm'
      className={className}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <PanelLeft />
      <span className='sr-only'>Toggle Sidebar</span>
    </Button>
  );
}

/**
 * A strip 16 px wide on the sidebar's edge toward the page, which opens or
 * collapses the sidebar when clicked, and shows a line in the sidebar's
 * border color while the pointer is over it, on a screen at least 640 px
 * wide. It is a button named `Toggle Sidebar`, which the keyboard skips, since
 * a `SidebarTrigger` or Ctrl+B does the same. It runs a caller's `onClick`
 * first.
 *
 * @param props The `<button>`'s props.
 * @returns The rail.
 * @throws {Error} When no `SidebarProvider` is around it.
 *
 * @example
 * <Sidebar>
 *   <SidebarContent>...</SidebarContent>
 *   <SidebarRail />
 * </Sidebar>
 */
export function SidebarRail({ className, onClick, ...props }: ComponentProps<'button'>): ReactNode {
  const { toggleSidebar, state } = useSidebar();
  const { side, collapsed } = useContext(SidebarLayoutContext);
  // The cursor points the way that a click moves the sidebar's edge: toward
  // the sidebar's side while it is open, and away from it while it is
  // collapsed.
  const towardSide = side === 'left' ? 'cursor-w-resize' : 'cursor-e-resize';
  const awayFromSide = side === 'left' ? 'cursor-e-resize' : 'cursor-w-resize';
  return (
    <button
      data-sidebar='rail'
      data-slot='sidebar-rail'
      type='button'
      aria-label='Toggle Sidebar'
      tabIndex={-1}
      title='Toggle Sidebar'
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      className={cn(
        'absolute inset-y-0 z-20 hidden w-4 -translate-x-1/2 transition-all ease-linear after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] hover:after:bg-sidebar-border sm:flex',
        side === 'left' ? '-right-4' : 'left-0',
        state === 'collapsed' ? awayFromSide : towardSide,
        collapsed === 'offcanvas' &&
          cn(
            'translate-x-0 after:left-full hover:bg-sidebar',
            side === 'left' ? '-right-2' : '-left-2',
          ),
        className,
      )}
      {...props}
    />
  );
}

/**
 * The main content of a page with a `Sidebar`, a `<main>` beside it on the
 * page's background, in a column that fills the rest of the row. Beside an
 * `'inset'` sidebar, on a screen at least 768 px wide, it floats on the
 * sidebar's color, 8 px from the edges, with a shadow.
 *
 * @param props The `<main>`'s props.
 * @returns The content.
 *
 * @example
 * <SidebarInset>
 *   <header>
 *     <SidebarTrigger />
 *   </header>
 * </SidebarInset>
 */
export function SidebarInset({ className, ...props }: ComponentProps<'main'>): ReactNode {
  return (
    <main
      data-slot='sidebar-inset'
      className={cn(
        // These match the sidebar beside it, which gives the inset no context.
        'relative flex w-full flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A text field for a sidebar, such as a search, the library's `Input` on a
 * lighter muted background, as wide as the sidebar.
 *
 * @param props The `Input`'s props.
 * @returns The field.
 *
 * @example
 * <SidebarHeader>
 *   <SidebarInput placeholder='Search' />
 * </SidebarHeader>
 */
export function SidebarInput({ className, ...props }: ComponentProps<typeof Input>): ReactNode {
  return (
    <Input
      data-slot='sidebar-input'
      data-sidebar='input'
      className={cn('w-full border-input bg-muted/20 dark:bg-muted/30', className)}
      {...props}
    />
  );
}

/**
 * The top of a sidebar, above its content, such as a title or a switcher: a
 * column with a padding and a gap of 8 px.
 *
 * @param props The `<div>`'s props.
 * @returns The header.
 *
 * @example
 * <SidebarHeader>Workspace</SidebarHeader>
 */
export function SidebarHeader({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='sidebar-header'
      data-sidebar='header'
      className={cn('flex flex-col gap-2 p-2', className)}
      {...props}
    />
  );
}

/**
 * The bottom of a sidebar, below its content, such as the user's menu: a
 * column with a padding and a gap of 8 px.
 *
 * @param props The `<div>`'s props.
 * @returns The footer.
 *
 * @example
 * <SidebarFooter>Signed in as Ana</SidebarFooter>
 */
export function SidebarFooter({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='sidebar-footer'
      data-sidebar='footer'
      className={cn('flex flex-col gap-2 p-2', className)}
      {...props}
    />
  );
}

/**
 * A line between two parts of a sidebar, the library's horizontal `Separator`
 * in the sidebar's border color, 8 px from its sides.
 *
 * @param props The `Separator`'s props.
 * @returns The separator.
 *
 * @example
 * <SidebarSeparator />
 */
export function SidebarSeparator({
  className,
  ...props
}: ComponentProps<typeof Separator>): ReactNode {
  return (
    <Separator
      data-slot='sidebar-separator'
      data-sidebar='separator'
      className={cn('mx-2 w-auto bg-sidebar-border', className)}
      {...props}
    />
  );
}

/**
 * The middle of a sidebar, between its header and its footer, a column of
 * `SidebarGroup`s that fills the free height and scrolls without a scrollbar,
 * or clips its content while the sidebar shows only its icons.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <SidebarContent>
 *   <SidebarGroup>...</SidebarGroup>
 * </SidebarContent>
 */
export function SidebarContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const iconsOnly = useIconsOnly();
  return (
    <div
      data-slot='sidebar-content'
      data-sidebar='content'
      className={cn(
        'flex min-h-0 flex-1 [scrollbar-width:none] flex-col gap-0 overflow-auto [&::-webkit-scrollbar]:hidden',
        iconsOnly && 'overflow-hidden',
        className,
      )}
      {...props}
    />
  );
}

/**
 * A section of a sidebar's content, such as a `SidebarGroupLabel` and a
 * `SidebarGroupContent` with a menu, with a padding of 4 px above and below
 * and 8 px at its sides.
 *
 * @param props The `<div>`'s props.
 * @returns The group.
 *
 * @example
 * <SidebarGroup>
 *   <SidebarGroupLabel>Files</SidebarGroupLabel>
 *   <SidebarGroupContent>...</SidebarGroupContent>
 * </SidebarGroup>
 */
export function SidebarGroup({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='sidebar-group'
      data-sidebar='group'
      className={cn('relative flex w-full min-w-0 flex-col px-2 py-1', className)}
      {...props}
    />
  );
}

/**
 * The title of a `SidebarGroup`, 28 px tall in small, dimmed text, which fades
 * out and makes room while the sidebar shows only its icons. It is a `<div>`;
 * its `render` prop renders it as another element, such as a
 * `CollapsibleTrigger` that shows and hides the group.
 *
 * @param props The label's props.
 * @returns The label.
 *
 * @example
 * <SidebarGroupLabel>Files</SidebarGroupLabel>
 */
export function SidebarGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<'div'>): ReactElement {
  const iconsOnly = useIconsOnly();
  return useRender({
    defaultTagName: 'div',
    props: mergeProps<'div'>(
      {
        className: cn(
          'flex h-7 shrink-0 items-center rounded-md px-2 text-xs text-sidebar-foreground/70 ring-sidebar-ring outline-hidden transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0',
          iconsOnly && '-mt-7 opacity-0',
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'sidebar-group-label', sidebar: 'group-label' },
  });
}

/**
 * A 20 px square button at the right of a `SidebarGroup`, beside its label,
 * such as one that adds an item, which is hidden while the sidebar shows only
 * its icons. On a narrow screen, it takes presses 8 px around it. It is a
 * plain `<button>`, not a form's submit button; its `render` prop renders it
 * as another element, such as a `DropdownMenuTrigger`.
 *
 * @param props The button's props.
 * @returns The button.
 *
 * @example
 * <SidebarGroupAction aria-label='Add a folder' onClick={add}>
 *   <Plus />
 * </SidebarGroupAction>
 */
export function SidebarGroupAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<'button'>): ReactElement {
  const iconsOnly = useIconsOnly();
  return useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        type: render === undefined ? 'button' : undefined,
        className: cn(
          'absolute top-2 right-3 flex aspect-square w-5 items-center justify-center rounded-md p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0',
          iconsOnly && 'hidden',
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'sidebar-group-action', sidebar: 'group-action' },
  });
}

/**
 * The body of a `SidebarGroup`, such as its `SidebarMenu`, in small text.
 *
 * @param props The `<div>`'s props.
 * @returns The content.
 *
 * @example
 * <SidebarGroupContent>
 *   <SidebarMenu>...</SidebarMenu>
 * </SidebarGroupContent>
 */
export function SidebarGroupContent({ className, ...props }: ComponentProps<'div'>): ReactNode {
  return (
    <div
      data-slot='sidebar-group-content'
      data-sidebar='group-content'
      className={cn('w-full text-xs', className)}
      {...props}
    />
  );
}

/**
 * A list of `SidebarMenuItem`s, in a column with a gap of 1 px.
 *
 * @param props The `<ul>`'s props.
 * @returns The menu.
 *
 * @example
 * <SidebarMenu>
 *   <SidebarMenuItem>...</SidebarMenuItem>
 * </SidebarMenu>
 */
export function SidebarMenu({ className, ...props }: ComponentProps<'ul'>): ReactNode {
  return (
    <ul
      data-slot='sidebar-menu'
      data-sidebar='menu'
      className={cn('flex w-full min-w-0 flex-col gap-px', className)}
      {...props}
    />
  );
}

/**
 * An item of a `SidebarMenu`, which holds a `SidebarMenuButton`, and may hold
 * a `SidebarMenuAction`, a `SidebarMenuBadge` and a `SidebarMenuSub` beside it.
 *
 * @param props The `<li>`'s props.
 * @returns The item.
 *
 * @example
 * <SidebarMenuItem>
 *   <SidebarMenuButton>Documents</SidebarMenuButton>
 * </SidebarMenuItem>
 */
export function SidebarMenuItem({ className, ...props }: ComponentProps<'li'>): ReactNode {
  return (
    <li
      data-slot='sidebar-menu-item'
      data-sidebar='menu-item'
      className={cn('group/menu-item relative', className)}
      {...props}
    />
  );
}

// The classes of a menu button of any look and size. Base UI's parts that a
// render prop gives it, such as a menu's trigger, mark a disabled one with
// data-disabled.
const MENU_BUTTON_CLASSES =
  'peer/menu-button group/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-xs ring-sidebar-ring outline-hidden transition-[width,height,padding] group-has-data-[sidebar=menu-action]/menu-item:pr-8 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-disabled:pointer-events-none data-disabled:opacity-50 data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-child]:truncate';

// The colors of a menu button of each look.
const MENU_BUTTON_VARIANT_CLASSES = {
  default: 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
  outline:
    'bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_var(--sidebar-accent)]',
} as const satisfies Record<SidebarMenuButtonVariant, string>;

// The height of a menu button of each size.
const MENU_BUTTON_SIZE_CLASSES = {
  default: 'h-7 text-xs',
  sm: 'h-6 text-xs',
  lg: 'h-11 text-xs',
} as const satisfies Record<SidebarMenuButtonSize, string>;

/**
 * The props of `SidebarMenuButton`: a `<button>`'s, with Base UI's `render`
 * prop, whether it is the current page, its look, its size and its tooltip.
 *
 * @example
 * const props: SidebarMenuButtonProps = { isActive: true, tooltip: 'Documents' };
 */
export interface SidebarMenuButtonProps extends useRender.ComponentProps<'button'> {
  /** Whether it is the current page, which gives it the accent colors, `false` when left out. */
  readonly isActive?: boolean;
  /** The look, one of `SIDEBAR_MENU_BUTTON_VARIANTS`, `'default'` when left out. */
  readonly variant?: SidebarMenuButtonVariant;
  /** The size, one of `SIDEBAR_MENU_BUTTON_SIZES`, `'default'` when left out. */
  readonly size?: SidebarMenuButtonSize;
  /** The tooltip, which shows while the sidebar shows only its icons: its text, or the props of its `TooltipContent`. */
  readonly tooltip?: string | TooltipContentProps;
}

/**
 * A row of a sidebar's menu, as wide as the sidebar: an icon and a label,
 * which is cut short with an ellipsis, plain until the pointer is over it and
 * on the accent colors while `isActive` says it is the current page. While
 * the sidebar shows only its icons, it is a 28 px square with its icon, and
 * its `tooltip` shows its label beside it. It is a plain `<button>`, not a
 * form's submit button; its `render` prop renders it as another element, such
 * as a router's link, or a `CollapsibleTrigger` that shows a `SidebarMenuSub`.
 *
 * @param props The button's props.
 * @returns The button, with its tooltip.
 *
 * @example
 * <SidebarMenuButton render={<a href='/documents' />} isActive tooltip='Documents'>
 *   <FileText />
 *   <span>Documents</span>
 * </SidebarMenuButton>
 */
export function SidebarMenuButton({
  render,
  isActive = false,
  variant = 'default',
  size = 'default',
  tooltip,
  className,
  ...props
}: SidebarMenuButtonProps): ReactNode {
  const iconsOnly = useIconsOnly();
  const button = useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        type: render === undefined ? 'button' : undefined,
        className: cn(
          MENU_BUTTON_CLASSES,
          MENU_BUTTON_VARIANT_CLASSES[variant],
          MENU_BUTTON_SIZE_CLASSES[size],
          iconsOnly && (size === 'lg' ? 'size-7 p-0' : 'size-7 p-1.5'),
          className,
        ),
      },
      props,
    ),
    render: tooltip === undefined ? render : <TooltipTrigger render={render} />,
    state: { slot: 'sidebar-menu-button', sidebar: 'menu-button', size, active: isActive },
  });

  if (tooltip === undefined) {
    return button;
  }
  const contentProps = typeof tooltip === 'string' ? { children: tooltip } : tooltip;
  return (
    <Tooltip disabled={!iconsOnly}>
      {button}
      <TooltipContent side='right' align='center' {...contentProps} />
    </Tooltip>
  );
}

// The place of an action or a badge, 20 px tall, in the middle of the menu
// button before it, through a variable that a caller's top class replaces.
const MENU_BUTTON_SIDE_TOP_CLASSES =
  'top-(--sidebar-menu-side-top) [--sidebar-menu-side-top:--spacing(1)] peer-data-[size=lg]/menu-button:[--sidebar-menu-side-top:--spacing(3)] peer-data-[size=sm]/menu-button:[--sidebar-menu-side-top:--spacing(0.5)]';

/**
 * The props of `SidebarMenuAction`: a `<button>`'s, with Base UI's `render`
 * prop, and whether it shows only while its item has the pointer or the focus.
 *
 * @example
 * const props: SidebarMenuActionProps = { showOnHover: true };
 */
export interface SidebarMenuActionProps extends useRender.ComponentProps<'button'> {
  /** Whether it shows on a wide screen only while its item has the pointer or the focus, or its menu is open, `false` when left out. */
  readonly showOnHover?: boolean;
}

/**
 * A 20 px square button at the right of a `SidebarMenuItem`, in the middle of
 * its `SidebarMenuButton`, such as one that opens the item's own menu, which
 * is hidden while the sidebar shows only its icons. The button leaves room
 * for it. With `showOnHover`, it shows on a wide screen only while the item
 * has the pointer or the focus, or the menu it opens is open. On a narrow
 * screen, it takes presses 8 px around it. It is a plain `<button>`, not a
 * form's submit button; its `render` prop renders it as another element, such
 * as a `DropdownMenuTrigger`.
 *
 * @param props The button's props.
 * @returns The button.
 *
 * @example
 * <SidebarMenuAction showOnHover render={<DropdownMenuTrigger />}>
 *   <Ellipsis />
 *   <span className='sr-only'>More</span>
 * </SidebarMenuAction>
 */
export function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: SidebarMenuActionProps): ReactElement {
  const iconsOnly = useIconsOnly();
  return useRender({
    defaultTagName: 'button',
    props: mergeProps<'button'>(
      {
        type: render === undefined ? 'button' : undefined,
        className: cn(
          'absolute right-1 flex aspect-square w-5 items-center justify-center rounded-sm p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform peer-hover/menu-button:text-sidebar-accent-foreground after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden [&>svg]:size-4 [&>svg]:shrink-0',
          MENU_BUTTON_SIDE_TOP_CLASSES,
          showOnHover &&
            'group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground data-panel-open:opacity-100 data-popup-open:opacity-100 md:opacity-0',
          iconsOnly && 'hidden',
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'sidebar-menu-action', sidebar: 'menu-action' },
  });
}

/**
 * A count or a short text at the right of a `SidebarMenuItem`, in the middle
 * of its `SidebarMenuButton`, such as the number of unread messages, which is
 * hidden while the sidebar shows only its icons. The pointer passes through
 * it to the button.
 *
 * @param props The `<div>`'s props.
 * @returns The badge.
 *
 * @example
 * <SidebarMenuBadge>24</SidebarMenuBadge>
 */
export function SidebarMenuBadge({ className, ...props }: ComponentProps<'div'>): ReactNode {
  const iconsOnly = useIconsOnly();
  return (
    <div
      data-slot='sidebar-menu-badge'
      data-sidebar='menu-badge'
      className={cn(
        'pointer-events-none absolute right-1 flex h-5 min-w-5 items-center justify-center rounded-sm px-1 text-xs font-medium text-sidebar-foreground tabular-nums select-none peer-hover/menu-button:text-sidebar-accent-foreground peer-data-active/menu-button:text-sidebar-accent-foreground',
        MENU_BUTTON_SIDE_TOP_CLASSES,
        iconsOnly && 'hidden',
        className,
      )}
      {...props}
    />
  );
}

/**
 * The props of `SidebarMenuSkeleton`: the `<div>`'s, whether it has an icon,
 * and the width of its text.
 *
 * @example
 * const props: SidebarMenuSkeletonProps = { showIcon: true, textWidth: '60%' };
 */
export interface SidebarMenuSkeletonProps extends ComponentProps<'div'> {
  /** Whether it has a skeleton of an icon before its text, `false` when left out. */
  readonly showIcon?: boolean;
  /** The width of its text, a CSS length such as `'60%'`, the whole row when left out. */
  readonly textWidth?: string;
}

/**
 * A row of a sidebar's menu that is loading, 28 px tall: `Skeleton`s of an
 * icon, with `showIcon`, and of a text as wide as `textWidth` says.
 *
 * @param props The row's props.
 * @returns The row.
 *
 * @example
 * <SidebarMenuItem>
 *   <SidebarMenuSkeleton showIcon textWidth='70%' />
 * </SidebarMenuItem>
 */
export function SidebarMenuSkeleton({
  className,
  showIcon = false,
  textWidth,
  ...props
}: SidebarMenuSkeletonProps): ReactNode {
  return (
    <div
      data-slot='sidebar-menu-skeleton'
      data-sidebar='menu-skeleton'
      className={cn('flex h-7 items-center gap-2 rounded-md px-2', className)}
      {...props}
    >
      {showIcon && <Skeleton className='size-4 rounded-md' data-sidebar='menu-skeleton-icon' />}
      <Skeleton
        className='h-4 flex-1'
        data-sidebar='menu-skeleton-text'
        style={{ maxWidth: textWidth }}
      />
    </div>
  );
}

/**
 * A list of `SidebarMenuSubItem`s under a menu button, indented, with a line
 * in the sidebar's border color at its left, which is hidden while the
 * sidebar shows only its icons.
 *
 * @param props The `<ul>`'s props.
 * @returns The submenu.
 *
 * @example
 * <SidebarMenuSub>
 *   <SidebarMenuSubItem>...</SidebarMenuSubItem>
 * </SidebarMenuSub>
 */
export function SidebarMenuSub({ className, ...props }: ComponentProps<'ul'>): ReactNode {
  const iconsOnly = useIconsOnly();
  return (
    <ul
      data-slot='sidebar-menu-sub'
      data-sidebar='menu-sub'
      className={cn(
        'mx-3.5 flex min-w-0 translate-x-px flex-col gap-1 border-l border-sidebar-border px-2.5 py-0.5',
        iconsOnly && 'hidden',
        className,
      )}
      {...props}
    />
  );
}

/**
 * An item of a `SidebarMenuSub`, which holds a `SidebarMenuSubButton`.
 *
 * @param props The `<li>`'s props.
 * @returns The item.
 *
 * @example
 * <SidebarMenuSubItem>
 *   <SidebarMenuSubButton href='/documents/drafts'>Drafts</SidebarMenuSubButton>
 * </SidebarMenuSubItem>
 */
export function SidebarMenuSubItem({ className, ...props }: ComponentProps<'li'>): ReactNode {
  return (
    <li
      data-slot='sidebar-menu-sub-item'
      data-sidebar='menu-sub-item'
      className={cn('group/menu-sub-item relative', className)}
      {...props}
    />
  );
}

/**
 * The props of `SidebarMenuSubButton`: an `<a>`'s, with Base UI's `render`
 * prop, its size, and whether it is the current page.
 *
 * @example
 * const props: SidebarMenuSubButtonProps = { href: '/documents/drafts', isActive: true };
 */
export interface SidebarMenuSubButtonProps extends useRender.ComponentProps<'a'> {
  /** The size, one of `SIDEBAR_MENU_SUB_BUTTON_SIZES`, which its `data-size` holds, `'md'` when left out. */
  readonly size?: SidebarMenuSubButtonSize;
  /** Whether it is the current page, which gives it the accent colors, `false` when left out. */
  readonly isActive?: boolean;
}

/**
 * A row of a `SidebarMenuSub`, 24 px tall: a link with a label, which is cut
 * short with an ellipsis, plain until the pointer is over it and on the
 * accent colors while `isActive` says it is the current page. It is hidden
 * while the sidebar shows only its icons. It is an `<a>`; its `render` prop
 * renders it as another element, such as a router's link.
 *
 * @param props The link's props.
 * @returns The link.
 *
 * @example
 * <SidebarMenuSubButton href='/documents/drafts' isActive>
 *   <span>Drafts</span>
 * </SidebarMenuSubButton>
 */
export function SidebarMenuSubButton({
  render,
  size = 'md',
  isActive = false,
  className,
  ...props
}: SidebarMenuSubButtonProps): ReactElement {
  const iconsOnly = useIconsOnly();
  return useRender({
    defaultTagName: 'a',
    props: mergeProps<'a'>(
      {
        className: cn(
          'flex h-6 min-w-0 -translate-x-px items-center gap-2 overflow-hidden rounded-md px-2 text-xs text-sidebar-foreground ring-sidebar-ring outline-hidden hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-sidebar-accent data-active:text-sidebar-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground',
          iconsOnly && 'hidden',
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: 'sidebar-menu-sub-button', sidebar: 'menu-sub-button', size, active: isActive },
  });
}
