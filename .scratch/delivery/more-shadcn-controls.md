# Queue: the rest of shadcn's controls built only on Base UI

Agreed by the owner on 2026-12-03 ("start with CN11a"): add shadcn's
remaining controls that need no package beyond Base UI, in batches, one
after another, since each batch changes the shared index, README and docs.
This is the first part of backlog item 1. The controls that need another
package (carousel, chart, input OTP, resizable, Sonner, and the chat pieces
that use `@shadcn/react`) wait for a decision each.

Every batch follows the library's rules (`AGENTS.md`, `docs/`): fetch the
Base UI variant into `vendor/shadcn/` as `docs/conventions/react/shadcn.md`
says; adapt it into `src/ui/` in the square, dense look and the theme;
Base UI parts and `StyledProps`; argument checks as "Checking props" says;
exports, stories, component tests, one README example per control, and
`docs/conventions/library.md`'s notes on how it differs from shadcn's. Each
control is generic, as shadcn defines it: no consumer shapes it ("Which
controls it adds"). Only behavior Base UI documents. No Radix, `cmdk` or
other package beyond Base UI: `bun pm ls --all` lists none. A registry item
that turns out to need another package, or that has no component in the
Base UI variant, is left out and reported.

Branch: each batch works in its own worktree of `controls`, from the tip of
the branch `more-controls`, which collects the reviewed batches. Merging
(owner, 2026-12-03): each batch goes into `master` and is pushed as soon as
it is finalized (reviewed, fixed, `verify` passing), without asking again.

Review: a fresh agent on Opus reviews each batch; blocking and major
findings are fixed on Opus before the batch joins `more-controls`.

## 1. Display basics

Separator, label, kbd, badge, skeleton, spinner, aspect ratio, card, alert.

Model: Sonnet (small display controls); review on Opus.

Status: on `more-controls` (`f73adbb` to `9ceefd8`, one commit per
control). Times: started 21:45; implementer 13.1 min; Opus fix round for
three major findings and the commit split 7.7 min; collected 22:05, 20 min
in all. Measurements: Sonnet, no restarts; first `verify` failed on a test
of its own and a lint error; Opus review: 0 blocking, 3 major (a label that
didn't dim next to a Base UI checkbox; a look-only prop checked; the
README's theme list), 4 minor, 5 nits; the fix's review found a disabled
`Checkbox` that doesn't dim, fixed in item 2.

## 2. Simple inputs

Switch, radio group, slider, toggle, toggle group, progress.

Model: Sonnet; review on Opus. Depends on item 1. Status: on
`more-controls` (`502ddca` and six control commits, up to `3350b2b`),
with the disabled `Checkbox` fix. Times: started 22:05; implementer 23.8
min; Opus fix round 14.6 min plus folding the review fixes into the control
commits; collected 22:47, 42 min in all. Measurements: Sonnet, no
restarts; first `verify` failed on two browser-test startups (the Vite
re-bundling bug) and a test of its own; Opus review: 0 blocking, 1 major (a
slider's width or height in `className` had no effect), 9 minor, 6 nits;
the fix round's Opus review: 3 minor, 1 nit.

## 3. Form layout

Input group (public, replacing the internal `src/ui/input-group.tsx` that
`Command` and `Combobox` use), field, form (if the Base UI variant has a
component), button group, item, empty, avatar.

Model: Sonnet; review on Opus. Depends on item 2. Status: in progress
(started 22:48); also fixes `Separator`'s sizing.

## 4. Overlays

Alert dialog, sheet, drawer, hover card, collapsible, accordion, toast
(shadcn's Base UI toast, not Sonner).

Model: Opus (overlays whose behavior must rest on Base UI's documented
API); review on Opus. Depends on item 3. Status: agreed.

## 5. Menus

Select, dropdown menu, context menu, menubar, navigation menu.

Model: Opus; review on Opus. Depends on item 4. Status: agreed.

## 6. Navigation and scrolling

Tabs, breadcrumb, pagination, scroll area.

Model: Sonnet; review on Opus. Depends on item 5. Status: agreed.

## 7. Sidebar and direction

Sidebar (with its mobile hook) and direction.

Model: Opus (a large composite); review on Opus. Depends on item 6.
Status: agreed.

## 8. Chat pieces without extra packages

Message, bubble, attachment, marker, trace, code block (left out if its
highlighting needs another package).

Model: Sonnet; review on Opus. Depends on item 7. Status: agreed.

## 9. Controls that need another package

Decision (owner, 2026-12-03, CN11b): include them too. They make every app
that installs the library install their packages, but an app that doesn't
use them doesn't bundle them, which the owner accepts for now. Carousel
(`embla-carousel-react`), chart (`recharts`), input OTP (`input-otp`),
resizable (`react-resizable-panels`), Sonner (`sonner`, adapted so it needs
no `next-themes`, which is for Next.js), and the chat pieces that use
`@shadcn/react` (message scroller, questionnaire). Each package pinned
exactly, as the library's dependencies are; none may bring in Radix or
`cmdk` (`bun pm ls --all`); one that does is left out and reported.

Model: Opus (several outside packages, each to fit the library's rules);
review on Opus. Depends on item 8. Status: agreed.
