# Feedback and display

Alerts, toasts, progress and loading indicators, and small display controls. Back to the [README](../../README.md).

## Kbd: `Kbd`, `KbdGroup`

![Kbd](images/kbd.png)

A key of the keyboard as a small muted box, and a row of keys that make a
shortcut. Inside a `TooltipContent` a `Kbd` takes the tooltip's colors.

```tsx
<KbdGroup>
  <Kbd>Ctrl</Kbd>
  <Kbd>K</Kbd>
</KbdGroup>
```

## Badge: `Badge`, `badgeVariants`, `BADGE_VARIANTS`

![Badge](images/badge.png)

A small label, a `<span>` in a look, `variant`, one of `BADGE_VARIANTS`
(`'default'`, `'secondary'`, `'destructive'`, `'outline'`, `'ghost'` and
`'link'`). Its `render` prop renders it as another element, such as a link.
`badgeVariants` gives the classes of a look, and throws for one that is none of
the list's. Its types are `BadgeProps`, `BadgeVariant` and
`BadgeVariantsOptions`.

```tsx
<Badge variant='secondary'>Beta</Badge>
<Badge render={<a href='/changes' />}>What is new</Badge>
```

## `Skeleton`

![Skeleton](images/skeleton.png)

A pulsing muted box that stands in for content that is loading. Its classes give
its size and shape.

```tsx
<Skeleton className='h-4 w-40' />
```

## `Spinner`

![Spinner](images/spinner.png)

Lucide's spinning circle, 16 px, with the role `status` and the name
`Loading`, which `aria-label` replaces.

```tsx
<Button disabled>
  <Spinner data-icon='inline-start' />
  Saving
</Button>
```

## Alert: `Alert`, `AlertTitle`, `AlertDescription`, `AlertAction`, `ALERT_VARIANTS`

![Alert](images/alert.png)

A box with the role `alert` that tells the user something. Its look, `variant`,
is one of `ALERT_VARIANTS` (`'default'` and `'destructive'`). An icon as its
first child gets a column of its own. Its props are `AlertProps`, and its look's
type is `AlertVariant`.

```tsx
<Alert variant='destructive'>
  <TriangleAlert />
  <AlertTitle>The save failed</AlertTitle>
  <AlertDescription>Check the connection and try again.</AlertDescription>
  <AlertAction>
    <Button size='xs'>Retry</Button>
  </AlertAction>
</Alert>
```

## Toast: `Toaster`, `createToastManager`, `useToastManager`, `ToastProvider`, `ToastPortal`, `ToastViewport`, `Toast`, `ToastContent`, `ToastTitle`, `ToastDescription`, `ToastAction`, `ToastClose`

![Toast](images/toast.png)

Base UI's toast: short messages that show at the bottom of the page, at its
bottom right on a screen at least 640 px wide, stack, and close after their
`timeout`, 5 s when left out. `Toaster` goes
around the app and shows each toast with an icon for its `type` (`'success'`,
`'info'`, `'warning'`, `'error'` or `'loading'`), its `title` and
`description`, a button for its `actionProps` when it has them, and a close
button. A component inside it shows a toast with `useToastManager().add`.
Code outside React's tree shows one with the `add` of a manager from
`createToastManager`, given to the `Toaster` as its `toastManager`; the
library has no manager of its own. `ToastProvider`, `ToastPortal`,
`ToastViewport` and the parts of a toast build a toaster of another layout.
`ToastAction` and `ToastClose` take the `variant` and `size` of their `Button`
(their props are `ToastActionProps` and `ToastCloseProps`).

```tsx
const toasts = createToastManager();

<Toaster toastManager={toasts}>{app}</Toaster>;

toasts.add({
  title: 'Deleted the list',
  type: 'success',
  actionProps: { children: 'Undo', onClick: restore },
});
```

## Progress: `Progress`, `ProgressLabel`, `ProgressValue`, `ProgressTrack`, `ProgressIndicator`

![Progress](images/progress.png)

Base UI's progress bar. `Progress` renders its track and the filled part after
its children, such as a `ProgressLabel`, which names it, and a `ProgressValue`,
which shows the formatted value. A `value` of `null` is a bar of unknown
progress.

```tsx
<Progress value={40} className='w-64'>
  <ProgressLabel>Uploading</ProgressLabel>
  <ProgressValue />
</Progress>
```

## Avatar: `Avatar`, `AvatarImage`, `AvatarFallback`, `AvatarBadge`, `AvatarGroup`, `AvatarGroupCount`, `AVATAR_SIZES`

![Avatar](images/avatar.png)

Base UI's avatar: a picture of a user or another entity, whose `AvatarImage`
shows once it has loaded, and whose `AvatarFallback`, such as initials, shows
until then and when the image fails or is left out. Its `size` is one of
`AVATAR_SIZES` (`'default'`, `'sm'` and `'lg'`). An `AvatarBadge` marks its
corner, and an `AvatarGroup` overlaps several, ending in an
`AvatarGroupCount`. Its types are `AvatarProps` and `AvatarSize`.

```tsx
<Avatar>
  <AvatarImage src='/people/ada.png' alt='Ada' />
  <AvatarFallback>AL</AvatarFallback>
</Avatar>
```

## `Heading`

![Heading](images/heading.png)

A screen's or a panel's heading, an `<h2>`, small and muted, with no margin of
its own. Its props are `HeadingProps`.

```tsx
<Heading title='12 undecided of 40'>12/40</Heading>
```
