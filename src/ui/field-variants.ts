/**
 * How a `Field` lays out its label, control and description: in a column
 * (`'vertical'`), in a row (`'horizontal'`), or in a column that becomes a row
 * once the `FieldGroup` around it is wide enough (`'responsive'`).
 *
 * @example
 * FIELD_ORIENTATIONS.map((orientation) => <Field key={orientation} orientation={orientation} />);
 */
export const FIELD_ORIENTATIONS = ['vertical', 'horizontal', 'responsive'] as const;

/**
 * An orientation of a field, one of `FIELD_ORIENTATIONS`.
 *
 * @example
 * const orientation: FieldOrientation = 'horizontal';
 */
export type FieldOrientation = (typeof FIELD_ORIENTATIONS)[number];

/**
 * The looks of a `FieldLegend`: the heading of a set (`'legend'`), or as small
 * as a label (`'label'`).
 *
 * @example
 * FIELD_LEGEND_VARIANTS.map((variant) => <FieldLegend key={variant} variant={variant}>{variant}</FieldLegend>);
 */
export const FIELD_LEGEND_VARIANTS = ['legend', 'label'] as const;

/**
 * A look of a field legend, one of `FIELD_LEGEND_VARIANTS`.
 *
 * @example
 * const variant: FieldLegendVariant = 'label';
 */
export type FieldLegendVariant = (typeof FIELD_LEGEND_VARIANTS)[number];
