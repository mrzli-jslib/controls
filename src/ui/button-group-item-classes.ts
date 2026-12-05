// The classes by which a control that can sit in a ButtonGroup takes the
// corners and the borders that the group gives it. The group sets the
// variables on its direct children: 0px on a corner that it squares and on a
// border that a child shares with the one before it. Elsewhere they have no
// value, as theme.css registers them without inheritance, so each class falls
// back to the control's own corner or border. They are plain classes of the
// control, so a caller's class for the same corner or border replaces them
// through the control's own merge. docs/conventions/library.md has the
// contract.
//
// A corner falls back to the value that theme.css gives Tailwind's radius,
// written out, as Tailwind's own rounded-md has it, so that it follows a
// --radius set on any ancestor: var(--radius-md) holds the value worked out at
// the root.

/** The corners of a control whose own corners are `rounded-md`. */
export const BUTTON_GROUP_ITEM_RADIUS_MD =
  'rounded-tl-[var(--button-group-radius-tl,calc(var(--radius)*0.8))] rounded-tr-[var(--button-group-radius-tr,calc(var(--radius)*0.8))] rounded-br-[var(--button-group-radius-br,calc(var(--radius)*0.8))] rounded-bl-[var(--button-group-radius-bl,calc(var(--radius)*0.8))]';

/** The corners of a control whose own corners are `rounded-sm`. */
export const BUTTON_GROUP_ITEM_RADIUS_SM =
  'rounded-tl-[var(--button-group-radius-tl,calc(var(--radius)*0.6))] rounded-tr-[var(--button-group-radius-tr,calc(var(--radius)*0.6))] rounded-br-[var(--button-group-radius-br,calc(var(--radius)*0.6))] rounded-bl-[var(--button-group-radius-bl,calc(var(--radius)*0.6))]';

/**
 * The left and top borders of a control whose own border is `border`, 1 px.
 * They come after its `border` class, which would replace them in a merge.
 */
export const BUTTON_GROUP_ITEM_BORDER =
  'border-t-[length:var(--button-group-border-t,1px)] border-l-[length:var(--button-group-border-l,1px)]';
