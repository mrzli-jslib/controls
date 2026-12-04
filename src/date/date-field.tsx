import type { Temporal } from '@js-temporal/polyfill';
import { formatValue } from '@mrzli-jslib/inspect';
import { CalendarDays } from 'lucide-react';
import { type ReactNode, type Ref, useRef, useState } from 'react';

import { cn } from '../cn';
import { IconButton } from '../icon-button';
import { Calendar, Input, Popover, PopoverContent, PopoverTrigger } from '../ui';
import { dateOfDay, dayOfDate } from './date-adapter';
import { checkDayRange, checkOptionalDay, clampDay } from './days';

/**
 * The props of `DateField`.
 *
 * @example
 * const props: DateFieldProps = {
 *   value: day,
 *   text,
 *   onTextChange: setText,
 *   onCommit: () => { go(parseDayOrUndefined(text.trim())); },
 *   min: Temporal.PlainDate.from('2020-01-01'),
 *   max: Temporal.PlainDate.from('2024-12-31'),
 *   onPick: (picked) => { setText(picked.toString()); go(picked); },
 *   title: 'Go to a date',
 * };
 */
export interface DateFieldProps {
  /** The input's `id`, such as for a `<label>`'s `htmlFor`. */
  readonly id?: string;
  /** The field's place in the page's layout, such as a margin. */
  readonly className?: string;
  /**
   * The day that applies, as the page last committed it, or `undefined` for
   * none. The calendar opens on it, and Esc has typing to drop while `text`
   * differs from its `YYYY-MM-DD`, or from `''` for none.
   */
  readonly value: Temporal.PlainDate | undefined;
  /** The field's text: a day as `YYYY-MM-DD`, or what is being typed. */
  readonly text: string;
  /** Called with the text as it is typed. */
  readonly onTextChange: (text: string) => void;
  /** Called on Enter, or when the field loses the focus: the text typed applies. */
  readonly onCommit: () => void;
  /**
   * Called on Esc while the calendar is closed, after the field has called
   * `onTextChange` with `value`'s `YYYY-MM-DD`, or `''` for none, when the text
   * differed. For anything else the page wants to do on a cancel, such as
   * moving the focus. The field loses the focus without `onCommit`. Left out,
   * the page does nothing more.
   */
  readonly onCancel?: () => void;
  /** The first day that the calendar offers. */
  readonly min: Temporal.PlainDate;
  /** The last day that the calendar offers, `min` or later. */
  readonly max: Temporal.PlainDate;
  /** Called with a day picked in the calendar, within `min` and `max`. */
  readonly onPick: (day: Temporal.PlainDate) => void;
  /** What the field is for, shown as the input's tooltip. */
  readonly title: string;
  /** A ref to the input, such as to focus it from a key. */
  readonly inputRef?: Ref<HTMLInputElement>;
}

// A date as wide as any in the field's font: "0" is as wide as the widest digit.
const DATE_SIZER = '0000-00-00';
// The empty field's hint, which may be wider than a date.
const PLACEHOLDER = 'YYYY-MM-DD';
// The length of a day typed as YYYY-MM-DD.
const DAY_TEXT_LENGTH = 10;

// What an Esc in the input undoes: the open calendar, which closes first, the
// text typed that differs from the committed day's, or nothing.
type EscapeAction = 'close-calendar' | 'drop-typing' | 'nothing-to-undo';

function escapeAction(calendarOpen: boolean, text: string, valueText: string): EscapeAction {
  if (calendarOpen) {
    return 'close-calendar';
  }
  return text === valueText ? 'nothing-to-undo' : 'drop-typing';
}

/**
 * A day typed as `YYYY-MM-DD`, with a button beside it that opens a calendar on
 * the committed day, `value`, or on `max` while there is none, with its months
 * and years in dropdowns, the days before `min` and after `max` disabled. The
 * field keeps neither its day nor its text: the page holds them, as `value`
 * and `text`, and decides what a commit does with them. Esc closes the
 * calendar when it is open. Otherwise, when the text differs from the committed
 * day's, it drops the typing: it calls `onTextChange` with the committed day's
 * text, as for any edit. Then it calls `onCancel` when given, and the input
 * loses the focus without a commit. Esc reaches an enclosing popup, such as a
 * dialog, only when it has nothing to undo: the calendar is closed and the text
 * is the committed day's.
 *
 * @param props The field's props.
 * @returns The field.
 * @throws {Error} When `value` is neither a `Temporal.PlainDate` nor
 * `undefined`, `text` is not a string, `min` or `max` is not a
 * `Temporal.PlainDate`, or `max` is before `min`.
 *
 * @example
 * <DateField
 *   value={day}
 *   text={text}
 *   onTextChange={setText}
 *   onCommit={() => { go(parseDayOrUndefined(text.trim())); }}
 *   min={first}
 *   max={last}
 *   onPick={(picked) => { setText(picked.toString()); go(picked); }}
 *   title='Go to a date'
 * />
 */
