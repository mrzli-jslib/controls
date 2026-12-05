# Backlog

Potential work, found by comparing the code with `docs/conventions/shared/`,
and work planned for the library.

## 5. Sonner, left out for now

Decided by the owner on 2026-12-05 (queue item 9 of
`.scratch/delivery/more-shadcn-controls.md`), for now: shadcn's Sonner is
not part of the library. Its documented API is a module-level global store
(`toast()` from anywhere; `Toaster` takes no store) and it injects its own
CSS at runtime, which break the library's rules on module-level state and
on styles through the theme. The library's Base UI toast, with
`useToastManager`, covers what it does. Revisit if an app needs Sonner's
API.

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
