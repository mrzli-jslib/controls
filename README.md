# Controls

Generic React controls built on shadcn/ui and Base UI, styled with Tailwind.

## Using it in an app

The library is a set of React components for React 19, which it takes as a
peer dependency (`react` and `react-dom`). Its components are styled with
Tailwind classes, and it ships no compiled CSS: the app compiles the classes
with its own Tailwind 4. The app's stylesheet imports Tailwind and the
library's theme, and tells Tailwind where the library's classes are:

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

The theme holds the library's CSS variables, such as its colors and radius,
light in `:root` and dark in `.dark`. The app turns the dark theme on with the
`dark` class on an element, such as `<html>`, and the theme makes Tailwind's
`dark:` classes follow the same class. To change a value, the app sets its
variable again after the import, such as a variable `--primary`:

```css
:root {
  --primary: oklch(0.45 0.2 260);
}

.dark {
  --primary: oklch(0.7 0.15 260);
}
```

## Usage

None yet.

## API

None yet.

## License

MIT. See [LICENSE](LICENSE).
