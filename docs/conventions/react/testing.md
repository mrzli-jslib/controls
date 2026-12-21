# Testing

These rules add to the testing rules in `docs/conventions/shared/` for a
`react` library, and override them where they say so.

## Where tests and stories go

A `react` library has three kinds of checks, each a Vitest project in
`vitest.config.ts`, and each is type-checked by its own TypeScript
configuration, as the library code style's
[where the code runs](../shared/library/code-style.md#where-the-code-runs)
says:

| Kind      | Files                          | Vitest project | Runs in                 | TypeScript configuration  |
| --------- | ------------------------------ | -------------- | ----------------------- | ------------------------- |
| Unit      | `test/unit/**/*.test.ts`       | `unit`         | Node                    | `tsconfig.node.json`      |
| Component | `test/component/**/*.test.tsx` | `component`    | Chromium, by Playwright | `tsconfig.component.json` |
| Story     | `stories/**/*.stories.tsx`     | `stories`      | Chromium, by Playwright | `tsconfig.stories.json`   |

Stories and Storybook's `preview.ts` run in the browser, but Storybook's
declarations give `tsconfig.stories.json` Node's types. So Oxlint forbids
Node's globals there, such as `process`, `Buffer` and `__dirname`, with
`no-restricted-globals`, and Node's built-in modules, such as `node:fs`, with
`import/no-nodejs-modules`. Node's `import.meta.dirname`, `filename` and
`main` are not checked, because Oxlint documents no rule for properties of
`import.meta`.

- Unit tests cover code that needs no browser, such as a pure function, as
  the shared rules say.
- Component tests render a component with `render` from
  `vitest-browser-react` and check what a user sees and does, through
  Vitest's browser locators and `expect.element`. They follow the shared rules
  for names and layout: `src/date-field.tsx` is tested in
  `test/component/date-field.test.tsx`, with `describe('date-field')`. A
  component test has no `.browser.` suffix, because its folder already says
  where it runs.
- Every component test starts with the pointer moved away, to the page's
  bottom right corner, by a `beforeEach` in `test/component/setup.ts`. Without
  it, the pointer stays where an earlier test left it, and an element that
  renders under it is hovered. A test of hover then moves the pointer itself.
- Stories are in `stories/`, beside `src/` and `test/`, one file per
  component, named after it: `src/date-field.tsx` has
  `stories/date-field.stories.tsx`. Storybook's Vitest add-on runs every
  story as a check: the story must render without an error, and its `play`
  function, when it has one, must pass.
- Storybook also runs a story's `play` function when someone opens the
  story, so the story then shows the state that `play` leaves. A story's
  name stays true of what it shows after `play`: a story whose `play` clicks
  a switch on is named for what `play` does, such as `TurnsOnWhenClicked`,
  not for the state before it, such as `Off`.
- A story file is in CSF 4 (Storybook's component story format with
  factories). It declares `meta` with `preview.meta({ component: DateField })`,
  where `preview` is the default export of `.storybook/preview.ts`, and
  exports each story as `meta.story({ ... })`, with no default export. The
  types of the args come from the component's props. Args that are not props
  are declared with `meta.type<{ args: { ... } }>().story(...)` and need names
  that the props don't have, because the types combine. A prop that a story
  must set and the meta does not is set in the story's args.

## Scripts

This overrides the shared rule that `verify` runs only the unit tests.

- `test` runs the unit tests, `test:component` the component tests and
  `test:stories` the stories.
- `verify` runs all three, because a component that does not render is a
  failure like any other.
- `coverage` prints a coverage table for the unit and component tests.
- `storybook` starts Storybook on port 6006, for looking at the components
  by hand.

## The browser

The browser checks need Playwright's Chromium for the pinned Playwright
version. The `prepare` script, which `bun install` runs, installs it with
`playwright install chromium` when it is missing, and does nothing when it is
there. Vitest's attachments, such as the screenshots of failed browser tests,
go to `.scratch/temp/vitest/attachments/`, and the screenshots that a test
takes to `.scratch/temp/vitest/screenshots/`.
