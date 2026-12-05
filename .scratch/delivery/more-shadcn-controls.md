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
`master` (the collecting branch `more-controls` was removed on 2026-12-04,
since batches go into `master` right away). Merging
(owner, 2026-12-03): each batch goes into `master` and is pushed as soon as
it is finalized (reviewed, fixed, `verify` passing), without asking again.
Pushing (owner, 2026-12-05): the main session pushes `controls`' and
`.meta`'s `master` whenever it fits, after `libs check`, without asking.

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

Model: Sonnet; review on Opus. Depends on item 2. Status: in `master`
(`bad47d4` and six control commits, up to `f0b5c2c`), with `Separator`'s
sizing fix; `form` left out (no component in the Base UI variant). Times:
started 22:48; implementer 31.1 min; Opus fix round 33.1 min (three major
findings, the dense spacing, minor findings); merged 23:53, 65 min in all.
Measurements: Sonnet, no restarts; first `verify` failed on a flaky
icon-button hover test and twice on the browser-startup bug; Opus review: 0
blocking, 3 major (an input group's addon dimming twice; no `role='group'`;
avatar sizes beating a caller's), 6 minor, 4 nits; the fix round's review:
2 minor, 3 nits.

## 4. Overlays

Alert dialog, sheet, drawer, hover card, collapsible, accordion, toast
(shadcn's Base UI toast, not Sonner).

Also (owner, 2026-12-03): fix the existing stories whose `play` leaves a
state their name doesn't say, as the `react` type's testing conventions now
require (such as the switch's `Off`, which clicks it on, and the date
field's `Default`, which picks a date), each file its own commit.

Model: Opus (overlays whose behavior must rest on Base UI's documented
API); review on Opus. Depends on items 3 and 10. Status: in `master` and
pushed (up to `ad83dc7`): alert dialog, sheet, drawer, hover card,
collapsible, accordion, toast, and six story-name fixes (switch, checkbox,
toggle, toggle group, radio group, date field). Times: started 00:20;
implementer 50.4 min with its own two-round review; merged 01:11, 51 min in
all. Measurements: Opus, no restarts; first `verify` failed on a hover-card
test of its own and the flaky icon-button test; its Opus review: 0
blocking, 1 major (toast tests missing a caller's classes and the actions'
looks), 5 minor, 3 nits; the second round: 3 nits.

## 5. Menus

Select, dropdown menu, context menu, menubar, navigation menu.

Model: Opus; review on Opus. Depends on item 4. Status: in `master` and
pushed (up to `9b2b96f`): select, dropdown menu, context menu, menubar,
navigation menu (without shadcn's indicator, whose Base UI variant uses
Radix's attributes), and the spaced story titles. Times: started 01:12;
stopped by the usage limit from about 01:25 to 02:20; merged 03:13.
Measurements: Opus, resumed once after the limit; its Opus review: 0
blocking, 0 major, 4 minor, 6 nits; the fixes' review: 1 minor, 4 nits;
the flaky tests cost three reruns.

## 6. Navigation and scrolling

Tabs, breadcrumb, pagination, scroll area.

Model: Sonnet; review on Opus. Depends on item 5. Status: in `master` and
pushed (up to `27625f9`): tabs, breadcrumb, pagination, scroll area. Times:
started 03:14; implementer 18.4 min with its own review; merged 03:33, 19
min in all. Measurements: Sonnet, no restarts; first `verify` passed; its
Opus review: 0 blocking, 0 major, 6 minor, 5 nits; one fix round.
Follow-up in item 7: `PaginationLink` takes `render`, as `BreadcrumbLink`
does (client-side routing; a pager without `href` reachable by keyboard).

## 7. Sidebar and direction

Sidebar (with its mobile hook) and direction.

Model: Opus (a large composite); review on Opus. Depends on item 6.
Status: in `master` (`109dcda` `PaginationLink`'s `render`, `351dc9d`
direction, `54b5bbf` sidebar), not pushed yet (the owner's word on the
earlier unpushed commits is open). `PaginationLink`'s `data-active` is now
present only while active, with an empty value, as Base UI marks state
(owner, 2026-12-05, E1a: accepted, a change from `"true"`/`"false"`).
Times: paused 2026-12-05 02:01 for a session restart; resumed 02:53;
merged 03:11. Measurements: Opus, an Opus finisher after the restart (10.6
min); its Opus review: 0 blocking, 0 major, 3 minor (five tests of paths
that differ from shadcn's, added; resting-look checks without the pointer
moved away, settled by item 19; the `data-active` question), 4 nits; one
fix round, its review clean; the rebase onto `master` had no conflict;
`verify` passed on the first run after the fixes.

## 8. Chat pieces without extra packages

Message, bubble, attachment, marker, trace, code block (left out if its
highlighting needs another package).

Model: Sonnet; review on Opus. Depends on item 7. Status: in `master` and
pushed (`c7b8a7f` message, `062f5af` bubble, `a542502` attachment,
`e400eeb` marker, `d924885` trace); the code block left out (its registry
item needs `shiki`), moved to item 9 (F1a). Child selectors and `has-`
classes go through context, `:where()` or a CSS variable read by a plain
class, so a caller's class wins on every part; `library.md` has the rule.
`AttachmentMedia`'s `*:data-[slot=spinner]:size-6!` still beats a caller's
size on a `Spinner`, whose own `size-4` needs `Spinner` to read its size
from a variable: moved to item 20. Times: started 2026-12-05 03:12;
implementer 17.3 min; Opus fixer 21.3 min; merged 03:51, 39 min in all.
Measurements: Sonnet; first `typecheck` and `check` failed (an
isolatedDeclarations error, two conditional-expect lint errors); its Opus
review: 0 blocking, 2 major (child selectors and `has-` classes beat a
caller's class), 3 minor (fixed), 3 nits; the majors and nits went to an
Opus fixer, whose review found 0 blocking, 2 major (tag-keyed classes;
`TraceIcon`'s margin), 4 minor, 2 nits, one fix round, re-review clean;
the fixer's first `verify` passed.

## 21. `.meta` reports a captured step's signal again

From the project-tooling handoff the owner passed on (keep a signal's name
in the runners' results): it landed in project-tooling's `8a0e025`. In
`.meta`: sync its tooling to project-tooling, then make `capturedRead` in
`tools/src/libs.ts` report the signal's name again, with a test. Model:
Sonnet (decided, small); review on Opus. Branch `signal-name` in `.meta`.
Status: in `.meta`'s `master` and pushed (`1a305c7`, the sync with the
three test fixtures it needed; `2ed9c41`, `capturedRead` reports the
step's `problem`, such as `ended by SIGKILL`). project-tooling first
refreshed its copy of `.meta`'s shared conventions (handoff); the owner
ran the sync, as the permission check refuses it for agents. Times:
started 03:29; blocked on project-tooling until about 03:45; merged 03:50.
Measurements: Sonnet, no restarts; first `verify` failed, as expected, on
the sync's type errors; its Opus review: 0 blocking, 0 major, 0 minor, 1
nit (a fallback real runners never reach, kept as the type needs it).

## 9. Controls that need another package

Decision (owner, 2026-12-03, CN11b): include them too. They make every app
that installs the library install their packages, but an app that doesn't
use them doesn't bundle them, which the owner accepts for now. Carousel
(`embla-carousel-react`), chart (`recharts`), input OTP (`input-otp`),
resizable (`react-resizable-panels`), Sonner (`sonner`, adapted so it needs
no `next-themes`, which is for Next.js), the chat pieces that use
`@shadcn/react` (message scroller, questionnaire), and the code block with
its highlighting (`shiki`, through shadcn's `use-highlighted-code`; owner,
2026-12-05, F1a, as item 8 left it out). Each package pinned
exactly, as the library's dependencies are; none may bring in Radix or
`cmdk` (`bun pm ls --all`); one that does is left out and reported.

Model: Opus (several outside packages, each to fit the library's rules);
review on Opus. Depends on item 8. Status: in `master` and pushed
(`a2e485e` resizable, `061d1f3` input OTP, `766554d` carousel, `d7af415`
chart, `ef94a4e` message scroller, `af7f977` questionnaire, `0aa69ed` code
block, `ebc7f24` Sonner left out). Owner's decisions on 2026-12-05: Sonner
left out for now (H1a; a global store and runtime CSS; backlog item 5);
`recharts` a required peer (`^3.11.0`, J1a: an optional peer can't work
while the main entry imports the chart, and a second entry point was
declined, K1); the code block takes a highlighter type of the library's
own, so nothing published imports `shiki`, a dev dependency only (backlog
item 4, done here); `recharts` 3.11 for its documented theme API, with
five chart colors in the theme. Times: started 03:52; implementer 64.4
min; three rounds of the owner's decisions with a review each (11.5, 4.4,
14.5 min); merged 05:46, 114 min in all. Measurements: Opus, no restarts;
first `verify` passed; its Opus reviews: first 0 blocking, 2 major (peer
questions, to the owner), 5 minor, 3 nits, then 0 blocking, 1 major (a test
that couldn't fail), 7 minor, 2 nits; after H2a: 1 blocking (the optional
`recharts` peer still loaded by the main entry), 3 minor, 3 nits; after
J1a: 2 minor, 2 nits; after backlog item 4: 4 minor, 3 nits.

## 10. Storybook groups

Decision (owner, 2026-12-03, CN12): the stories are grouped in Storybook's
sidebar by what a control is for, not by where it came from (today "UI"
for shadcn's and "Controls" for the library's own). The groups, at the top
level:

- Actions: button, icon button, button group, toggle, toggle group.
- Inputs: input, textarea, native select, select, checkbox, radio group,
  switch, slider, combobox, date field, calendar, input group, input OTP.
- Forms: label, field, form.
- Overlays: dialog, alert dialog, sheet, drawer, popover, hover card,
  tooltip.
- Menus and navigation: command, dropdown menu, context menu, menubar,
  navigation menu, tabs, breadcrumb, pagination, sidebar.
- Data display: table, virtual list, card, item, badge, avatar, kbd,
  heading, empty, chart, carousel.
- Feedback: alert, progress, skeleton, spinner, toast, Sonner.
- Layout: separator, aspect ratio, scroll area, fading scroll, resizable,
  collapsible, accordion.
- Chat: the chat pieces.

Each story file's `title` puts it in its group, such as `Inputs/Switch`.
`library.md` records the groups, so later batches use them; the source
folders follow the same groups later (backlog item 2).

Model: Sonnet (a rename across the story files, decided); review on Opus.
Depends on item 3. Status: in `master` (`205a829`, `1709cdb`); every story
file's title is `<group>/<name>`, and `library.md` has "Story groups".
Times: started 23:54; implementer and its review about 12 min.

## 11. The date field keeps its own Escape from closing an enclosing dialog

From trading-lab's handoff (`/tmp/handoff-mrzli-jslib-from-trading-lab-library-requests.md`,
its first request), passed in by the owner on 2026-12-03. When `DateField`
handles Escape itself (it calls `onCancel` to put the typed text back), the
key press must not also reach an enclosing Base UI `Dialog` and close it;
today it does, so in a dialog the field's cancel is never seen. Fix it
inside `DateField` (`src/date/date-field.tsx`, its Escape branch) through a
documented way, so an app needs nothing around the field. Keep Escape
closing the field's own calendar popover first, if it is open. The layered
rule, as Base UI's own popups follow it: the innermost part with something
to undo takes the key, and an Escape with nothing to undo passes on. So the
field takes Escape only when its typed text differs from its value, or its
calendar is open. A browser test: a `DateField` inside a `Dialog`, type a
day, press Escape, `onCancel` is called and the dialog stays open; a second
Escape, with nothing to undo, closes the dialog. The README's date field
section says what Escape does inside a dialog. If no documented way exists,
stop and report it for the owner (trading-lab's stopgap relies on Base UI
listening on the document in the bubble phase, which Base UI doesn't
document).

Model: Opus (behavior that must rest on documented Base UI API); review on
Opus. Depends on item 10. Status: in `master` (`fd12207` to `3bc719d`): the
input's `onKeyDown` stops the Escape's propagation when it undoes something,
as Base UI's Customization handbook says its own popups do so parent popups
stay open. Without a value prop, "something to undo" means text that differs
from the text the field had when it got the focus; whether to add a value
prop for an exact rule is open for the owner. Times: started 23:58;
implementer 20.9 min with its own review; merged 00:19. Measurements: Opus,
no restarts; first `verify` failed on two flaky tests elsewhere; its Opus
review: 0 blocking, 1 major (the open question), 3 minor, 2 nits.

## 12. How a linking app gets one copy of React's types

From the same handoff (its second request). In `README.md`, "Using it in an
app", beside the `resolve.dedupe` setting, add the TypeScript side: an app
that links the library compiles its source, and TypeScript resolves `react`
and `react-dom` there from the library's own `node_modules`, so the app
gets two copies of `@types/react`, which clash when their versions differ.
The fix is `paths` in the app's `tsconfig.json` mapping `react`, `react/*`,
`react-dom` and `react-dom/*` to the app's own `@types`, placed where every
unit's `paths` include it, since a `tsconfig.json` that sets its own `paths`
replaces those it extends. `.meta`'s `docs/libraries.md` gets the same
paragraph (`.meta`'s queue `library-requests.md`, item 3).

Model: Haiku (a decided README paragraph); review on Opus. Depends on item
11 (both change the README). Status: in `master` (`81b6486`). Times: started
00:20; implementer and its review about 4 min.

## 13. The date field takes its committed day

Decision (owner, 2026-12-04, CN13a, from item 11's review): `DateField`
takes the committed day as a required prop (such as `value:
Temporal.PlainDate | undefined`), so "something to undo" on Escape is exact:
the typed text differs from the committed day's text. Today, without it,
the field compares with the text it had when it got the focus, which is
wrong when a page keeps rejected text after a commit and the user leaves
and comes back. A breaking change to an existing export, which the owner
chose; trading-lab's calls pass the day they already have, through a
handoff the main session writes when this is merged. Update the README,
`library.md`, stories and tests; a browser test for the case above (a page
keeps rejected text, the user leaves and comes back, Escape undoes the
typing and the dialog stays open).

Model: Opus (an interface change with behavior to keep exact); review on
Opus. Depends on item 4 (its story fixes touch the date field's stories).
Status: in `master` and pushed (`f08fedd`, `488f8e7`): `value:
Temporal.PlainDate | undefined`, required; the calendar opens on it. Times:
started 01:12; stopped by the usage limit; merged 02:27; about 20 min of
work. Measurements: Opus, resumed once after the limit; its Opus review: 0
blocking, 0 major, 1 minor, 2 nits.

## 14. The date field puts its committed day's text back on Escape

Decision (owner, 2026-12-04, CN15a, from item 13's review): with `value`
known, the field itself calls `onTextChange` with the committed day's text
when Escape has typing to drop; `onCancel` becomes an optional notification.
Status: in `master` and pushed (`c087667`, `5909f55`). trading-lab's handoff
`/tmp/handoff-trading-lab-from-.meta-library-requests-answered.md` covers
items 11 to 14. Times: started 02:39; merged 02:49. Measurements: Sonnet;
its Opus review: 0 blocking, 1 major (the change callback fired with
nothing typed), 3 nits, fixed as suggested.

## 15. Three flaky browser tests

Decision (owner, 2026-12-04, CN14): find and fix why the icon button's
hover color test, a tooltip timing test and the table's selected-row color
test fail now and then (the icon button's in about half of the full runs),
fixing the cause rather than timeouts or retries, with flake rates before
and after. Model: Opus (bugs with unknown causes); review on Opus. Status:
in `master` (`def04df` to `59c5f0c`, 2026-12-05 01:49). Causes: the hover
color's 150 ms transition read too early (the icon button: 14/40 full runs
failing before, 0/100 after); and the pointer left where an earlier test
put it, so an element rendering under it is hovered (the tooltip, the table
and five more tests; deterministic reproductions 10/10 before, 0/10 after),
fixed with a shared `movePointerAway()`. Measurements: Opus, stopped by the
usage limit and resumed; two Opus reviews (first: 2 blocking, two tests with
the same cause missed, fixed); the first `verify` after merging passed with
no flake. Follow-up: item 19.

## 16. The adaptation lessons in the library's docs

Decision (owner, 2026-12-04, CS3): the lessons each batch's brief repeats
go into `docs/conventions/library.md` (most belong in "Adapting a shadcn
control"), so a batch's brief just points there: Base UI roots that aren't
native elements take `data-disabled:` and `peer-data-disabled:`, not
`disabled:`; a size class keyed on a data attribute beats a caller's
`className`, so such classes are chosen in code from the prop; keep a
`role` shadcn has, with an `oxlint-disable-next-line` reason; no
module-level singletons; tighten roomy spacing for the dense look; each
story's name stays true of what it shows after `play`; one commit per
control, with later fixes folded in. Check what `library.md` already says,
and merge rather than repeat.

Model: Sonnet (decided documentation); review on Opus. Depends on item 5
(both change `library.md`). Status: in `master` (`a9d6a4e`, `ed7dcb0`, the
second dropping `Checkbox`'s `disabled:` classes that never match its
span). Times: started 2026-12-04 03:14; stopped by the usage limit; merged
2026-12-05 01:41. Measurements: Sonnet, then an Opus fix round over three
review rounds (major findings each time on how far a lesson reaches: the
spacing entries several controls lacked, and the size-class lesson's
scope); left open as a bug, item 17.

## 17. `Switch` and `ToggleGroup` let a caller's class win

Decision (a bug fix under the agreed rule in `docs/conventions/react/styling.md`
that a caller's class wins, found by item 16's review, 2026-12-05): `Switch`'s
root keeps `data-[size=…]` height and width classes, and `ToggleGroup`'s root
and items keep classes keyed on orientation, size and spacing, so a caller's
class for the same property loses. Choose them in code from the props, or
from the group's context for the items (or a CSS variable where a part
can't know the value, as `ItemGroup` does), as `Slider`, `Separator` and
`Avatar` do, and as `library.md`'s lesson says. A test per control that a
caller's class wins, failing without the fix; update `library.md`'s entries.

Model: Sonnet (a decided fix following an existing pattern); review on Opus.
Status: in `master` (`aecf915` Switch, `50539ee` ToggleGroup, review fixes
folded in). A joined `ToggleGroup`'s end corners and start border go
through CSS variables set under `first:`/`last:` and read by plain classes,
so a caller's plain class wins; the corners use `var(--radius-md)`.
`ButtonGroup`'s child selectors (such as
`[&>[data-slot]~[data-slot]]:rounded-l-none`) have the same cause but no
fix inside the group, since only the child's tailwind-merge tells its own
default from a caller's class; item 20 fixes it, with `Card`'s
`*:[img:first-child]:rounded-t-lg`, the same case. Times: paused
2026-12-05 02:01 for a session restart; resumed 02:53; merged 03:04.
Measurements: Sonnet, then Opus fixers (the first review's blocking
finding; after the restart, 9.5 min); the second Opus review: 0 blocking,
0 major, 3 minor, 2 nits, one fix round; `verify` failed twice on the
icon button's hover test (item 15's flake, the branch predating its fix).

## 18. Generic example data

Decision (owner, 2026-12-05): the library's examples use completely generic
data, nothing from a domain such as trading or markets (no stock symbols,
tickers, prices or similar), as the library is generic. Data such as days
and times, or something arbitrary (fruits, colors, frameworks, movies), is
fine. Replace such data in the stories, the README's examples and the JSDoc
examples, and in the tests' data too, so nothing in the library refers to
trading (the main session's choice, beyond the stories the owner named).
Add a line to `library.md` (beside "Story groups" or the README rules) that
examples use generic data, so later work keeps to it. The remaining batches
(8, 9) already use generic data. Its own commit per kind of file or per
control, as fits.

Model: Sonnet (a decided sweep); review on Opus. Depends on items 8, 9 and
20 (the last step, as the owner suggested). Status: in `master` and pushed
(`08dd0b7` stories, `fc1f9ff` tests, `da64a49` README and JSDoc, `14fcbdf`
the "Example data" rule in `library.md`): tickers became fruits, the table
story fruit weights and crate counts. Times: started 06:24; implementer
10.5 min; Opus fixer 8.1 min; merged 06:44, 20 min in all. Measurements:
Sonnet; first `verify` failed (a name clash, tests keyed on the old
tickers' letters, missed strings); its Opus review: 0 blocking, 3 major (a
label test that couldn't fail, the table still a quote table, a ticker in
an input story), 6 minor, 4 nits; the majors went to an Opus fixer, whose
review found 0 blocking, 0 major, 3 minor, 5 nits, fixed as suggested.

## 20. A grouped child takes a caller's class

Decision (owner, 2026-12-05, D1, from item 17's review): `ButtonGroup`
squares its children's inner corners and shares their borders through
child selectors on the group (such as
`[&>[data-slot]~[data-slot]]:rounded-l-none`), which beat a caller's class
on a child, against `styling.md`'s rule that a caller's class wins. No fix
fits inside the group, since only the child's tailwind-merge tells its own
default from a caller's class. So the group sets position variables on its
direct children (such as the start and end radius and the start border),
and each control that can sit in a group (`Button`, `Input`,
`SelectTrigger`, `InputGroup`, `ButtonGroupText` and the like; find them
all) reads them in its own plain classes, with its normal value as the
fallback, so a caller's class goes through the child's own merge and wins.
The variables must not reach elements nested inside a child: register them
with `@property` and `inherits: false` in `theme.css`. The owner accepts
the rule change this needs: `styling.md` (the `react` template's, in
`.meta`, synced to every `react` library) lets `theme.css` also register
such properties, beside its variables. `Card`'s
`*:[img:first-child]:rounded-t-lg` has the same cause and gets the same
treatment, and so does `AttachmentMedia`'s
`*:data-[slot=spinner]:size-6!`, which beats a caller's size on a `Spinner`
(from item 8: `Spinner` reads its default size from a variable). The
contract (which variables, which controls read them) goes in
`library.md`; tests per grouped control and for `Card`'s image that a
caller's plain class wins, failing without the fix.

Model: Opus (a new contract whose details are open); review on Opus.
Branch `grouped-class` in both `.meta` (the `styling.md` change) and
`controls`; merge `.meta` first, with `libs check` matching. Depends on
item 9 (the main session's order: overlapping `library.md`, README and
controls; item 18 then sweeps its tests too). Status: in `master` of `.meta`
(`faa7678`, `styling.md` lets `theme.css` register custom properties) and of
`controls` (`633f538` the synced rule, `b13323c` the group contract,
`b6f93ba` Card, `52f739b` Spinner), pushed; `libs check` passes. `ButtonGroup`
sets per-corner variables (`--button-group-radius-tl/tr/br/bl`,
`--button-group-border-l/t`), registered with `inherits: false`; `Button`,
`Toggle`, `Input`, `Textarea`, `SelectTrigger`, `NativeSelect`, `InputGroup`
and `ButtonGroupText` read them, falling back to the theme's radius formula
written out (`var(--radius-md)` resolves at the root); another element in a
group no longer joins it. `Card`'s caller-owned `<img>` takes its corners
through `:where()`, and its padding above an image through a variable;
`Spinner` reads `--spinner-size`. Open for the owner: whether the README
publishes the variables so an app's own elements can join (CN N1); whether
`ToggleGroup`, `InputOTP` and `Calendar` move off `var(--radius-md)` now or
later (CN N5). Times: started 05:47; paused 05:51 to 05:59; merged 06:23,
28 min of work. Measurements: Opus, stopped once for the pause and
restarted fresh; first `verify` passed; its Opus review: 0 blocking, 0
major, 3 minor, 2 nits, two fix rounds.

## 22. `libs check` flags a dev pin outside its peer range

The meta repository's backlog item 31, agreed by the owner on 2026-12-05 to
do now, from item 9's review: a library pins each peer dependency exactly as
a dev dependency for its own tests (`controls`: `@js-temporal/polyfill`,
`recharts`, `shiki`); `libs update-deps` moves the pin but not the range, so
the pin can leave the range the library promises apps without a warning.
`libs check` reports each peer whose dev pin doesn't satisfy its range, with
a test; `.meta`'s docs and the owner folder's `AGENTS.md` paragraph on
`libs check` say so; the backlog item goes in the same change. Model: Sonnet
(decided, contained); review on Opus. Status: in `.meta`'s `master` and
pushed (`9b29833`): `libs check` has a `peer dependencies` section, not
limited by `--only`; a non-exact pin is checked, a `link:` pin or a peer
without a pin is skipped; it found no problem in the six libraries. Times:
started 2026-12-05 05:33; merged about 05:40. Measurements: Sonnet, no
restarts; first `verify` failed (lint on short test names, two tests
expecting the old output); its Opus review: 0 blocking, 0 major, 2 minor,
3 nits, one fix round, folded into one commit.

## 19. Every component test starts with the pointer moved away

Decision (the main session's design choice, listed to the owner, CN14b,
from item 15's review): the `react` template's component-test setup
(`templates/react/test/component/setup.ts`, synced to every `react`
library) moves the pointer away before each test, so no test inherits where
an earlier one left it; `controls`' per-test `movePointerAway()` calls and
its helper go, leaving one way. Measure the component project's run time
before and after; if it grows noticeably, report it for the owner instead
of merging.

Model: Sonnet (a decided change in the template and one library); review on
Opus. The owner accepted the cost (CN14c1: the component run grows about
30%, 8.9 s to 11.5 s, from a real pointer move before each test). Status:
in `master` of `.meta` (`ce7f7c1`, the template's `setup.ts` and
`testing.md`) and of `controls` (`d91d6c5`, the breadcrumb hover test waits
for its final color; `ed06f8b`, the reset, removing `movePointerAway()`,
its helper and `navigation-menu`'s own reset); `libs check` passes. The
setup relies on `vitest-browser-react`'s documented cleanup, registered by
a side-effect import before the setup's own `beforeEach`, as Vitest runs
hooks in registration order. Times: paused 2026-12-05 02:01 for a session
restart; resumed 02:53; merged 03:00. Measurements: Sonnet, then an Opus
finisher after the restart (6.4 min); its Opus review: 0 blocking, 2 major
(the `cleanup()` comment had the hook order backwards and the call relied
on a double cleanup; `navigation-menu` kept its own reset), 0 minor, 1 nit;
one fix round; the first `verify` after the fixes failed on lint (the
side-effect import, allowed by a one-line `oxlint-disable-next-line`).
