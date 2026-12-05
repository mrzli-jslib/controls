import { Select as SelectPrimitive } from '@base-ui/react/select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import { BUTTON_GROUP_ITEM_BORDER, BUTTON_GROUP_ITEM_RADIUS_MD } from './button-group-item-classes';
import type { SelectSize } from './select-sizes';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's select (base-mira), fetched 2026-12-04. Its trigger's
// sizes are listed in select-sizes.ts, and its height classes are chosen from
// its size prop, so that a caller's height wins, where shadcn's classes match
// data-size, which wins over a caller's class. The trigger dims through
// data-disabled:, and an item is highlighted through data-highlighted:, the
// attributes that Base UI documents, where shadcn's match :disabled and
// :focus. The list scrolls inside the popup, as Base UI's examples have it, so
// that the scroll arrows, which scroll the list, work, where shadcn's popup
// scrolls itself. The popup doesn't animate while it overlaps the trigger,
// which Base UI marks with data-side='none', where shadcn's matches a prop of
// its own. An item leaves room for its check mark. The group's label is
// SelectGroupLabel, as the combobox's is, where shadcn names it SelectLabel,
// because Base UI's Select.Label is another part, the trigger's label. The
// corners follow the theme's radius.

// The height classes of a trigger of each size.
const TRIGGER_SIZE_CLASSES = {
  default: 'h-7',
  sm: 'h-6',
} as const satisfies Record<SelectSize, string>;

/**
 * A select, Base UI's: a button that shows the picked item and opens a popup
 * list of items to pick from. It renders no element of its own. The picked
 * item is its `value`, or, with `multiple`, its values, kept by the select
 * unless the caller keeps it, with `onValueChange`. With `items`, a list of
 * `{ value, label }` or a record of labels by value, its `SelectValue` shows
 * the picked item's label rather than its value. With `name`, it sends its
 * value with a form.
 *
 * @template TValue The type of a picked value.
 * @template TMultiple Whether several items can be picked.
 * @param props The props of Base UI's select root, such as `value`,
 * `defaultValue`, `onValueChange`, `items`, `multiple` and `disabled`.
 * @returns The select.
 *
 * @example
 * <Select items={UNITS} value={unit} onValueChange={setUnit}>
 *   <SelectTrigger aria-label='Unit' className='w-32'>
 *     <SelectValue />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectGroup>
 *       {UNITS.map((item) => (
 *         <SelectItem key={item.value} value={item.value}>
 *           {item.label}
 *         </SelectItem>
 *       ))}
 *     </SelectGroup>
 *   </SelectContent>
 * </Select>
 */
export function Select<TValue, TMultiple extends boolean | undefined = false>(
  props: SelectPrimitive.Root.Props<TValue, TMultiple>,
): ReactNode {
  return <SelectPrimitive.Root {...props} />;
}

/**
 * What a `SelectTrigger` shows of the picked value: its label, when the
 * `Select` has `items`, the value itself otherwise, its child's rendering of
 * the value, or `placeholder` while no value is picked.
 *
 * @param props The props of Base UI's select value, such as `placeholder` and
 * its child.
 * @returns The value's text.
 *
 * @example
 * <SelectValue placeholder='Pick a unit' />
 */
export function SelectValue({
  className,
  ...props
}: StyledProps<SelectPrimitive.Value.Props>): ReactNode {
  return (
    <SelectPrimitive.Value
      data-slot='select-value'
      className={cn('flex flex-1 text-left', className)}
      {...props}
    />
  );
}

/**
 * The props of `SelectTrigger`: Base UI's select trigger's, and its size.
 *
 * @example
 * const props: SelectTriggerProps = { size: 'sm', 'aria-label': 'Unit' };
 */
export interface SelectTriggerProps extends StyledProps<SelectPrimitive.Trigger.Props> {
  /** The size, `'default'` when left out. */
  readonly size?: SelectSize;
}

/**
 * The button of a `Select`, in the look of an `Input`, which shows its
 * `SelectValue` and a chevron, and opens and closes the popup. It is as wide
 * as its content unless a class gives another width. It is named by
 * `aria-label`, or by a `<label>` whose `htmlFor` is its `id`.
 *
 * @param props The trigger's props.
 * @returns The trigger.
 *
 * @example
 * <SelectTrigger aria-label='Unit' size='sm' className='w-32'>
 *   <SelectValue placeholder='Pick a unit' />
 * </SelectTrigger>
 */
