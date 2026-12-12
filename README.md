# Controls

Generic React controls built on shadcn/ui and Base UI, styled with Tailwind.

The controls are shadcn's basic components in the variant built on Base UI,
adapted to a square, dense and compact look, and the generic controls built on
them, such as a date field and a list of 100,000 rows. Their icons are
`lucide-react`'s. An app may use any icons of its own.

## Using it in an app

The library is a set of React components for React 19, which it takes as a
peer dependency (`react` and `react-dom`). The date field's days are
`Temporal.PlainDate`s of `@js-temporal/polyfill`, which is a peer dependency
too, so that the app and the library share one `Temporal`. Every app also
installs `recharts` (`^3.11.0`), which the chart takes as a peer dependency.

An app that links the library, rather than installing it, gets the library's
own copies of its peer dependencies, which the library's source finds in the
library's folder: React then fails with more than one copy of React, and the
date field rejects the app's days. A Vite app, and Vitest, use one copy of each
with `resolve.dedupe`:

```ts
resolve: {
  dedupe: ['react', 'react-dom', '@js-temporal/polyfill'],
},
```

TypeScript has the same problem with React's types. Its type check reads the
library's source, and it resolves `react` and `react-dom` from the library's own
`node_modules`, so it reads the library's copy of `@types/react` as well as the
app's. When the two versions differ, the copies clash: a callback ref from the
app doesn't fit a control's `ref`. The app maps `react`, `react/*`,
`react-dom` and `react-dom/*` to its own `@types` in `compilerOptions.paths`:

```json
{
  "compilerOptions": {
    "paths": {
      "react": ["./node_modules/@types/react"],
      "react/*": ["./node_modules/@types/react/*"],
      "react-dom": ["./node_modules/@types/react-dom"],
      "react-dom/*": ["./node_modules/@types/react-dom/*"]
    }
  }
}
```

The targets are relative to the configuration that sets `paths`, or to its
`baseUrl` when it has one. Every configuration that type-checks code importing
the library needs the mapping, set in it or inherited through `extends`. One
that sets its own `paths` replaces the inherited ones, so it repeats the
mapping.

Base UI, on which the controls are built, asks the app for two styles: its
root element in a stacking context of its own, so that popups stay above the
page, and, for the backdrops on iOS 26 and later, a `body` positioned
relatively:

```css
#root {
  isolation: isolate;
}

body {
  position: relative;
}
```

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
  `--foreground`, `--card`, `--card-foreground`, `--popover`,
  `--popover-foreground`, `--primary`, `--primary-foreground`, `--secondary`,
  `--secondary-foreground`, `--muted`, `--muted-foreground`, `--accent`,
  `--accent-foreground`, `--destructive`, `--border`, `--input`, `--ring`,
  a chart's `--chart-1` to `--chart-5`, the same in the dark theme, and the
  sidebar's `--sidebar`, `--sidebar-foreground`, `--sidebar-accent`,
  `--sidebar-accent-foreground`, `--sidebar-border` and `--sidebar-ring`,
  which are also Tailwind colors of the same names, such as `bg-muted`;
- the corners' radius, `--radius`, which is `0rem`, so that every control is
  square. Tailwind's radii, from `rounded-xs` to `rounded-4xl`, are multiples
  of it, also in the app's own classes, so a radius such as shadcn's
  `0.625rem` rounds them all in proportion.

The theme also brings the animations of the controls, those of
`tw-animate-css`, such as a dialog fading and zooming in, so the app installs
nothing more for them. The theme imports all of `tw-animate-css`, so the app's
own classes get its utilities too, such as `animate-in`, and an app that
already imports `tw-animate-css` itself can drop that import.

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

```tsx
import { Button, Dialog, DialogContent, DialogTitle, DialogTrigger } from '@mrzli-jslib/controls';

export function DeleteButton({ onDelete }: { readonly onDelete: () => void }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant='destructive' />}>Delete</DialogTrigger>
      <DialogContent>
        <DialogTitle>Delete the list?</DialogTitle>
        <Button variant='destructive' onClick={onDelete}>
          Delete
        </Button>
      </DialogContent>
    </Dialog>
  );
}
```

A part of a control that opens something, such as `DialogTrigger` or
`PopoverTrigger`, renders a button, and its `render` prop renders it as another
element, such as a `Button` in a look of its own. That is Base UI's way, where
Radix uses `asChild`.

## API

