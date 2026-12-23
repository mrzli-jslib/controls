# Backlog

Potential work, found by comparing the code with `docs/conventions/shared/`,
and work planned for the library.

## 5. Sonner, left out for now

Decided by the owner on 2026-12-05 (item 9 of the finished queue
`.scratch/delivery/more-shadcn-controls.md`, in Git history), for now: shadcn's Sonner is
not part of the library. Its documented API is a module-level global store
(`toast()` from anywhere; `Toaster` takes no store) and it injects its own
CSS at runtime, which break the library's rules on module-level state and
on styles through the theme. The library's Base UI toast, with
`useToastManager`, covers what it does. Revisit if an app needs Sonner's
API.

## 6. Whether an app's own element can join a button group

Open for the owner, from item 20 of the finished queue
`.scratch/delivery/more-shadcn-controls.md` (in Git history). `ButtonGroup`
now passes each child its position through per-corner variables
(`--button-group-radius-tl/tr/br/bl`, `--button-group-border-l/t`), which
the library's controls read, so a caller's class on a child wins. An app's
own element in a group no longer joins it (its corners stay round), and the
button group's section in `docs/controls/buttons.md` lists only the
library's controls that join. Recommended: publish the variables in that
section, so an app's own elements can join by reading them; they then become part of the public interface. The other option keeps
them internal.

## 7. Controls that ignore a radius set below the page root

From the same queue's item 20. `var(--radius-md)` resolves at the page root,
so `ToggleGroup`, `InputOTP` and `Calendar` ignore a `--radius` that an app
sets on an element further down. Item 20's grouped controls use the theme's
formula written out (such as `calc(var(--radius)*0.8)`) instead, as
`library.md` now says; these three would follow, which also drops the
root-radius workaround in the toggle group's test. Open for the owner: do it
now or later.

## 1. More controls

Copied from the meta repository's backlog (its item 28), agreed by the owner on
2026-12-03 for after the first slice:

- Eventually every shadcn control, added in batches, each adapted to the theme
  and with stories. Done on 2026-12-05 through the queue
  `.scratch/delivery/more-shadcn-controls.md` (finished, in Git history),
  except Sonner (item 5).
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

## 8. Chips that fit the field's width

From the owner on 2026-12-09, to explore. A combobox with `multiple` would
get a mode that shows as many chips as fit on one line of the field, then a
"+K" chip, as Ant Design's `maxTagCount: 'responsive'` does. It would be a
second mode of `ComboboxChipList`, beside its fixed `limit`, and needs the
chips measured as the field resizes and as picks change. Open: whether it
is worth that complexity, and how it behaves while the field has focus.

## 9. A component test that fails now and then

Seen on 2026-12-09: `bun run verify` in `controls` failed on one component
test while no other run shared the machine, then passed twice. The run's
output was cut short, so the test is unknown. Next time it fails, record
the test's name and error here, then find why it is flaky. Story and
component tests also failed now and then while several `verify` runs
shared the machine (sheet, drawer, code block and select tests).

## 10. No test for a pressed button with a padding between 0 and 1px

From the review of the pressed button fix on 2026-12-21. A pressed button
moves its content by `min(1px, var(--button-py))`, and the tests cover a
`--button-py` of 0, the default 1px and 8px, but no value between 0 and 1px,
where the box must also keep its height. The reviewer rated the risk as small.

## 11. The toast screenshot changes between runs

Seen on 2026-12-21: `bun run screenshots` changed `toast.png` although the
toast had not changed. Only the rotation of the animated loading spinner
differed, so the baseline was restored. Until the screenshot shows the spinner
at a fixed point, each run may change this file.