export function DateField({
  id,
  className,
  value,
  text,
  onTextChange,
  onCommit,
  onCancel,
  min,
  max,
  onPick,
  title,
  inputRef,
}: DateFieldProps): ReactNode {
  checkOptionalDay(value, 'value');
  if (typeof text !== 'string') {
    throw new Error(`'text' must be a string, got ${formatValue(text)}`);
  }
  checkDayRange(min, max);
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  // Esc drops the text and takes the focus away, and the blur that follows is
  // no commit.
  const cancelling = useRef(false);

  const valueText = value === undefined ? '' : value.toString();
  // A committed day outside the range shows as its nearest bound, which the
  // calendar offers.
  const selected = value === undefined ? undefined : dateOfDay(clampDay(value, min, max));
  const minDate = dateOfDay(min);
  const maxDate = dateOfDay(max);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <span ref={anchor} className={cn('inline-flex items-center gap-1', className)}>
        {/* The field is as wide as a date or its placeholder, the wider, in its
        font with its padding and border: the hidden sizers hold both in one
        cell and give the box its width, which the input fills. */}
        <span className='relative inline-grid'>
          {[DATE_SIZER, PLACEHOLDER].map((sizer) => (
            <span
              key={sizer}
              aria-hidden
              className='invisible col-start-1 row-start-1 h-7 border border-transparent px-2 text-sm whitespace-pre tabular-nums md:text-xs/relaxed'
            >
              {sizer}
            </span>
          ))}
          <Input
            id={id}
            ref={inputRef}
            className='absolute inset-0 text-center tabular-nums'
            value={text}
            placeholder={PLACEHOLDER}
            maxLength={DAY_TEXT_LENGTH}
            autoComplete='off'
            title={title}
            onChange={(event) => {
              onTextChange(event.target.value);
            }}
            onBlur={() => {
              if (cancelling.current) {
                cancelling.current = false;
                return;
              }
              onCommit();
            }}
            onKeyDown={(event) => {
              // Enter and Esc during an IME composition belong to the
              // composition.
              if (event.nativeEvent.isComposing) {
                return;
              }
              if (event.key === 'Enter') {
                event.currentTarget.blur();
                return;
              }
              if (event.key !== 'Escape') {
                return;
              }
              const action = escapeAction(open, text, valueText);
              // An Esc that undoes something in the field stops at the input,
              // so that an enclosing popup, such as a dialog, doesn't close on
              // it too. Base UI's popups stop the propagation of an Esc for the
              // same reason, as its docs say ("Customization", "Allowing
              // propagation of the DOM event"), and React's `stopPropagation`
              // stops the DOM event too. An Esc with nothing to undo
              // propagates, and the popup closes.
              if (action !== 'nothing-to-undo') {
                event.stopPropagation();
              }
              if (action === 'close-calendar') {
                // The field keeps the focus.
                setOpen(false);
                return;
              }
              cancelling.current = true;
              if (action === 'drop-typing') {
                onTextChange(valueText);
              }
              onCancel?.();
              event.currentTarget.blur();
            }}
          />
        </span>
        <PopoverTrigger
          render={<IconButton title='Pick a day in the calendar' icon={<CalendarDays />} />}
        />
      </span>
      <PopoverContent anchor={anchor} align='start' className='w-auto p-0'>
        <Calendar
          mode='single'
          required
          captionLayout='dropdown'
          selected={selected}
          defaultMonth={selected ?? maxDate}
          startMonth={minDate}
          endMonth={maxDate}
          disabled={[{ before: minDate }, { after: maxDate }]}
          onSelect={(date) => {
            setOpen(false);
            onPick(clampDay(dayOfDate(date), min, max));
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
