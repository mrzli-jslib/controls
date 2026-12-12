# Utilities

Exports that are no visible control: a class helper, a hook and the direction provider. Back to the [README](../../README.md).

## `cn`

Joins class names, as clsx does, and drops each Tailwind class that a later one
of the same kind overrides.

```ts
cn('px-2 text-sm', isWide && 'w-full', 'px-4'); // 'text-sm w-full px-4'
```

## `useIsMobile`

Whether the screen is narrower than 768 px, Tailwind's `md` breakpoint, below
which the sidebar is a sheet. A component that calls it renders again when
that changes, and it is `false` when the page is rendered on a server.

```tsx
const isMobile = useIsMobile();
```

## Direction: `DirectionProvider`, `useDirection`

Base UI's direction provider, which sets the reading direction of the controls
inside it, `direction='ltr'` (left to right, when left out) or `'rtl'` (right
to left), so that their keys and placement follow it, such as the left arrow
moving a slider's thumb toward its end from right to left. It renders no
element and sets neither the `dir` attribute nor CSS's `direction`, so the app
sets `dir` on an element around it too. `useDirection()` returns the direction
of the nearest provider, `'ltr'` outside one, such as for a part that a portal
renders outside the element with `dir`.

```tsx
<div dir='rtl'>
  <DirectionProvider direction='rtl'>
    <Slider defaultValue={30} />
  </DirectionProvider>
</div>
```
