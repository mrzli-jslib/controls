# shadcn

A `react` library may build controls from shadcn's components. It copies a
component's code once, adapts it by hand to the library's rules, and keeps the
untouched original beside it to compare with later versions.

## Settings

`components.json` sets what shadcn fetches: the Base UI variant of the
`mira` style, which is dense, with Lucide icons (`lucide-react`). The shadcn
CLI is a pinned dev dependency. The library uses it only to fetch code. It
never runs `shadcn add`, `init` or any other command that writes into the
library, such as into `src/`, `package.json` or a stylesheet.

## The vendor copy

`vendor/shadcn/` holds the untouched code that shadcn serves, one file per
fetched file, with shadcn's file name, such as `vendor/shadcn/button.tsx`.
Nothing imports it. The build, Oxlint, Oxfmt, the type check, Tailwind and
the package leave it out.

Fetch components into it from the library's folder, naming them as shadcn
does:

```sh
bunx shadcn view button dialog | bun -e "for (const item of await Bun.stdin.json()) for (const file of item.files) await Bun.write('vendor/shadcn/' + file.path.split('/').pop(), file.content)"
```

`shadcn view` prints the registry's code for the style in `components.json`,
as shadcn stores it: its imports use shadcn's own paths, and an icon is an
`IconPlaceholder` that names the Lucide icon to use. It does not fetch the
components that a component uses, such as the button that the dialog uses.
Name each of them too.

## Adapting a control

The adapted control in `src/` follows the library's rules, such as its
imports, names, types and tests. shadcn's registry serves its current code
without a version number, so the version of a control is the date of its
fetch. A comment at the control's top names the shadcn component, its style
and that date, such as
`Adapted from shadcn's button (base-mira), fetched 2026-12-03.` The vendor
copy, committed with the control, holds the exact code.

## Updating

To bring in a newer shadcn version of a control:

1. Fetch a new copy as above, which replaces the vendor copy.
2. Compare it with the previous vendor copy, with `git diff vendor/shadcn/`.
3. Apply the changes that matter to the adapted control by hand.
4. Update the date in the control's comment, and commit the new vendor copy
   with the control.
