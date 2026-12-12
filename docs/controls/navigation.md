# Navigation

Tabs, breadcrumbs, pagination, the navigation menu, and the sidebar. Back to the [README](../../README.md).

## Navigation menu: `NavigationMenu`, `NavigationMenuList`, `NavigationMenuItem`, `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink`, `navigationMenuTriggerStyle`

![Navigation menu](images/navigation-menu.png)

Base UI's navigation menu: a `<nav>` with a `NavigationMenuList` of
`NavigationMenuItem`s, each a `NavigationMenuTrigger` that opens its
`NavigationMenuContent` while the pointer rests on it or after a click on it,
or a `NavigationMenuLink`. The contents show in one popup below the triggers,
which changes its size to that of each content, aligned with the trigger's
start unless `align` says otherwise. `NavigationMenu` takes the props of Base
UI's root, such as `value`, the value of the item whose content is open, and
`onValueChange`; its props are `NavigationMenuProps`. A link with `active` is
the current page, and its `render` prop renders it as another element, such
as a router's link. `navigationMenuTriggerStyle()` returns the classes of a
trigger, for a link in the list that should look like one.

```tsx
<NavigationMenu>
  <NavigationMenuList>
    <NavigationMenuItem>
      <NavigationMenuTrigger>Fruits</NavigationMenuTrigger>
      <NavigationMenuContent>
        <ul className='grid w-72 grid-cols-2'>
          <li>
            <NavigationMenuLink href='/citrus'>Citrus</NavigationMenuLink>
          </li>
          <li>
            <NavigationMenuLink href='/berries'>Berries</NavigationMenuLink>
          </li>
        </ul>
      </NavigationMenuContent>
    </NavigationMenuItem>
    <NavigationMenuItem>
      <NavigationMenuLink href='/docs' className={navigationMenuTriggerStyle()}>
        Docs
      </NavigationMenuLink>
    </NavigationMenuItem>
  </NavigationMenuList>
</NavigationMenu>
```

## Tabs: `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `tabsListVariants`, `TABS_LIST_VARIANTS`, `TABS_ORIENTATIONS`

![Tabs](images/tabs.png)

Base UI's tabs: a `TabsList` of `TabsTrigger`s, each showing the `TabsContent`
with the same `value` while it is the active tab, and the arrow keys move
between the triggers. `Tabs` takes the props of Base UI's root, such as
`value`, `defaultValue` (the first tab's when left out), `onValueChange` and
`orientation`, `'horizontal'` or `'vertical'`. A `TabsList` is a muted box
(`variant='default'`) or tabs on the page with a line below the active one
(`variant='line'`), 28 px tall; `tabsListVariants()` returns its classes. Its
props are `TabsListProps`.

```tsx
<Tabs defaultValue='chart'>
  <TabsList>
    <TabsTrigger value='chart'>Chart</TabsTrigger>
    <TabsTrigger value='table'>Table</TabsTrigger>
  </TabsList>
  <TabsContent value='chart'>The chart.</TabsContent>
  <TabsContent value='table'>The table.</TabsContent>
</Tabs>
```

## Breadcrumb: `Breadcrumb`, `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbPage`, `BreadcrumbSeparator`, `BreadcrumbEllipsis`

![Breadcrumb](images/breadcrumb.png)

The path to the current page: a `<nav>` named `breadcrumb` (an `aria-label` of
your own replaces the name) with a `BreadcrumbList` of `BreadcrumbItem`s. Each
holds a `BreadcrumbLink` to an earlier page, whose `render` prop renders it as
another element such as a router's link, the `BreadcrumbPage` of the current
page, or a `BreadcrumbEllipsis` for steps left out. A `BreadcrumbSeparator`
stands between two items and shows a chevron, or its children.

```tsx
<Breadcrumb>
  <BreadcrumbList>
    <BreadcrumbItem>
      <BreadcrumbLink href='/'>Home</BreadcrumbLink>
    </BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem>
      <BreadcrumbPage>Recipes</BreadcrumbPage>
    </BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>
```

## Pagination: `Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`

![Pagination](images/pagination.png)

A bar of links to pages: a `<nav>` named `pagination` (an `aria-label` of your
own replaces the name), centered in its box, with a `PaginationContent` of
`PaginationItem`s. Each holds a `PaginationLink`, a link that looks like a
button, a 28 px square unless `size` says another of `BUTTON_SIZES`, outlined
and with `aria-current='page'` while `isActive` is `true`. `PaginationPrevious`
and `PaginationNext` are links with an arrow, named `Go to previous page` and
`Go to next page`, whose `text` shows on a screen at least 640 px wide; a
`PaginationEllipsis` marks pages left out. The links are `<a>`s, and their
`render` prop renders them as another element, such as a router's link, or a
`<button>` for a pager that changes the page without an `href`
(`render={<button type='button' />}` with an `onClick`), which the keyboard
reaches where an `<a>` without an `href` is skipped. The props of the links are
`PaginationLinkProps` and `PaginationStepProps`.

```tsx
<Pagination>
  <PaginationContent>
    <PaginationItem>
      <PaginationPrevious href='?page=1' />
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href='?page=1'>1</PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationLink href='?page=2' isActive>
        2
      </PaginationLink>
    </PaginationItem>
    <PaginationItem>
      <PaginationEllipsis />
    </PaginationItem>
    <PaginationItem>
      <PaginationNext href='?page=3' />
    </PaginationItem>
  </PaginationContent>
</Pagination>
```

## Sidebar: `SidebarProvider`, `Sidebar`, `SidebarTrigger`, `SidebarRail`, `SidebarInset`, `SidebarInput`, `SidebarHeader`, `SidebarFooter`, `SidebarSeparator`, `SidebarContent`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarGroupAction`, `SidebarGroupContent`, `SidebarMenu`, `SidebarMenuItem`, `SidebarMenuButton`, `SidebarMenuAction`, `SidebarMenuBadge`, `SidebarMenuSkeleton`, `SidebarMenuSub`, `SidebarMenuSubItem`, `SidebarMenuSubButton`, `useSidebar`, `SIDEBAR_SIDES`, `SIDEBAR_VARIANTS`, `SIDEBAR_COLLAPSIBLES`, `SIDEBAR_STATES`, `SIDEBAR_MENU_BUTTON_VARIANTS`, `SIDEBAR_MENU_BUTTON_SIZES`, `SIDEBAR_MENU_SUB_BUTTON_SIZES`

![Sidebar](images/sidebar.png)

A page's navigation panel. `SidebarProvider` is the box of the page, a row
with the `Sidebar` and a `SidebarInset`, the page's `<main>`, and holds
whether the sidebar is open: from `defaultOpen` (`true` when left out), or as
`open` says while the app keeps it, and it calls `onOpenChange`. A
`SidebarTrigger`, a `SidebarRail` on the sidebar's edge, or Ctrl+B (Cmd+B on a
Mac) toggles it. `useSidebar()` gives the app's own parts its state and
`toggleSidebar`, and throws outside a provider. The library keeps the state in
no cookie: an app that keeps it between visits saves it in `onOpenChange` and
passes it back in `defaultOpen`.

