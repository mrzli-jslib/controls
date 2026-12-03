import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group';
import { formatValue } from '@mrzli-jslib/inspect';
import { createContext, type CSSProperties, type ReactNode, useContext, useMemo } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';
import { type ToggleSize, type ToggleVariant, toggleVariants } from './toggle-variants';

// Adapted from shadcn's toggle group (base-mira), fetched 2026-12-03. It
// matches its orientation with Base UI's documented data-orientation
// attribute, where shadcn's classes use data-horizontal and data-vertical, and
// passes its orientation on to Base UI's group, which shadcn's does not. An
// item outside a group takes its own look and size, which shadcn's ignores
// there, since its context's default look and size win over the item's.

interface ToggleGroupContextValue {
  readonly variant: ToggleVariant | undefined;
  readonly size: ToggleSize | undefined;
  readonly spacing: number;
}

const DEFAULT_SPACING = 2;

// An item outside a group is a plain toggle, with its own look and size.
const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  variant: undefined,
  size: undefined,
  spacing: DEFAULT_SPACING,
});

/**
 * The props of `ToggleGroup`: Base UI's toggle group's, with the look and the
 * size of its items and the space between them.
 *
 * @template TValue The type of the items' values.
 *
 * @example
 * const props: ToggleGroupProps = { variant: 'outline', spacing: 0, multiple: true };
 */
export interface ToggleGroupProps<TValue extends string = string> extends StyledProps<
  ToggleGroupPrimitive.Props<TValue>
> {
  /** The look of every item, over the item's own. Each item has its own when left out. */
  readonly variant?: ToggleVariant;
  /** The size of every item, over the item's own. Each item has its own when left out. */
  readonly size?: ToggleSize;
  /**
   * The space between the items, in units of 4 px, `2` when left out. With `0`
   * the items join into one bar, whose ends are rounded.
   */
  readonly spacing?: number;
}

/**
 * A group of toggles, Base UI's: an element with the group role, whose
 * `ToggleGroupItem`s the arrow keys move between, and of which one is pressed,
 * or any number with `multiple`. Its value is the array of the `value`s of the
 * pressed items. Its `variant` and `size` apply to every item, over the item's
 * own. It is named by `aria-label`.
 *
 * @template TValue The type of the items' values.
 * @param props The group's props: Base UI's toggle group's, such as `value`,
 * `defaultValue`, `onValueChange`, `multiple` and `orientation`.
 * @returns The group.
 * @throws {Error} When `spacing` is not a non-negative, finite number. Its
 * items throw when `variant` is not one of `TOGGLE_VARIANTS`, or `size` not
 * one of `TOGGLE_SIZES`.
 *
 * @example
 * <ToggleGroup aria-label='Text style' multiple variant='outline' spacing={0}>
 *   <ToggleGroupItem value='bold' aria-label='Bold'><Bold /></ToggleGroupItem>
 *   <ToggleGroupItem value='italic' aria-label='Italic'><Italic /></ToggleGroupItem>
 * </ToggleGroup>
 */
export function ToggleGroup<TValue extends string = string>({
  className,
  style,
  variant,
  size,
  spacing = DEFAULT_SPACING,
  children,
  ...props
}: ToggleGroupProps<TValue>): ReactNode {
  if (typeof spacing !== 'number' || !Number.isFinite(spacing) || spacing < 0) {
    throw new Error(`'spacing' must be a non-negative, finite number, got ${formatValue(spacing)}`);
  }
  const context = useMemo(() => ({ variant, size, spacing }), [variant, size, spacing]);
  return (
    <ToggleGroupPrimitive
      data-slot='toggle-group'
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      style={withGap(style, spacing)}
      className={cn(
        'group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-md data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch data-[size=sm]:rounded-sm',
        className,
      )}
      {...props}
    >
      <ToggleGroupContext.Provider value={context}>{children}</ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

/**
 * The props of `ToggleGroupItem`: Base UI's toggle's, with the look and the
 * size that the item has when its group gives none.
 *
 * @template TValue The type of the item's value.
 *
 * @example
 * const props: ToggleGroupItemProps = { value: 'bold', variant: 'outline', size: 'sm' };
 */
export interface ToggleGroupItemProps<TValue extends string = string> extends StyledProps<
  TogglePrimitive.Props<TValue>
> {
  /** The look when the group gives none, `'default'` when left out. */
  readonly variant?: ToggleVariant;
  /** The size when the group gives none, `'default'` when left out. */
  readonly size?: ToggleSize;
}

/**
 * A toggle of a `ToggleGroup`, Base UI's toggle, with the group's look and
 * size, or its own where the group gives none. Its `value` says what it adds
 * to the group's value while it is pressed. It is named by its content, or by
 * `aria-label`.
 *
 * @template TValue The type of the item's value.
 * @param props The item's props: Base UI's toggle's, such as `value`, with
 * its own look and size.
 * @returns The item.
 * @throws {Error} When its look, the group's or its own, is not one of
 * `TOGGLE_VARIANTS`, or its size not one of `TOGGLE_SIZES`.
 *
 * @example
 * <ToggleGroupItem value='bold' aria-label='Bold'><Bold /></ToggleGroupItem>
 */
export function ToggleGroupItem<TValue extends string = string>({
  className,
  variant = 'default',
  size = 'default',
  children,
  ...props
}: ToggleGroupItemProps<TValue>): ReactNode {
  const group = useContext(ToggleGroupContext);
  // The group's look and size win over the item's own, as shadcn's do.
  const itemVariant = group.variant ?? variant;
  const itemSize = group.size ?? size;
  return (
    <TogglePrimitive
      data-slot='toggle-group-item'
      data-variant={itemVariant}
      data-size={itemSize}
      data-spacing={group.spacing}
      className={cn(
        'shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pr-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:pl-1.5 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:first:rounded-l-md group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:first:rounded-t-md group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:last:rounded-r-md group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:last:rounded-b-md group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-l-0 group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-0 group-data-[orientation=horizontal]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-l group-data-[orientation=vertical]/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t',
        toggleVariants({ variant: itemVariant, size: itemSize }),
        className,
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  );
}

// The group's style with its gap variable, for a style that is an object or,
// as Base UI documents, a function of the group's state.
function withGap(
  style: ToggleGroupPrimitive.Props['style'],
  spacing: number,
): ToggleGroupPrimitive.Props['style'] {
  if (typeof style === 'function') {
    return (state) => withGapOf(style(state), spacing);
  }
  return withGapOf(style, spacing);
}

function withGapOf(style: CSSProperties | undefined, spacing: number): CSSProperties {
  // A custom property is a valid style key that CSSProperties does not list.
  return { ...style, '--gap': spacing } as CSSProperties;
}
