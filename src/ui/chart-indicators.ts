/**
 * The marks beside each value of a `ChartTooltipContent`, in the value's
 * color: a square (`'dot'`), a bar as tall as the row (`'line'`), or a dashed
 * line (`'dashed'`).
 *
 * @example
 * CHART_TOOLTIP_INDICATORS.map((indicator) => <ChartTooltipContent key={indicator} indicator={indicator} />);
 */
export const CHART_TOOLTIP_INDICATORS = ['dot', 'line', 'dashed'] as const;

/**
 * A mark of a tooltip's values, one of `CHART_TOOLTIP_INDICATORS`.
 *
 * @example
 * const indicator: ChartTooltipIndicator = 'line';
 */
export type ChartTooltipIndicator = (typeof CHART_TOOLTIP_INDICATORS)[number];
