# Controls

Generic React controls built on shadcn/ui and Base UI, styled with Tailwind.

## Using it in an app

The library is a set of React components for React 19, which it takes as a
peer dependency (`react` and `react-dom`). The date field's days are
`Temporal.PlainDate`s of `@js-temporal/polyfill`, which is a peer dependency
too, so that the app and the library share one `Temporal`.

Its components are styled with Tailwind classes, and it ships no compiled CSS:
the app compiles the classes with its own Tailwind 4. The app's stylesheet
imports Tailwind and the library's theme, and tells Tailwind where the
library's classes are:

```css
@import 'tailwindcss';
@import '@mrzli-jslib/controls/theme.css';
@source '../node_modules/@mrzli-jslib/controls/src';
@source '../node_modules/@mrzli-jslib/controls/dist';
```

The `@source` paths are relative to the stylesheet, here one in the app's
`src/` folder. A linked library has its classes in `src/`, and a published one
in `dist/`. Tailwind accepts a folder that doesn't exist yet, such as a linked
library's `dist/` before its first build. Tailwind's documentation doesn't
promise this; a test in the library checks it.

The theme holds the library's CSS variables, light in `:root` and dark in
`.dark`:

- the colors, shadcn's on its neutral base color: `--background`,
  `--foreground`, `--popover`, `--popover-foreground`, `--primary`,
  `--primary-foreground`, `--secondary`, `--secondary-foreground`, `--muted`,
  `--muted-foreground`, `--destructive`, `--border`, `--input` and `--ring`,
  which are also Tailwind colors of the same names, such as `bg-muted`;
- the corners' radius, `--radius`, which is `0rem`, so that every control is
  square. Tailwind's radii, from `rounded-xs` to `rounded-4xl`, are multiples
  of it, so a radius such as shadcn's `0.625rem` rounds them all in
  proportion.

The app turns the dark theme on with the `dark` class on an element, such as
`<html>`, and the theme makes Tailwind's `dark:` classes follow the same class.
To change a value, the app sets its variable again after the import, such as
`--primary` or `--radius`:

```css
:root {
  --primary: oklch(0.45 0.2 260);
  --radius: 0.375rem;
}

.dark {
  --primary: oklch(0.7 0.15 260);
}
```

The theme sets no style of the page itself. An app that wants the theme's
colors on its page sets them, such as with `bg-background text-foreground` on
`<body>`.

## Usage

None yet.

## API

None yet.

## License

MIT. See [LICENSE](LICENSE).
