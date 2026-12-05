import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  type ReactNode,
  useContext,
  useMemo,
} from 'react';
import {
  type DefaultTooltipContentProps,
  Legend,
  type LegendPayload,
  type RechartsTheme,
  RechartsThemeProvider,
  ResponsiveContainer,
  Tooltip,
  type TooltipPayloadEntry,
  type VerticalAlignmentType,
} from 'recharts';

import { cn } from '../cn';
import {
  type ChartConfig,
  chartColorVariables,
  chartConfigEntry,
  chartConfigEntryOf,
  checkChartConfig,
} from './chart-config';
import type { ChartTooltipIndicator } from './chart-indicators';

// Adapted from shadcn's chart (base-mira), fetched 2026-12-05, on recharts.
// The chart's colors, of its grid, axes, cursor, reference lines and bar
// backgrounds, and its series' colors when they set none, come from the
// theme's variables through recharts' documented theme
// (RechartsThemeProvider), where shadcn's are child selectors on recharts'
// class names and default colors, which recharts doesn't document. A series'
// color from the config is an inline CSS variable on the container, where
// shadcn's writes a <style> element, and the config takes a color that
// follows the theme, such as var(--chart-1), in place of shadcn's pair of
// light and dark colors, which needs that element. So the library has no
// ChartStyle. The tooltip's padding is 4 px above and below and 8 px at its
// sides, where shadcn's are 6 px and 10 px, the legend's gap is 12 px and its
// space beside the chart 8 px, where shadcn's are 16 px and 12 px, and the
// marks' corners follow the theme's radius, where shadcn's are rounded-[2px].
// The classes of an icon from the config are in :where(), so that the icon's
// own class wins. A formatter takes the tooltip's items as its last argument,
// as recharts' type says, where shadcn's passes the item's data row.

// The size that the chart has before its container has measured its box,
// shadcn's.
const INITIAL_DIMENSION = { width: 320, height: 200 } as const;

// The colors of the series that set none: a series takes the color at the
// place of its dataKey among all the chart's dataKeys in sorted order, and the
// colors repeat after the fifth.
const SERIES_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
] as const;

// The chart's colors, from the theme's variables, so that they follow the
// dark theme too.
const CHART_THEME: RechartsTheme = {
  typography: { color: 'var(--muted-foreground)' },
  graphicalItems: SERIES_COLORS.map((color) => ({ fill: color, stroke: color })),
  pageBackground: 'var(--background)',
  grid: { stroke: 'color-mix(in oklch, var(--border) 50%, transparent)', fill: 'none' },
  axis: { stroke: 'var(--border)' },
  reference: { stroke: 'var(--border)', fill: 'var(--muted)' },
  cursor: { stroke: 'var(--border)', fill: 'var(--muted)' },
  barBackground: { fill: 'var(--muted)' },
  brush: { fill: 'var(--muted)', stroke: 'var(--muted-foreground)' },
  errorBar: { stroke: 'var(--muted-foreground)' },
  tooltip: {
    contentStyle: {
      margin: 0,
      padding: '4px 8px',
      color: 'var(--foreground)',
      backgroundColor: 'var(--background)',
      border: '1px solid var(--border)',
      whiteSpace: 'nowrap',
    },
  },
};

interface ChartContextValue {
  readonly config: ChartConfig;
}

// The configuration of the ChartContainer around a part, undefined outside
// one.
const ChartContext = createContext<ChartContextValue | undefined>(undefined);

function useChart(): ChartContextValue {
  const context = useContext(ChartContext);
  if (context === undefined) {
    throw new Error('useChart must be used within a ChartContainer');
  }
  return context;
}

/**
 * The props of `ChartContainer`: a `<div>`'s, the configuration of the
 * series, the chart, and its size before the container has measured its box.
 *
 * @example
 * const props: ChartContainerProps = { config: { apples: { color: 'var(--chart-1)' } }, children: chart };
 */