export function SelectTrigger({
  className,
  size = 'default',
  children,
  ...props
}: SelectTriggerProps): ReactNode {
  return (
    <SelectPrimitive.Trigger
      data-slot='select-trigger'
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 border border-input bg-input/20 px-2 py-0.5 text-xs/relaxed whitespace-nowrap transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-placeholder:text-muted-foreground *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        BUTTON_GROUP_ITEM_RADIUS_MD,
        BUTTON_GROUP_ITEM_BORDER,
        TRIGGER_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className='flex text-muted-foreground'>
        <ChevronDown className='pointer-events-none size-3.5' />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

/**
 * The props of `SelectContent`: Base UI's select popup's, and where it
 * stands, from its positioner's.
 *
 * @example
 * const props: SelectContentProps = { alignItemWithTrigger: false, side: 'top' };
 */
export interface SelectContentProps
  extends
    StyledProps<SelectPrimitive.Popup.Props>,
    Pick<
      SelectPrimitive.Positioner.Props,
      'align' | 'alignOffset' | 'side' | 'sideOffset' | 'alignItemWithTrigger'
    > {}

/**
 * The popup of an open `Select`, as wide as its trigger and at least 128 px,
 * with its items in a list that scrolls, and an arrow at its top or bottom
 * while the list scrolls further that way, which scrolls it while the pointer
 * rests on it. It overlaps the trigger so that the picked item stands over the
 * trigger's value, unless `alignItemWithTrigger` is `false`, the user opened
 * it by touch, or the page lacks the room; it then stands below the trigger
 * and centered unless `side` and `align` say otherwise, 4 px away.
 *
 * @param props The popup's props.
 * @returns The popup, in a portal.
 *
 * @example
 * <SelectContent alignItemWithTrigger={false}>
 *   <SelectGroup>
 *     <SelectItem value='day'>Day</SelectItem>
 *     <SelectItem value='week'>Week</SelectItem>
 *   </SelectGroup>
 * </SelectContent>
 */
export function SelectContent({
  className,
  children,
  side = 'bottom',
  sideOffset = 4,
  align = 'center',
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectContentProps): ReactNode {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className='isolate z-50'
      >
        <SelectPrimitive.Popup
          data-slot='select-content'
          className={cn(
            'relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-32 origin-(--transform-origin) overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=none]:animate-none data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
            className,
          )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List
            data-slot='select-list'
            className='relative max-h-(--available-height) scroll-py-6 overflow-y-auto'
          >
            {children}
          </SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

/**
 * A group of a `Select`'s items, under its `SelectGroupLabel` when it has one.
 *
 * @param props The props of Base UI's select group.
 * @returns The group.
 *
 * @example
 * <SelectGroup>
 *   <SelectGroupLabel>Calendar</SelectGroupLabel>
 *   <SelectItem value='day'>Day</SelectItem>
 * </SelectGroup>
 */
export function SelectGroup({
  className,
  ...props
}: StyledProps<SelectPrimitive.Group.Props>): ReactNode {
  return (
    <SelectPrimitive.Group
      data-slot='select-group'
      className={cn('scroll-my-1 p-1', className)}
      {...props}
    />
  );
}

/**
 * The muted label of a `SelectGroup`, over its items, which also names the
 * group for assistive technology.
 *
 * @param props The props of Base UI's select group label.
 * @returns The label.
 *
 * @example
 * <SelectGroupLabel>Calendar</SelectGroupLabel>
 */
export function SelectGroupLabel({
  className,
  ...props
}: StyledProps<SelectPrimitive.GroupLabel.Props>): ReactNode {
  return (
    <SelectPrimitive.GroupLabel
      data-slot='select-group-label'
      className={cn('px-2 py-1.5 text-xs text-muted-foreground', className)}
      {...props}
    />
  );
}

/**
 * An item of a `Select`, on the accent background while highlighted. A click
 * on it, or Enter while it is highlighted, picks its `value`. A check mark at
 * its end shows while it is picked.
 *
 * @param props The props of Base UI's select item, such as `value` and
 * `disabled`; its children are its text.
 * @returns The item.
 *
 * @example
 * <SelectItem value='day'>Day</SelectItem>
 */
export function SelectItem({
  className,
  children,
  ...props
}: StyledProps<SelectPrimitive.Item.Props>): ReactNode {
  return (
    <SelectPrimitive.Item
      data-slot='select-item'
      className={cn(
        "relative flex min-h-7 w-full cursor-default items-center gap-2 rounded-md py-1 pr-7 pl-2 text-xs/relaxed outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-highlighted:**:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className='flex flex-1 shrink-0 gap-2 whitespace-nowrap'>
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className='pointer-events-none absolute right-2 flex items-center justify-center' />
        }
      >
        <Check className='pointer-events-none' />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

/**
 * A line between the groups or items of a `Select`.
 *
 * @param props The props of Base UI's select separator.
 * @returns The line.
 *
 * @example
 * <SelectSeparator />
 */
export function SelectSeparator({
  className,
  ...props
}: StyledProps<SelectPrimitive.Separator.Props>): ReactNode {
  return (
    <SelectPrimitive.Separator
      data-slot='select-separator'
      className={cn('pointer-events-none -mx-1 my-1 h-px bg-border/50', className)}
      {...props}
    />
  );
}

/**
 * The arrow at the top of a `SelectContent`, there while its list scrolls
 * further up, which scrolls it up while the pointer rests on it.
 * `SelectContent` brings its own.
 *
 * @param props The props of Base UI's select scroll-up arrow.
 * @returns The arrow.
 *
 * @example
 * <SelectScrollUpButton className='py-0.5' />
 */
export function SelectScrollUpButton({
  className,
  ...props
}: StyledProps<SelectPrimitive.ScrollUpArrow.Props>): ReactNode {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot='select-scroll-up-button'
      className={cn(
        "absolute top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      <ChevronUp />
    </SelectPrimitive.ScrollUpArrow>
  );
}

/**
 * The arrow at the bottom of a `SelectContent`, there while its list scrolls
 * further down, which scrolls it down while the pointer rests on it.
 * `SelectContent` brings its own.
 *
 * @param props The props of Base UI's select scroll-down arrow.
 * @returns The arrow.
 *
 * @example
 * <SelectScrollDownButton className='py-0.5' />
 */
export function SelectScrollDownButton({
  className,
  ...props
}: StyledProps<SelectPrimitive.ScrollDownArrow.Props>): ReactNode {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot='select-scroll-down-button'
      className={cn(
        "absolute bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      <ChevronDown />
    </SelectPrimitive.ScrollDownArrow>
  );
}
