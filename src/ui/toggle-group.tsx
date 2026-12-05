import { Toggle as TogglePrimitive } from '@base-ui/react/toggle';
import { ToggleGroup as ToggleGroupPrimitive } from '@base-ui/react/toggle-group';
import { formatValue } from '@mrzli-jslib/inspect';
import { createContext, type CSSProperties, type ReactNode, useContext, useMemo } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';
import { type ToggleSize, type ToggleVariant, toggleVariants } from './toggle-variants';

// Adapted from shadcn's toggle group (base-mira), fetched 2026-12-03. It
// passes its orientation on to Base UI's group, which shadcn's does not. An
// item outside a group takes its own look and size, which shadcn's ignores
// there, since its context's default look and size win over the item's. The
// classes that follow the orientation, the size and the spacing are chosen in
// code from them, where shadcn's are data-attribute variants, which win over
// a caller's class. A joined group's end items take their corners and border
// from variables, where shadcn's first: and last: classes win over a caller's.

type Orientation = NonNullable<ToggleGroupPrimitive.Props['orientation']>;

interface ToggleGroupContextValue {
  readonly orientation: Orientation;
  readonly variant: ToggleVariant | undefined;
  readonly size: ToggleSize | undefined;
  readonly spacing: number;
}

const DEFAULT_SPACING = 2;

const ORIENTATION_CLASSES = {
  horizontal: 'flex-row items-center',
  vertical: 'flex-col items-stretch',
} satisfies Record<Orientation, string>;

// The items of a joined group (spacing 0) share their edges: the group's ends
// are rounded, and an outlined item has no border at its start, but the first.
// An item can't know whether it is the first or the last, so first: and last:
// set the variables that plain classes use, which a caller's class replaces,
// where a first: or last: class would win over it.
const JOINED_ITEM_VARIABLES =
  '[--toggle-group-item-start-radius:0px] [--toggle-group-item-end-radius:0px] first:[--toggle-group-item-start-radius:var(--radius-md)] last:[--toggle-group-item-end-radius:var(--radius-md)]';

const JOINED_ITEM_CLASSES = {
  horizontal:
    'rounded-l-(--toggle-group-item-start-radius) rounded-r-(--toggle-group-item-end-radius)',
  vertical:
    'rounded-t-(--toggle-group-item-start-radius) rounded-b-(--toggle-group-item-end-radius)',
} satisfies Record<Orientation, string>;

const JOINED_OUTLINE_ITEM_VARIABLES =
  '[--toggle-group-item-start-border:0px] first:[--toggle-group-item-start-border:1px]';

const JOINED_OUTLINE_ITEM_CLASSES = {
  horizontal: 'border-l-(length:--toggle-group-item-start-border)',
  vertical: 'border-t-(length:--toggle-group-item-start-border)',
} satisfies Record<Orientation, string>;

function itemClasses(spacing: number, orientation: Orientation, variant: ToggleVariant): string {
  if (spacing !== 0) {
    return '';
  }
  return cn(
    'px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5',
    JOINED_ITEM_VARIABLES,
    JOINED_ITEM_CLASSES[orientation],
    variant === 'outline' && [
      JOINED_OUTLINE_ITEM_VARIABLES,
      JOINED_OUTLINE_ITEM_CLASSES[orientation],
    ],
  );
}

// An item outside a group is a plain toggle, with its own look and size.
const ToggleGroupContext = createContext<ToggleGroupContextValue>({
  orientation: 'horizontal',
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
  orientation = 'horizontal',
  children,
  ...props
}: ToggleGroupProps<TValue>): ReactNode {
  if (typeof spacing !== 'number' || !Number.isFinite(spacing) || spacing < 0) {
    throw new Error(`'spacing' must be a non-negative, finite number, got ${formatValue(spacing)}`);
  }
  const context = useMemo(
    () => ({ orientation, variant, size, spacing }),
    [orientation, variant, size, spacing],
  );
  return (
    <ToggleGroupPrimitive
      data-slot='toggle-group'
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      orientation={orientation}
      style={withGap(style, spacing)}
      className={cn(
        'group/toggle-group flex w-fit gap-[--spacing(var(--gap))]',
        ORIENTATION_CLASSES[orientation],
        size === 'sm' ? 'rounded-sm' : 'rounded-md',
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
        'shrink-0 focus:z-10 focus-visible:z-10',
        toggleVariants({ variant: itemVariant, size: itemSize }),
        itemClasses(group.spacing, group.orientation, itemVariant),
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