export interface ChartContainerProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The names, icons and colors of the series, by their keys. */
  readonly config: ChartConfig;
  /** One recharts chart, such as a `BarChart`, which fills the container. */
  readonly children: ReactNode;
  /** The chart's size before the container has measured its box, 320 by 200 px when left out. */
  readonly initialDimension?: { readonly width: number; readonly height: number };
}

/**
 * A box for a recharts chart, which fills it, 16 by 9 unless a class gives
 * it another aspect ratio, or `aspect-auto` and a size. It sets the color of
 * each series of `config` as the CSS variable `--color-<key>`, for the chart's
 * series to use, such as
 * `fill='var(--color-apples)'`, and gives the chart's grid, axes, cursor and
 * series that set no color the theme's colors, which follow the dark theme.
 * Its `ChartTooltipContent` and `ChartLegendContent` show the series' labels
 * from `config`.
 *
 * @param props The container's props.
 * @returns The container.
 * @throws {Error} When `config` is not an object of objects, an entry's
 * `color` is not a string, or a key with a color has other characters than
 * letters, digits, `_` and `-`.
 *
 * @example
 * <ChartContainer config={{ apples: { label: 'Apples', color: 'var(--chart-1)' } }} className='aspect-auto h-48 w-full'>
 *   <BarChart data={data}>
 *     <XAxis dataKey='month' />
 *     <ChartTooltip content={<ChartTooltipContent />} />
 *     <Bar dataKey='apples' fill='var(--color-apples)' />
 *   </BarChart>
 * </ChartContainer>
 */
export function ChartContainer({
  className,
  style,
  children,
  config,
  initialDimension = INITIAL_DIMENSION,
  ...props
}: ChartContainerProps): ReactNode {
  checkChartConfig(config);
  const context = useMemo<ChartContextValue>(() => ({ config }), [config]);
  return (
    <ChartContext.Provider value={context}>
      <div
        data-slot='chart'
        className={cn('flex aspect-video justify-center text-xs', className)}
        style={{ ...chartColorVariables(config), ...style }}
        {...props}
      >
        <RechartsThemeProvider value={CHART_THEME}>
          <ResponsiveContainer initialDimension={initialDimension}>{children}</ResponsiveContainer>
        </RechartsThemeProvider>
      </div>
    </ChartContext.Provider>
  );
}

/**
 * The tooltip of a chart, recharts' `Tooltip`, for a `ChartTooltipContent`
 * in its `content`.
 *
 * @example
 * <ChartTooltip content={<ChartTooltipContent />} />
 */
export const ChartTooltip: typeof Tooltip = Tooltip;

/**
 * The props of `ChartTooltipContent`: those that recharts' `Tooltip` gives
 * its content, and how it shows them.
 *
 * @example
 * const props: ChartTooltipContentProps = { indicator: 'line', hideLabel: true };
 */
export interface ChartTooltipContentProps {
  /** Whether the tooltip shows, which the `Tooltip` gives. */
  readonly active?: boolean;
  /** The values under the pointer, which the `Tooltip` gives. */
  readonly payload?: readonly TooltipPayloadEntry[];
  /** The label of the values, such as the category, which the `Tooltip` gives. */
  readonly label?: ReactNode;
  /** Formats the label, given the label and the values. */
  readonly labelFormatter?: DefaultTooltipContentProps['labelFormatter'];
  /** The classes of the label. */
  readonly labelClassName?: string;
  /** Shows a value in place of its mark, name and value. */
  readonly formatter?: DefaultTooltipContentProps['formatter'];
  /** The color of every mark, in place of each value's own. */
  readonly color?: string;
  /** The mark beside each value, `'dot'` when left out. */
  readonly indicator?: ChartTooltipIndicator;
  /** Whether the label is hidden, `false` when left out. */
  readonly hideLabel?: boolean;
  /** Whether the marks are hidden, `false` when left out. */
  readonly hideIndicator?: boolean;
  /** The key of a value whose text names its entry in the config, its series' name when left out. */
  readonly nameKey?: string;
  /** The key of a value whose text names the label's entry in the config. */
  readonly labelKey?: string;
  /** The classes of the tooltip's box. */
  readonly className?: string;
}

