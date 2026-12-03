/**
 * The directions of a `ButtonGroup`: its parts side by side (`'horizontal'`)
 * or one above another (`'vertical'`).
 *
 * @example
 * BUTTON_GROUP_ORIENTATIONS.map((orientation) => <ButtonGroup key={orientation} orientation={orientation} />);
 */
export const BUTTON_GROUP_ORIENTATIONS = ['horizontal', 'vertical'] as const;

/**
 * A direction of a button group, one of `BUTTON_GROUP_ORIENTATIONS`.
 *
 * @example
 * const orientation: ButtonGroupOrientation = 'vertical';
 */
export type ButtonGroupOrientation = (typeof BUTTON_GROUP_ORIENTATIONS)[number];
