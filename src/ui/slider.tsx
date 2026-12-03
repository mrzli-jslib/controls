import { Slider as SliderPrimitive } from '@base-ui/react/slider';
import { formatValue } from '@mrzli-jslib/inspect';
import type { ReactNode } from 'react';

import { cn } from '../cn';
import type { StyledProps } from './styled-props';

// Adapted from shadcn's slider (base-mira), fetched 2026-12-03. It matches
// its orientation with Base UI's documented data-orientation attribute, where
// shadcn's classes use data-horizontal and data-vertical. Its root takes w-full
// or h-full by its orientation prop, so that a width or height in className
// wins over it, where shadcn's root has data-horizontal:w-full and
// data-vertical:h-full, which win over className. A vertical root also has
// the control's min-h-40, so that its box holds the control when className
// gives a smaller height. It has one thumb for a single value and one for each
// value of a range, where shadcn's shows two for a single value or none given.
// It dims through its control alone, where shadcn's thumbs also have
// disabled: classes, which a <div> never matches.

/**
 * The props of `Slider`: Base UI's slider root's, and the name of each thumb.
 *
 * @template TValue The slider's value's type, a number or an array of numbers.
 *
 * @example
 * const props: SliderProps<number[]> = { defaultValue: [20, 60], getThumbAriaLabel: (index) => `Thumb ${index}` };
 */
export interface SliderProps<
  TValue extends number | readonly number[] = number | readonly number[],
> extends StyledProps<SliderPrimitive.Root.Props<TValue>> {
  /**
   * The name of the thumb at an index, for assistive technology, which Base UI
   * documents as the thumb's `getAriaLabel`.
   */
  readonly getThumbAriaLabel?: (index: number) => string;
}

/**
 * A slider, Base UI's: a track with a thumb for a number, or with one for each
 * number of a range, which the arrow keys and a drag move, and a filled part
 * between the start and the thumb, or between the thumbs. Its thumbs are named
 * by `getThumbAriaLabel`. It is as wide as its box, or, when vertical, as tall,
 * unless `className` gives it a width or a height. A vertical slider is at
 * least 160 px tall, also when `className` gives a smaller height.
 *
 * @template TValue The slider's value's type, a number or an array of numbers.
 * @param props The slider's props: Base UI's slider root's, such as `value`,
 * `defaultValue`, `min`, `max`, `step`, `orientation` and `onValueChange`.
 * @returns The slider.
 * @throws {Error} When `value` or `defaultValue` is neither a finite number nor
 * a non-empty array of finite numbers.
 *
 * @example
 * <Slider
 *   className='w-48'
 *   value={range}
 *   onValueChange={setRange}
 *   getThumbAriaLabel={(index) => (index === 0 ? 'From' : 'To')}
 * />
 */
export function Slider<TValue extends number | readonly number[]>({
  className,
  orientation = 'horizontal',
  getThumbAriaLabel,
  ...props
}: SliderProps<TValue>): ReactNode {
  const thumbCount = countThumbs(props.value, props.defaultValue);
  return (
    <SliderPrimitive.Root
      className={cn(orientation === 'vertical' ? 'h-full min-h-40' : 'w-full', className)}
      data-slot='slider'
      orientation={orientation}
      thumbAlignment='edge'
      {...props}
    >
      <SliderPrimitive.Control className='relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col'>
        <SliderPrimitive.Track
          data-slot='slider-track'
          className='relative grow overflow-hidden rounded-md bg-muted select-none data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1'
        >
          <SliderPrimitive.Indicator
            data-slot='slider-range'
            className='bg-primary select-none data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full'
          />
        </SliderPrimitive.Track>
        {Array.from({ length: thumbCount }, (_item, index) => (
          <SliderPrimitive.Thumb
            data-slot='slider-thumb'
            // The thumbs are a fixed list, which only a change of the value's
            // length changes, and they have no state of their own.
            key={index}
            index={index}
            getAriaLabel={getThumbAriaLabel}
            className='relative block size-3 shrink-0 rounded-md border border-ring bg-white ring-ring/30 transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-2 focus-visible:ring-2 focus-visible:outline-hidden active:ring-2'
          />
        ))}
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

// The number of thumbs: one for a number, one for each number of an array. The
// value wins over the default value, as Base UI's controlled value does. A
// slider with neither has one.
function countThumbs(value: unknown, defaultValue: unknown): number {
  const given = value ?? defaultValue;
  if (given === undefined) {
    return 1;
  }
  if (typeof given === 'number' && Number.isFinite(given)) {
    return 1;
  }
  if (Array.isArray(given) && given.length > 0 && given.every(isFiniteNumber)) {
    return given.length;
  }
  const name = value === undefined ? 'defaultValue' : 'value';
  throw new Error(
    `'${name}' must be a finite number or a non-empty array of finite numbers, got ${formatValue(given)}`,
  );
}

function isFiniteNumber(value: unknown): boolean {
  return typeof value === 'number' && Number.isFinite(value);
}