// The classes of a value's mark for each indicator.
const INDICATOR_CLASSES = {
  dot: 'size-2.5',
  line: 'w-1',
  dashed: 'w-0 border-[1.5px] border-dashed',
} as const satisfies Record<ChartTooltipIndicator, string>;

/**
 * The content of a `ChartTooltip`: the label of the values under the pointer,
 * and each value with a mark in its color and its series' label from the
 * container's `config`. It must be inside a `ChartContainer`.
 *
 * @param props The tooltip's props, which recharts' `Tooltip` gives, and
 * those that choose what it shows.
 * @returns The content, or nothing while the tooltip doesn't show.
 * @throws {Error} When no `ChartContainer` is around it.
 *
 * @example
 * <ChartTooltip content={<ChartTooltipContent indicator='line' />} />
 */
export function ChartTooltipContent({
  active = false,
  payload,
  className,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: ChartTooltipContentProps): ReactNode {
  const { config } = useChart();
  if (!active || payload === undefined || payload.length === 0) {
    return undefined;
  }
  const tooltipLabel = hideLabel
    ? undefined
    : tooltipLabelOf({ config, payload, label, labelKey, labelFormatter, labelClassName });
  const nestLabel = payload.length === 1 && indicator !== 'dot';
  return (
    <div
      className={cn(
        'grid min-w-32 items-start gap-1.5 rounded-lg border border-border/50 bg-background px-2 py-1 text-xs/relaxed shadow-xl',
        className,
      )}
    >
      {nestLabel ? undefined : tooltipLabel}
      <div className='grid gap-1.5'>
        {payload
          .filter((item) => item.type !== 'none')
          .map((item, index) => {
            const key = String(nameKey ?? item.name ?? item.dataKey ?? 'value');
            const itemConfig = chartConfigEntryOf(config, item, key);
            const indicatorColor: unknown = color ?? item.payload?.fill ?? item.color;
            const Icon = itemConfig?.icon;
            return (
              <div
                key={index}
                className={cn(
                  'flex w-full flex-wrap items-stretch gap-2 [:where(&>svg)]:size-2.5 [:where(&>svg)]:text-muted-foreground',
                  indicator === 'dot' && 'items-center',
                )}
              >
                {formatter !== undefined && item.value !== undefined && item.name !== undefined ? (
                  formatter(item.value, item.name, item, index, payload)
                ) : (
                  <>
                    {Icon === undefined ? (
                      hideIndicator ? undefined : (
                        <div
                          className={cn(
                            'shrink-0 rounded-xs',
                            INDICATOR_CLASSES[indicator],
                            nestLabel && indicator === 'dashed' && 'my-0.5',
                          )}
                          style={indicatorStyle(
                            indicator,
                            typeof indicatorColor === 'string' ? indicatorColor : undefined,
                          )}
                        />
                      )
                    ) : (
                      <Icon />
                    )}
                    <div
                      className={cn(
                        'flex flex-1 justify-between leading-none',
                        nestLabel ? 'items-end' : 'items-center',
                      )}
                    >
                      <div className='grid gap-1.5'>
                        {nestLabel ? tooltipLabel : undefined}
                        <span className='text-muted-foreground'>
                          {itemConfig?.label ?? item.name}
                        </span>
                      </div>
                      {item.value === undefined ? undefined : (
                        <span className='font-mono font-medium text-foreground tabular-nums'>
                          {typeof item.value === 'number'
                            ? item.value.toLocaleString()
                            : String(item.value)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            );
          })}
      </div>
    </div>
  );
}

// The colors of a value's mark: its border and its fill, or only its border
// for a dashed line.
function indicatorStyle(
  indicator: ChartTooltipIndicator,
  color: string | undefined,
): CSSProperties {
  return indicator === 'dashed'
    ? { borderColor: color }
    : { borderColor: color, backgroundColor: color };
}

interface TooltipLabelInput {
  readonly config: ChartConfig;
  readonly payload: readonly TooltipPayloadEntry[];
  readonly label: ReactNode;
  readonly labelKey: string | undefined;
  readonly labelFormatter: DefaultTooltipContentProps['labelFormatter'];
  readonly labelClassName: string | undefined;
}

// The label of a tooltip: the label's entry in the config, the label itself,
// or the first value's entry, formatted by the labelFormatter when given.
function tooltipLabelOf({
  config,
  payload,
  label,
  labelKey,
  labelFormatter,
  labelClassName,
}: TooltipLabelInput): ReactNode {
  const [item] = payload;
  const key = String(labelKey ?? item?.dataKey ?? item?.name ?? 'value');
  const value =
    labelKey === undefined && typeof label === 'string'
      ? (chartConfigEntry(config, label)?.label ?? label)
      : chartConfigEntryOf(config, item, key)?.label;
  if (labelFormatter !== undefined) {
    return (
      <div className={cn('font-medium', labelClassName)}>{labelFormatter(value, payload)}</div>
    );
  }
  if (value === undefined || value === null || value === '' || value === false) {
    return undefined;
  }
  return <div className={cn('font-medium', labelClassName)}>{value}</div>;
}

/**
 * The legend of a chart, recharts' `Legend`, for a `ChartLegendContent` in
 * its `content`.
 *
 * @example
 * <ChartLegend content={<ChartLegendContent />} />
 */
export const ChartLegend: typeof Legend = Legend;

/**
 * The props of `ChartLegendContent`: those that recharts' `Legend` gives its
 * content, and how it shows them.
 *
 * @example
 * const props: ChartLegendContentProps = { hideIcon: true };
 */
export interface ChartLegendContentProps {
  /** The series, which the `Legend` gives. */
  readonly payload?: readonly LegendPayload[];
  /** Where the legend stands, which the `Legend` gives, `'bottom'` when left out. */
  readonly verticalAlign?: VerticalAlignmentType;
  /** Whether the icons from the config are hidden for the color, `false` when left out. */
  readonly hideIcon?: boolean;
  /** The key of a series whose text names its entry in the config, its `dataKey` when left out. */
  readonly nameKey?: string;
  /** The classes of the legend's row. */
  readonly className?: string;
}

/**
 * The content of a `ChartLegend`: a row of the series, each with a square in
 * its color, or its icon from the container's `config`, and its label from
 * the config. It must be inside a `ChartContainer`.
 *
 * @param props The legend's props, which recharts' `Legend` gives, and
 * those that choose what it shows.
 * @returns The content, or nothing without series.
 * @throws {Error} When no `ChartContainer` is around it.
 *
 * @example
 * <ChartLegend content={<ChartLegendContent />} />
 */
export function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = 'bottom',
  nameKey,
}: ChartLegendContentProps): ReactNode {
  const { config } = useChart();
  if (payload === undefined || payload.length === 0) {
    return undefined;
  }
  return (
    <div
      className={cn(
        'flex items-center justify-center gap-3',
        verticalAlign === 'top' ? 'pb-2' : 'pt-2',
        className,
      )}
    >
      {payload
        .filter((item) => item.type !== 'none')
        .map((item, index) => {
          const key = String(nameKey ?? item.dataKey ?? 'value');
          const itemConfig = chartConfigEntryOf(config, item, key);
          const Icon = itemConfig?.icon;
          return (
            <div
              key={index}
              className='flex items-center gap-1.5 [:where(&>svg)]:size-3 [:where(&>svg)]:text-muted-foreground'
            >
              {Icon === undefined || hideIcon ? (
                <div
                  className='size-2 shrink-0 rounded-xs'
                  style={{ backgroundColor: item.color }}
                />
              ) : (
                <Icon />
              )}
              {itemConfig?.label}
            </div>
          );
        })}
    </div>
  );
}