Every component that renders an element takes a `className`, whose classes win
over its own of the same kind. The roots `AlertDialog`, `Combobox`,
`ContextMenu`, `Dialog`, `DirectionProvider`, `Drawer`, `DropdownMenu`,
`HoverCard`, `MessageScrollerProvider`, `Popover`, `Select`, `Sheet`,
`Toaster`, `ToastProvider`, `Tooltip` and `TooltipProvider` render none, and
neither do `ComboboxValue`, `ComboboxCollection`, `CommandCollection`,
`ContextMenuSub`, `DropdownMenuSub`, `MenubarMenu` and `MenubarSub`.

The controls are in groups, one page each. A page has the full API of each
control of its group, an example, and a screenshot where the control has a
look. The tables below link to each control's section.

### [Buttons and toggles](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/buttons.md)

| Control                                                                                                                                                                              | What it is                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| [Button](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/buttons.md#button-button-buttonvariants-button_variants-button_sizes)                                     | Base UI button in five looks and several sizes, plus `buttonVariants` for the same classes on other elements. |
| [Button group](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/buttons.md#button-group-buttongroup-buttongrouptext-buttongroupseparator-button_group_orientations) | Buttons and other controls joined into one bar.                                                               |
| [Toggle](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/buttons.md#toggle-toggle-togglevariants-toggle_variants-toggle_sizes)                                     | A button that stays pressed.                                                                                  |
| [Toggle group](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/buttons.md#toggle-group-togglegroup-togglegroupitem)                                                | Toggles that choose one or several of a set.                                                                  |
| [IconButton](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/buttons.md#iconbutton-and-icon_button_sizes)                                                          | A square button with an icon.                                                                                 |
| [TextButton](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/buttons.md#textbutton)                                                                                | A button that looks like text.                                                                                |

### [Inputs and forms](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md)

| Control                                                                                                                                                                                                                                                      | What it is                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| [Input and Textarea](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#input-and-textarea)                                                                                                                                         | A text field and a field of several lines that grows with its text.   |
| [DraftField](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#draftfield)                                                                                                                                                         | An input that applies its text on Enter or blur, and drops it on Esc. |
| [Input group](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#input-group-inputgroup-inputgroupinput-inputgrouptextarea-inputgroupaddon-inputgroupbutton-inputgrouptext-input_group_addon_aligns-input_group_button_sizes)       | An input with icons, text and buttons inside its border.              |
| [Input OTP](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#input-otp-inputotp-inputotpgroup-inputotpslot-inputotpseparator-regexp_only_digits-regexp_only_chars-regexp_only_digits_and_chars)                                   | A one-time passcode field with a slot for each character.             |
| [Native select](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#native-select-nativeselect-nativeselectoption-nativeselectoptgroup-native_select_sizes)                                                                          | The browser's own select, styled like the other fields.               |
| [Select](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#select-select-selecttrigger-selectvalue-selectcontent-selectgroup-selectgrouplabel-selectitem-selectseparator-selectscrollupbutton-selectscrolldownbutton-select_sizes) | A select that opens a list of items below its trigger.                |
| [Checkbox](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#checkbox)                                                                                                                                                             | A box that is checked, unchecked or mixed.                            |
| [Label](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#label)                                                                                                                                                                   | The label of a control.                                               |
| [Radio group](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#radio-group-radiogroup-radiogroupitem)                                                                                                                             | A set of radio buttons, of which one is chosen.                       |
| [Slider](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#slider-slider)                                                                                                                                                          | A thumb on a track, for a number or a range.                          |
| [Switch](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#switch-switch-switch_sizes)                                                                                                                                             | An on and off switch.                                                 |
| [Field](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#field-field-fieldlabel-fielddescription-fielderror-fieldcontent-fieldtitle-fieldgroup-fieldset-fieldlegend-fieldseparator-field_orientations-field_legend_variants)      | Labels, descriptions and errors around the controls of a form.        |
| [Calendar](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#calendar-calendar-calendardaybutton)                                                                                                                                  | A month grid that picks a day or a range.                             |
| [Date field](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/inputs.md#date-field-datefield-parsedayorundefined-clampday)                                                                                                                  | A field for a day, which a calendar can pick.                         |

### [Overlays](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/overlays.md)

| Control                                                                                                                                                                                                                                                                                                                                                               | What it is                                                                    |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [Dialog](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/overlays.md#dialog-dialog-dialogtrigger-dialogcontent-dialogheader-dialogtitle-dialogdescription-dialogbody-dialogfooter-dialogclose-dialogportal-dialogoverlay)                                                                                                                           | A modal window with a title, a body and a footer.                             |
| [Alert dialog](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/overlays.md#alert-dialog-alertdialog-alertdialogtrigger-alertdialogcontent-alertdialogheader-alertdialogmedia-alertdialogtitle-alertdialogdescription-alertdialogbody-alertdialogfooter-alertdialogaction-alertdialogcancel-alertdialogportal-alertdialogoverlay-alert_dialog_sizes) | A modal that asks for an answer before the page goes on.                      |
| [Sheet](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/overlays.md#sheet-sheet-sheettrigger-sheetcontent-sheetheader-sheettitle-sheetdescription-sheetbody-sheetfooter-sheetclose-sheet_sides)                                                                                                                                                     | A panel that slides in from a side of the page.                               |
| [Drawer](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/overlays.md#drawer-drawer-drawertrigger-drawercontent-drawerheader-drawertitle-drawerdescription-drawerfooter-drawerclose-drawerswipehandle-drawerportal-draweroverlay)                                                                                                                    | A panel that opens from the bottom, or another side, and that a swipe closes. |
| [Popover](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/overlays.md#popover-popover-popovertrigger-popovercontent-popoverheader-popovertitle-popoverdescription)                                                                                                                                                                                  | A small panel that opens beside its trigger.                                  |
| [Hover card](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/overlays.md#hover-card-hovercard-hovercardtrigger-hovercardcontent)                                                                                                                                                                                                                    | A preview card that shows when the pointer rests on a link.                   |
| [Tooltip](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/overlays.md#tooltip-tooltipprovider-tooltip-tooltiptrigger-tooltipcontent)                                                                                                                                                                                                                | A short hint that shows when its trigger is hovered or focused.               |

### [Menus and commands](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/menus.md)

| Control                                                                                                                                                                                                                                                                                                                                                                                                                                  | What it is                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [Command](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/menus.md#command-command-commandinput-commandlist-commandempty-commandgroup-commandgrouplabel-commandcollection-commanditem-commandshortcut-commandseparator-commanddialog)                                                                                                                                                                                  | A searchable list of commands, also as a dialog.                  |
| [Combobox](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/menus.md#combobox-combobox-comboboxinput-comboboxcontent-comboboxlist-comboboxitem-comboboxempty-comboboxgroup-comboboxgrouplabel-comboboxcollection-comboboxseparator-comboboxtrigger-comboboxvalue-comboboxchips-comboboxchiplist-comboboxchip-comboboxchipsinput)                                                                                        | An input with a filtered list, for one value or several as chips. |
| [Dropdown menu](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/menus.md#dropdown-menu-dropdownmenu-dropdownmenutrigger-dropdownmenucontent-dropdownmenuitem-dropdownmenucheckboxitem-dropdownmenuradiogroup-dropdownmenuradioitem-dropdownmenugroup-dropdownmenulabel-dropdownmenuseparator-dropdownmenushortcut-dropdownmenusub-dropdownmenusubtrigger-dropdownmenusubcontent-dropdownmenuportal-menu_item_variants) | A menu that opens from a button.                                  |
| [Context menu](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/menus.md#context-menu-contextmenu-contextmenutrigger-contextmenucontent-contextmenuitem-contextmenucheckboxitem-contextmenuradiogroup-contextmenuradioitem-contextmenugroup-contextmenulabel-contextmenuseparator-contextmenushortcut-contextmenusub-contextmenusubtrigger-contextmenusubcontent-contextmenuportal)                                     | A menu that opens on a right click.                               |
| [Menubar](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/menus.md#menubar-menubar-menubarmenu-menubartrigger-menubarcontent-menubaritem-menubarcheckboxitem-menubarradiogroup-menubarradioitem-menubargroup-menubarlabel-menubarseparator-menubarshortcut-menubarsub-menubarsubtrigger-menubarsubcontent-menubarportal)                                                                                               | A bar of menus, as in a desktop app.                              |

### [Navigation](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/navigation.md)

| Control                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | What it is                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| [Navigation menu](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/navigation.md#navigation-menu-navigationmenu-navigationmenulist-navigationmenuitem-navigationmenutrigger-navigationmenucontent-navigationmenulink-navigationmenutriggerstyle)                                                                                                                                                                                                                                                                                                                                                                                | A bar of links with panels that open from its triggers.                      |
| [Tabs](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/navigation.md#tabs-tabs-tabslist-tabstrigger-tabscontent-tabslistvariants-tabs_list_variants-tabs_orientations)                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Tabs that switch between panels.                                             |
| [Breadcrumb](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/navigation.md#breadcrumb-breadcrumb-breadcrumblist-breadcrumbitem-breadcrumblink-breadcrumbpage-breadcrumbseparator-breadcrumbellipsis)                                                                                                                                                                                                                                                                                                                                                                                                                           | The path to the current page.                                                |
| [Pagination](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/navigation.md#pagination-pagination-paginationcontent-paginationitem-paginationlink-paginationprevious-paginationnext-paginationellipsis)                                                                                                                                                                                                                                                                                                                                                                                                                         | Links to the pages of a list.                                                |
| [Sidebar](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/navigation.md#sidebar-sidebarprovider-sidebar-sidebartrigger-sidebarrail-sidebarinset-sidebarinput-sidebarheader-sidebarfooter-sidebarseparator-sidebarcontent-sidebargroup-sidebargrouplabel-sidebargroupaction-sidebargroupcontent-sidebarmenu-sidebarmenuitem-sidebarmenubutton-sidebarmenuaction-sidebarmenubadge-sidebarmenuskeleton-sidebarmenusub-sidebarmenusubitem-sidebarmenusubbutton-usesidebar-sidebar_sides-sidebar_variants-sidebar_collapsibles-sidebar_states-sidebar_menu_button_variants-sidebar_menu_button_sizes-sidebar_menu_sub_button_sizes) | The app's sidebar, which collapses to icons and opens as a sheet on a phone. |

### [Layout and containers](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md)

| Control                                                                                                                                                                                                                                              | What it is                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| [Separator](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#separator)                                                                                                                                                   | A line between two parts.                                   |
| [AspectRatio](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#aspectratio)                                                                                                                                               | A box that keeps a ratio of width to height.                |
| [ScrollArea](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#scrollarea)                                                                                                                                                 | An area with scroll bars in the theme's look.               |
| [Resizable](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#resizable-resizablepanelgroup-resizablepanel-resizablehandle)                                                                                                | Panels whose borders the user drags.                        |
| [Collapsible](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#collapsible-collapsible-collapsibletrigger-collapsiblecontent)                                                                                             | A part that opens and closes.                               |
| [Accordion](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#accordion-accordion-accordionitem-accordiontrigger-accordioncontent)                                                                                         | Sections of which one or several are open.                  |
| [Card](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#card-card-cardheader-cardtitle-carddescription-cardaction-cardcontent-cardfooter-card_sizes)                                                                      | A box with a header, content and a footer.                  |
| [Carousel](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#carousel-carousel-carouselcontent-carouselitem-carouselprevious-carouselnext-usecarousel-carousel_orientations)                                               | Slides that move sideways or up and down.                   |
| [Item](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#item-item-itemmedia-itemcontent-itemtitle-itemdescription-itemactions-itemheader-itemfooter-itemgroup-itemseparator-item_variants-item_sizes-item_media_variants) | A row with a media, a title, a description and actions.     |
| [Empty](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#empty-empty-emptyheader-emptymedia-emptytitle-emptydescription-emptycontent-empty_media_variants)                                                                | The state of a page that has nothing to show yet.           |
| [FadingScroll](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/layout.md#fadingscroll)                                                                                                                                             | A scrolling box whose edges fade out where more content is. |

### [Feedback and display](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md)

| Control                                                                                                                                                                                                                                               | What it is                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| [Kbd](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#kbd-kbd-kbdgroup)                                                                                                                                                 | A key cap for a keyboard shortcut.                     |
| [Badge](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#badge-badge-badgevariants-badge_variants)                                                                                                                       | A small label in several looks.                        |
| [Skeleton](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#skeleton)                                                                                                                                                    | A placeholder for content that loads.                  |
| [Spinner](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#spinner)                                                                                                                                                      | A spinning indicator for a wait.                       |
| [Alert](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#alert-alert-alerttitle-alertdescription-alertaction-alert_variants)                                                                                             | A message box, default or destructive.                 |
| [Toast](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#toast-toaster-createtoastmanager-usetoastmanager-toastprovider-toastportal-toastviewport-toast-toastcontent-toasttitle-toastdescription-toastaction-toastclose) | Notifications that stack in a corner of the page.      |
| [Progress](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#progress-progress-progresslabel-progressvalue-progresstrack-progressindicator)                                                                               | A bar for how far a task has come.                     |
| [Avatar](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#avatar-avatar-avatarimage-avatarfallback-avatarbadge-avatargroup-avatargroupcount-avatar_sizes)                                                                | A picture or initials for a user, alone or in a group. |
| [Heading](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/feedback.md#heading)                                                                                                                                                      | A small heading with a count or value beside it.       |

### [Chat](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md)

| Control                                                                                                                                                                                                                                                                                                                                                                                                                     | What it is                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| [Message](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md#message-message-messagegroup-messageavatar-messagecontent-messageheader-messagefooter-message_aligns)                                                                                                                                                                                                                                   | A message of a conversation with an avatar, a header and a footer. |
| [Bubble](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md#bubble-bubble-bubblecontent-bubblereactions-bubblegroup-bubble_variants-bubble_aligns-bubble_reactions_sides-bubble_reactions_aligns)                                                                                                                                                                                                    | The bubble around a message's content, with reactions.             |
| [Attachment](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md#attachment-attachment-attachmentmedia-attachmentcontent-attachmenttitle-attachmentdescription-attachmentactions-attachmentaction-attachmenttrigger-attachmentgroup-attachment_states-attachment_sizes-attachment_orientations-attachment_media_variants)                                                                             | A file or other attachment of a message, in several states.        |
| [Marker](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md#marker-marker-markericon-markercontent-markervariants-marker_variants)                                                                                                                                                                                                                                                                   | A line or label between messages, such as a date.                  |
| [Trace](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md#trace-trace-traceline-traceicon-tracetitle-tracedescription-tracecollapsible-tracecollapsibletrigger-tracecollapsiblecontent-trace_statuses)                                                                                                                                                                                              | The steps of a task that an assistant ran, with their statuses.    |
| [Code block](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md#code-block-codeblock-codeblockheader-codeblocktitle-codeblockactions-codeblockcopybutton-codeblockcontent-codeblockline-codeblockfooter-usehighlightedcode-code_block_variants-code_block_sizes-code_block_line_variants)                                                                                                            | Highlighted code with a header, line numbers and a copy button.    |
| [Message scroller](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md#message-scroller-messagescrollerprovider-messagescroller-messagescrollerviewport-messagescrollercontent-messagescrolleritem-messagescrollerbutton-usemessagescroller-usemessagescrollerscrollable-usemessagescrollervisibility-message_scroller_button_directions)                                                             | A scrolling list of messages that follows new ones.                |
| [Questionnaire](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/chat.md#questionnaire-questionnaire-questionnaireprogress-questionnaireitem-questionnairetitle-questionnairedescription-questionnairechoices-questionnairechoice-questionnairechoicedescription-questionnaireinput-questionnaireerror-questionnaireactions-questionnaireprevious-questionnaireskip-questionnairenext-questionnairesubmit) | Questions with choices that the user answers one by one.           |

### [Data and tables](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/data.md)

| Control                                                                                                                                                                                          | What it is                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| [Chart](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/data.md#chart-chartcontainer-charttooltip-charttooltipcontent-chartlegend-chartlegendcontent-chart_tooltip_indicators) | Colors, a tooltip and a legend for Recharts charts.        |
| [Table](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/data.md#table-table-tableheader-tablebody-tablefooter-tablerow-tablehead-tablecell-tablecaption)                       | A table with a header, a body, a footer and a caption.     |
| [Sortable head](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/data.md#sortable-head-sortablehead-sort_directions)                                                            | A column head that shows and changes the sort.             |
| [VirtualList](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/data.md#virtuallist)                                                                                             | A list of 100,000 rows that renders only the visible ones. |

### [Utilities](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/utilities.md)

| Control                                                                                                                              | What it is                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| [cn](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/utilities.md#cn)                                              | Joins class names and drops the Tailwind classes that a later one overrides.       |
| [useIsMobile](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/utilities.md#useismobile)                            | A hook for whether the screen is narrower than 768 px.                             |
| [Direction](https://github.com/mrzli-jslib/controls/blob/master/docs/controls/utilities.md#direction-directionprovider-usedirection) | The reading direction, left to right or right to left, for the controls inside it. |

## License

MIT. See [LICENSE](https://github.com/mrzli-jslib/controls/blob/master/LICENSE).
