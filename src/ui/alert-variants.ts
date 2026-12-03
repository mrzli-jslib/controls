/**
 * The looks of an `Alert`: on the card color (`'default'`), or with the
 * destructive color for its text and icon.
 *
 * @example
 * ALERT_VARIANTS.map((variant) => <Alert key={variant} variant={variant}>{variant}</Alert>);
 */
export const ALERT_VARIANTS = ['default', 'destructive'] as const;

/**
 * A look of an alert, one of `ALERT_VARIANTS`.
 *
 * @example
 * const variant: AlertVariant = 'destructive';
 */
export type AlertVariant = (typeof ALERT_VARIANTS)[number];
