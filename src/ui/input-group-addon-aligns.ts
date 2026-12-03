/**
 * Where an `InputGroupAddon` stands in its `InputGroup`: on the line of the
 * input, before it (`'inline-start'`) or after it (`'inline-end'`), or above
 * (`'block-start'`) or below (`'block-end'`) it, which makes the group taller
 * and its parts a column.
 *
 * @example
 * INPUT_GROUP_ADDON_ALIGNS.map((align) => <InputGroupAddon key={align} align={align}>{align}</InputGroupAddon>);
 */
export const INPUT_GROUP_ADDON_ALIGNS = [
  'inline-start',
  'inline-end',
  'block-start',
  'block-end',
] as const;

/**
 * A place of an addon, one of `INPUT_GROUP_ADDON_ALIGNS`.
 *
 * @example
 * const align: InputGroupAlign = 'inline-end';
 */
export type InputGroupAlign = (typeof INPUT_GROUP_ADDON_ALIGNS)[number];
