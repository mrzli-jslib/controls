# Styling

These rules apply to every `react` library, a library of React components.

## The rule

- A `react` library styles its components with Tailwind classes only.
- It ships no compiled CSS. An app that uses the library compiles the
  library's classes with its own Tailwind 4.
- It exports its theme as `theme.css`, also when the theme has few or no
  variables of its own.

A component that takes a `className` lets a caller's class win over a
conflicting class of its own. The order of the classes in the attribute does
not decide that in Tailwind, so the component merges the two lists with a
helper that drops the conflicting class, such as tailwind-merge.

## The theme

`src/theme.css` is a plain CSS file. The library ships it as it is, never
built, and exports it as `./theme.css` without a condition. It holds only the
library's CSS variables, such as its colors and radius, light in `:root` and
dark in `.dark`, the Tailwind classes made from them, in `@theme inline`, the
custom properties that it registers, below, and Tailwind's `dark:` variant
keyed on the same `dark` class:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

So an app that imports the theme gets `dark:` classes that follow the `dark`
class, as the theme's colors do, rather than Tailwind's default, the system's
color scheme.

Beside its variables, the theme may register a custom property that the
components set and read, with an `@property` rule, such as one that a parent
sets on its children and that must not reach the elements nested inside them:

```css
@property --<name> {
  syntax: '*';
  inherits: false;
}
```

With the syntax `'*'` and no `initial-value`, the property has no value until
a class sets it, so a `var()` that reads it falls back to its second argument
elsewhere. A syntax such as `'<length>'` needs an `initial-value`, which
`var()` would read in place of its fallback.

The theme has no `@source` line and imports nothing.
`package.json` lists it in `files` beside `dist`.

## Using the library in an app

The app's stylesheet imports Tailwind and the library's theme, and tells
Tailwind where the library's classes are, with paths relative to the
stylesheet:

```css
@import 'tailwindcss';
@import '@mrzli-jslib/<name>/theme.css';
@source '../node_modules/@mrzli-jslib/<name>/src';
@source '../node_modules/@mrzli-jslib/<name>/dist';
```

For a linked library, Tailwind follows the `node_modules` link and finds the
classes in `src/`. For a published one, it finds them in `dist/`. The lines
name those two folders rather than the whole package: a line on the package
folder also scans the library's own `node_modules/` and `.links/`, which made
an app's CSS build take seconds instead of milliseconds.

This relies on Tailwind accepting an `@source` folder that doesn't exist, such
as a linked library's `dist/` before its first build. Tailwind's documentation
doesn't say so: only an experiment showed it, and the owner accepted relying on
it. `test/component/missing-source.test.tsx` checks it in every `react`
library, so a Tailwind update that changes it fails `verify`.

The app changes a value by setting its variable again after the import. The
library's README shows this.

## Storybook and tests

`.storybook/preview.css` is the library's own Tailwind stylesheet. Storybook,
the component tests (through `test/component/setup.ts`) and Oxfmt's class
sorting use it. It imports Tailwind and the theme, which brings the `dark:`
variant, and leaves out `vendor/`. Like the rest of `.storybook/`, it comes
from the meta repository's template.

Storybook's toolbar switches between the light and the dark theme, with the
`dark` class on the page. The themes addon in `.storybook/preview.ts` defines
the `theme` global that the switch sets, so a story's URL can choose the
theme too, as `iframe.html?id=<story>&globals=theme:dark` does.

## Class order

Oxfmt sorts the classes in `className` and in the arguments of `cn(...)` and
`cva(...)`, in Tailwind's order. Run `bun run fmt` rather than ordering them by
hand.
