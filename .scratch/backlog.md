# Backlog

Potential work, found by comparing the code with `docs/conventions/shared/`,
and work planned for the library.

## 4. The code block takes a highlighter type of its own (highest priority)

Agreed by the owner on 2026-12-05, to do later, from the review of queue item
9 (`.scratch/delivery/more-shadcn-controls.md`). The code block imports only `shiki`'s types, but its published declarations then
import `shiki/core`, so an app without `shiki` gets a type error when
`skipLibCheck` is off. The code block describes the highlighter it uses with
a type of its own, covering only the methods it calls, which `shiki`'s
highlighter satisfies; `shiki` becomes a dev dependency for the library's
own tests and stories, and no longer a peer.

## 1. More controls

Copied from the meta repository's backlog (its item 28), agreed by the owner on
2026-12-03 for after the first slice:

- Eventually every shadcn control, added in batches, each adapted to the theme
  and with stories.
- General controls that shadcn lacks: an undecided idea.

## 2. Group the controls' source into folders

Agreed by the owner on 2026-12-03, for after the batches of shadcn's
controls are done: group `src/` (and `test/`, `stories/`) into folders by
what the controls are for, the same groups as Storybook's sidebar. It is an
internal change: apps keep importing everything from `@mrzli-jslib/controls`.
The owner doesn't want per-control import paths encouraged: with the
one-file-per-module build and `"sideEffects": false`, the root import
already lets an app's bundler drop what it doesn't use.

Storybook lists the groups in the order their story files load, since
`.storybook/preview.ts` sets no `storySort`. Today that order is the files'
order, not the groups'; once the folders follow the groups, it does.