On a screen at least 768 px wide, the `Sidebar` stands at its `side`
(`'left'` when left out), as tall as the screen and 256 px wide. Collapsed, it
slides off the page, or, with `collapsible='icon'`, narrows to 44 px, its menu
buttons' icons, whose `tooltip`s then show; with `collapsible='none'` it stays.
Its `variant` is a panel against the edge (`'sidebar'`), one floating inside
it (`'floating'`), or a panel on the sidebar's color beside an inset that
floats on it (`'inset'`). On a narrower screen, it is a sheet that the trigger
opens. The variables `--sidebar-width` and `--sidebar-width-icon`, set in the
provider's `style`, change the widths. The sidebar's outer element is a
Tailwind `group` with `data-state`, `data-collapsible`, `data-side` and
`data-variant`, so the app's own parts follow it, such as with
`group-data-[collapsible=icon]:hidden`.

In the sidebar, a `SidebarHeader` and a `SidebarFooter` stand around a
`SidebarContent` that scrolls, with `SidebarSeparator`s and a `SidebarInput`.
A `SidebarGroup` holds a `SidebarGroupLabel`, a `SidebarGroupAction` and a
`SidebarGroupContent`. A `SidebarMenu` is a list of `SidebarMenuItem`s, each
with a `SidebarMenuButton`, 28 px tall unless its `size` says otherwise, on
the accent colors while `isActive`, and beside it a `SidebarMenuAction`, a
`SidebarMenuBadge`, or a `SidebarMenuSub` of `SidebarMenuSubButton` links. A
`SidebarMenuSkeleton` stands in for an item that is loading, its text as wide
as `textWidth` says. The label, the actions and the buttons take Base UI's
`render` prop, such as a router's link. The props are `SidebarProviderProps`,
`SidebarProps`, `SidebarMenuButtonProps`, `SidebarMenuActionProps`,
`SidebarMenuSkeletonProps` and `SidebarMenuSubButtonProps`, `useSidebar`
returns a `SidebarContextValue`, and the types of the lists are `SidebarSide`,
`SidebarVariant`, `SidebarCollapsible`, `SidebarState`,
`SidebarMenuButtonVariant`, `SidebarMenuButtonSize` and
`SidebarMenuSubButtonSize`.

```tsx
<SidebarProvider defaultOpen={saved} onOpenChange={save}>
  <Sidebar collapsible='icon'>
    <SidebarHeader>
      <SidebarInput placeholder='Search' />
    </SidebarHeader>
    <SidebarContent>
      <SidebarGroup>
        <SidebarGroupLabel>Files</SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton render={<a href='/documents' />} isActive tooltip='Documents'>
                <FileText />
                <span>Documents</span>
              </SidebarMenuButton>
              <SidebarMenuBadge>12</SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </SidebarContent>
    <SidebarRail />
  </Sidebar>
  <SidebarInset>
    <SidebarTrigger />
  </SidebarInset>
</SidebarProvider>
```
