# Overlays

Dialogs, sheets, drawers, and the popups that open from a trigger. Back to the [README](../../README.md).

## Dialog: `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogBody`, `DialogFooter`, `DialogClose`, `DialogPortal`, `DialogOverlay`

![Dialog](images/dialog.png)

Base UI's dialog. `DialogContent` is the box over a backdrop, in a portal, with
a close button unless `showCloseButton` is `false` (its props are
`DialogContentProps`). `DialogFooter` holds the buttons and adds a Close button
with `showCloseButton` (`DialogFooterProps`). `DialogContent` is at most as
tall as the page less 1 rem above and below, and scrolls what does not fit; a
`className` such as `max-h-[60vh]` sets another maximum. A `DialogBody` between
the header and the footer, as a child of `DialogContent`, scrolls alone then, so
the header, the footer and the close button stay in view. A body inside another
element, such as a `<form>`, scrolls with the whole content, so for a form,
Base UI's `render` prop renders the content itself as the `<form>`, as below.
`DialogPortal` and `DialogOverlay` are the portal and the backdrop that
`DialogContent` brings, for a dialog that builds its own box.

```tsx
<Dialog>
  <DialogTrigger render={<Button variant='outline' />}>Rename</DialogTrigger>
  <DialogContent render={<form onSubmit={save} />}>
    <DialogHeader>
      <DialogTitle>Rename the list</DialogTitle>
      <DialogDescription>The name shows in the menu.</DialogDescription>
    </DialogHeader>
    <DialogBody>
      <Input name='name' defaultValue='Favorites' />
    </DialogBody>
    <DialogFooter>
      <DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
      <Button type='submit'>Save</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

## Alert dialog: `AlertDialog`, `AlertDialogTrigger`, `AlertDialogContent`, `AlertDialogHeader`, `AlertDialogMedia`, `AlertDialogTitle`, `AlertDialogDescription`, `AlertDialogBody`, `AlertDialogFooter`, `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogPortal`, `AlertDialogOverlay`, `ALERT_DIALOG_SIZES`

![Alert dialog](images/alert-dialog.png)

Base UI's alert dialog: a dialog that needs the user's answer before they go
on, such as to confirm an action. `AlertDialogContent` is the box over a
backdrop, in a portal, in one of `ALERT_DIALOG_SIZES` (`'default'` and
`'sm'`), and its header, media and footer follow its size: a `'default'`
dialog puts its media beside the title on a screen at least 640 px wide, and
an `'sm'` one puts its buttons side by side. `AlertDialogCancel` is a `Button`
that closes the dialog, outlined unless its `variant` says otherwise.
`AlertDialogAction` is a `Button` that does not close it, as shadcn's does not,
so its caller keeps the dialog's `open` and closes it there. As the dialog's,
`AlertDialogContent` is at most as tall as the page less 1 rem above and
below, a `className` such as `max-h-[60vh]` sets another maximum, and an
`AlertDialogBody` that is a child of `AlertDialogContent` scrolls alone when
it reaches it; for a form, `render={<form onSubmit={submit} />}` on the content
keeps the body its child. Its types are
`AlertDialogContentProps`, `AlertDialogCancelProps` and `AlertDialogSize`.

```tsx
<AlertDialog open={open} onOpenChange={setOpen}>
  <AlertDialogTrigger render={<Button variant='destructive' />}>Delete</AlertDialogTrigger>
  <AlertDialogContent>
    <AlertDialogHeader>
      <AlertDialogMedia>
        <Trash2 />
      </AlertDialogMedia>
      <AlertDialogTitle>Delete the list?</AlertDialogTitle>
      <AlertDialogDescription>Its fruits stay in the other lists.</AlertDialogDescription>
    </AlertDialogHeader>
    <AlertDialogFooter>
      <AlertDialogCancel>Cancel</AlertDialogCancel>
      <AlertDialogAction
        variant='destructive'
        onClick={() => {
          remove();
          setOpen(false);
        }}
      >
        Delete
      </AlertDialogAction>
    </AlertDialogFooter>
  </AlertDialogContent>
