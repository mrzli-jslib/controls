import { formatValue } from '@mrzli-jslib/inspect';
import type { ComponentType, ReactNode } from 'react';

// The configuration of a ChartContainer's series, from shadcn's chart
// (base-mira), fetched 2026-12-05. It is in a file of its own, since a
// component file exports only components and its helpers have cases of their
// own.

/**
 * How a `ChartContainer` names and colors one series or category of its data:
 * the label its tooltip and legend show, an icon they show in place of the
 * color, and the color, which the chart's parts read as `var(--color-<key>)`.
 *
 * @example
 * const entry: ChartConfigEntry = { label: 'Apples', color: 'var(--chart-1)' };
 */
export interface ChartConfigEntry {
  /** The name that the tooltip and the legend show. */
  readonly label?: ReactNode;
  /** An icon that the tooltip and the legend show in place of the color. */
  readonly icon?: ComponentType;
  /** A CSS color, such as `'var(--chart-1)'`, set as `--color-<key>`. */
  readonly color?: string;
}

/**
 * The series and categories of a `ChartContainer`'s data, by the key that
 * names them, such as a series' `dataKey`. A key with a `color` takes only
 * letters, digits, `_` and `-`, as it names a CSS variable.
 *
 * @example
 * const config: ChartConfig = {
 *   apples: { label: 'Apples', color: 'var(--chart-1)' },
 *   pears: { label: 'Pears', color: 'var(--chart-2)' },
 * };
 */
export type ChartConfig = Readonly<Record<string, ChartConfigEntry>>;

// The keys that can name a CSS variable without escaping.
const COLOR_KEY_PATTERN = /^[\w-]+$/u;

// Checks a chart's configuration, which the container reads to set its color
// variables and its parts read to name the series.
export function checkChartConfig(config: unknown): asserts config is ChartConfig {
  if (typeof config !== 'object' || config === null || Array.isArray(config)) {
    throw new Error(`'config' must be an object, got ${formatValue(config)}`);
  }
  for (const [key, entry] of Object.entries(config)) {
    if (typeof entry !== 'object' || entry === null) {
      throw new Error(`'config.${key}' must be an object, got ${formatValue(entry)}`);
    }
    const color: unknown = 'color' in entry ? entry.color : undefined;
    if (color !== undefined && typeof color !== 'string') {
      throw new Error(`'config.${key}.color' must be a string, got ${formatValue(color)}`);
    }
    if (color !== undefined && !COLOR_KEY_PATTERN.test(key)) {
      throw new Error(
        `'config' must have keys of letters, digits, '_' and '-' where it has a color, got ${formatValue(key)}`,
      );
    }
  }
}

// The CSS variables of a chart's colors, --color-<key> for each entry with a
// color.
export function chartColorVariables(config: ChartConfig): Readonly<Record<string, string>> {
  return Object.fromEntries(
    Object.entries(config).flatMap(([key, entry]) =>
      entry.color === undefined ? [] : [[`--color-${key}`, entry.color]],
    ),
  );
}

// The entry of a chart's configuration for an item of its tooltip or legend.
// The item's own value at `key`, or its data row's, names the entry when it is
// a string, such as a pie's category; otherwise `key` names it, such as a
// series' dataKey.
export function chartConfigEntryOf(
  config: ChartConfig,
  item: unknown,
  key: string,
): ChartConfigEntry | undefined {
  const name = stringAt(item, key) ?? stringAt(rowOf(item), key) ?? key;
  return chartConfigEntry(config, name) ?? chartConfigEntry(config, key);
}

// The entry of a chart's configuration under a key, undefined when the
// configuration has none of its own, such as for 'toString'.
export function chartConfigEntry(config: ChartConfig, key: string): ChartConfigEntry | undefined {
  return Object.hasOwn(config, key) ? config[key] : undefined;
}

// The data row of a tooltip's or legend's item, its payload.
function rowOf(item: unknown): unknown {
  return typeof item === 'object' && item !== null && 'payload' in item ? item.payload : undefined;
}

// The string at a key of a value, undefined when there is none.
function stringAt(value: unknown, key: string): string | undefined {
  if (typeof value !== 'object' || value === null || !(key in value)) {
    return undefined;
  }
  const found: unknown = Reflect.get(value, key);
  return typeof found === 'string' ? found : undefined;
}
