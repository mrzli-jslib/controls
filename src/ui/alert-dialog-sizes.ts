/**
 * The sizes of an `AlertDialogContent`: at most 320 px wide, and 384 px on a
 * screen at least 640 px wide, where its header is aligned to the start, beside
 * its media (`'default'`), or at most 256 px wide, with its header centered and
 * its footer's buttons side by side (`'sm'`).
 *
 * @example
 * ALERT_DIALOG_SIZES.map((size) => <AlertDialogContent key={size} size={size} />);
 */
export const ALERT_DIALOG_SIZES = ['default', 'sm'] as const;

/**
 * A size of an alert dialog, one of `ALERT_DIALOG_SIZES`.
 *
 * @example
 * const size: AlertDialogSize = 'sm';
 */
export type AlertDialogSize = (typeof ALERT_DIALOG_SIZES)[number];