</AlertDialog>
```

## Sheet: `Sheet`, `SheetTrigger`, `SheetContent`, `SheetHeader`, `SheetTitle`, `SheetDescription`, `SheetBody`, `SheetFooter`, `SheetClose`, `SHEET_SIDES`

![Sheet](images/sheet.png)

Base UI's dialog shown as a panel at a side of the page, for content that adds
to the page, such as settings. `SheetContent` stands at the side that its
`side` says, one of `SHEET_SIDES` (`'right'` when left out), over a backdrop,
with a close button unless `showCloseButton` is `false`. At the left or the
right it is as tall as the page and three quarters as wide, at most 384 px on
a screen at least 640 px wide; at the top or the bottom it is as wide as the
page and at most as tall as the page less 2 rem, which a `className` such as
`max-h-[60vh]` replaces. A `SheetBody` between the header and the footer, at
any side, takes the room that is left and scrolls when its content is taller,
so the header, the footer and the close button stay in view; without one, or
with one inside another element, such as a `<form>`, the whole sheet scrolls.
For a form, `render={<form onSubmit={save} />}` on `SheetContent` keeps the
body its child. `SheetFooter` stands at its end. Its types are `SheetContentProps` and
`SheetSide`.

```tsx
<Sheet>
  <SheetTrigger render={<Button variant='outline' />}>Settings</SheetTrigger>
  <SheetContent side='left'>
    <SheetHeader>
      <SheetTitle>Settings</SheetTitle>
      <SheetDescription>They apply to every list.</SheetDescription>
    </SheetHeader>
    <SheetFooter>
      <Button onClick={save}>Save</Button>
      <SheetClose render={<Button variant='outline' />}>Cancel</SheetClose>
    </SheetFooter>
  </SheetContent>
</Sheet>
```

## Drawer: `Drawer`, `DrawerTrigger`, `DrawerContent`, `DrawerHeader`, `DrawerTitle`, `DrawerDescription`, `DrawerFooter`, `DrawerClose`, `DrawerSwipeHandle`, `DrawerPortal`, `DrawerOverlay`

![Drawer](images/drawer.png)

Base UI's drawer: a panel that slides in from an edge of the page, which a
swipe toward that edge closes. It stands at the bottom unless its
`swipeDirection` names another edge: `'up'` for the top, `'left'` or
`'right'`. A drawer at the bottom stops at the heights of its `snapPoints`
when it has them. `Drawer` takes Base UI's root props and `showSwipeHandle`,
which adds a `DrawerSwipeHandle` at the edge that a swipe pulls (its props are
`DrawerProps`). `DrawerContent` is the panel, over a backdrop while the drawer
is modal, as it is unless `modal` is `false`, and throws outside a `Drawer`. A
drawer opened from another stacks in front of it. `DrawerPortal` and
`DrawerOverlay` are the portal and the backdrop that `DrawerContent` brings.

```tsx
<Drawer showSwipeHandle>
  <DrawerTrigger render={<Button variant='outline' />}>Filters</DrawerTrigger>
  <DrawerContent>
    <DrawerHeader>
      <DrawerTitle>Filters</DrawerTitle>
      <DrawerDescription>Shown in the list.</DrawerDescription>
    </DrawerHeader>
    <DrawerFooter>
      <Button onClick={apply}>Apply</Button>
      <DrawerClose render={<Button variant='outline' />}>Cancel</DrawerClose>
    </DrawerFooter>
  </DrawerContent>
</Drawer>
```

## Popover: `Popover`, `PopoverTrigger`, `PopoverContent`, `PopoverHeader`, `PopoverTitle`, `PopoverDescription`

![Popover](images/popover.png)

Base UI's popover. `PopoverContent` stands below its trigger, centered, unless
`side` and `align` say otherwise, or by another element given as `anchor`, such
as a field beside the trigger. Its props are `PopoverContentProps`.

```tsx
<Popover>
  <PopoverTrigger render={<Button variant='outline' />}>Filters</PopoverTrigger>
  <PopoverContent align='start'>
    <PopoverHeader>
      <PopoverTitle>Filters</PopoverTitle>
      <PopoverDescription>Shown in the list.</PopoverDescription>
    </PopoverHeader>
  </PopoverContent>
</Popover>
```

## Hover card: `HoverCard`, `HoverCardTrigger`, `HoverCardContent`

![Hover card](images/hover-card.png)

Base UI's preview card: a box beside a link, `HoverCardTrigger`, shown while
the pointer rests on the link or the link has the focus, such as a preview of
the page the link goes to. It opens after the trigger's `delay` (600 ms when
left out) and closes after its `closeDelay` (300 ms). Keyboard and screen
reader users don't reach the box, so the link's page holds what it shows.
`HoverCardContent` stands below the link, centered, unless `side` and `align`
say otherwise; its props are `HoverCardContentProps`.

```tsx
<HoverCard>
  <HoverCardTrigger href='/fruits/Apple'>Apple</HoverCardTrigger>
  <HoverCardContent>A round fruit that grows on trees.</HoverCardContent>
</HoverCard>
```

## Tooltip: `TooltipProvider`, `Tooltip`, `TooltipTrigger`, `TooltipContent`

![Tooltip](images/tooltip.png)

Base UI's tooltip, shown while the pointer rests on its trigger or the trigger
has the focus. A page puts one `TooltipProvider` around its controls, whose
`delay` is 0 when left out. `TooltipContent` stands above its trigger unless
`side` says otherwise; its props are `TooltipContentProps`.

```tsx
<TooltipProvider>
  <Tooltip>
    <TooltipTrigger render={<Button variant='ghost' size='icon' />}>
      <Info />
    </TooltipTrigger>
    <TooltipContent>What the list shows</TooltipContent>
  </Tooltip>
</TooltipProvider>
```
