import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { type ComponentProps, type ReactElement, type ReactNode, useEffect, useRef } from 'react';
import {
  type ChevronProps,
  type DayButtonProps,
  DayPicker,
  getDefaultClassNames,
  type RootProps,
  useDayPicker,
  type WeekNumberProps,
} from 'react-day-picker';

import { cn } from '../cn';
import { Button } from './button';
import { type ButtonVariant, buttonVariants } from './button-variants';

// Adapted from shadcn's calendar (base-mira), fetched 2026-12-03: compact, with
// less padding and space; with explicit classes in place of shadcn's style
// hooks (the cn-calendar-* classes), which only the shadcn CLI fills in, such
// as the border of the month and year dropdowns; and with its parts as
// components of their own, defined once, rather than during each render, which
// would mount the days' buttons again on every render. The day button takes
// the calendar's locale from react-day-picker's context. The corners follow
// the theme's radius.

/**
 * The props of `Calendar`: react-day-picker's `DayPicker`'s, and the look of
 * its buttons.
 *
 * @example
 * const props: CalendarProps = { mode: 'single', captionLayout: 'dropdown' };
 */
export type CalendarProps = ComponentProps<typeof DayPicker> & {
  /** The look of the buttons to the previous and next month, `'ghost'` when left out. */
  readonly buttonVariant?: ButtonVariant;
};

/**
 * A calendar of a month's days, react-day-picker's `DayPicker`, whose days are
 * `Date`s at the local midnight. It selects one day, several or a range, as
 * `mode` says, and shows the days of the months before and after, unless
 * `showOutsideDays` is `false`. Its caption is the month's name, or, with
 * `captionLayout='dropdown'`, dropdowns of the months and years.
 *
 * @param props The calendar's props.
 * @returns The calendar.
 * @throws {Error} When `buttonVariant` is not one of `BUTTON_VARIANTS`.
 *
 * @example
 * <Calendar mode='single' selected={day} onSelect={setDay} />
 */
export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  buttonVariant = 'ghost',
  locale,
  formatters,
  components,
  ...props
}: CalendarProps): ReactNode {
  const defaultClassNames = getDefaultClassNames();

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn(
        'group/calendar bg-background p-2 [--cell-radius:var(--radius-md)] [--cell-size:--spacing(6)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent',
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      locale={locale}
      formatters={{
        formatMonthDropdown: (date) => date.toLocaleString(locale?.code, { month: 'short' }),
        ...formatters,
      }}
      classNames={{
        root: cn('w-fit', defaultClassNames.root),
        months: cn('relative flex flex-col gap-2 md:flex-row', defaultClassNames.months),
        month: cn('flex w-full flex-col gap-2', defaultClassNames.month),
        nav: cn(
          'absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1',
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          'size-(--cell-size) p-0 select-none aria-disabled:opacity-50',
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          'size-(--cell-size) p-0 select-none aria-disabled:opacity-50',
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          'flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)',
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          'flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium',
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn(
          'relative rounded-(--cell-radius) border border-input has-focus:border-ring has-focus:ring-2 has-focus:ring-ring/30',
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn('absolute inset-0 bg-popover opacity-0', defaultClassNames.dropdown),
        caption_label: cn(
          'font-medium select-none',
          captionLayout === 'label'
            ? 'text-sm'
            : 'flex h-5 items-center gap-1 rounded-(--cell-radius) pr-1 pl-1.5 text-xs [&>svg]:size-3.5 [&>svg]:text-muted-foreground',
          defaultClassNames.caption_label,
        ),
        month_grid: cn('w-full border-collapse', defaultClassNames.month_grid),
        weekdays: cn('flex', defaultClassNames.weekdays),
        weekday: cn(
          'flex-1 rounded-(--cell-radius) text-[0.8rem] font-normal text-muted-foreground select-none',
          defaultClassNames.weekday,
        ),
        week: cn('mt-1 flex w-full', defaultClassNames.week),
        week_number_header: cn('w-(--cell-size) select-none', defaultClassNames.week_number_header),
        week_number: cn(
          'text-[0.8rem] text-muted-foreground select-none',
          defaultClassNames.week_number,
        ),
        day: cn(
          'group/day relative aspect-square h-full w-full rounded-(--cell-radius) p-0 text-center select-none [&:last-child[data-selected=true]_button]:rounded-r-(--cell-radius)',
          props.showWeekNumber === true
            ? '[&:nth-child(2)[data-selected=true]_button]:rounded-l-(--cell-radius)'
            : '[&:first-child[data-selected=true]_button]:rounded-l-(--cell-radius)',
          defaultClassNames.day,
        ),
        range_start: cn(
          'relative isolate z-0 rounded-l-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:right-0 after:w-4 after:bg-muted',
          defaultClassNames.range_start,
        ),
        range_middle: cn('rounded-none', defaultClassNames.range_middle),
        range_end: cn(
          'relative isolate z-0 rounded-r-(--cell-radius) bg-muted after:absolute after:inset-y-0 after:left-0 after:w-4 after:bg-muted',
          defaultClassNames.range_end,
        ),
        today: cn(
          'rounded-(--cell-radius) bg-muted text-foreground data-[selected=true]:rounded-none',
          defaultClassNames.today,
        ),
        outside: cn(
          'text-muted-foreground aria-selected:text-muted-foreground',
          defaultClassNames.outside,
        ),
        disabled: cn('text-muted-foreground opacity-50', defaultClassNames.disabled),
        hidden: cn('invisible', defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: CalendarRoot,
        Chevron: CalendarChevron,
        DayButton: CalendarDayButton,
        WeekNumber: CalendarWeekNumber,
        ...components,
      }}
      {...props}
    />
  );
}

/**
 * The button of a day in a `Calendar`: a ghost `Button`, filled with the
 * primary color while selected alone or at either end of a range, on the muted
 * background inside a range. It takes the focus when the calendar moves it to
 * its day. A `Calendar` uses it unless its `components` give another
 * `DayButton`, which may build on it.
 *
 * @param props The props of react-day-picker's day button.
 * @returns The button.
 *
 * @example
 * function BoldDayButton(props: DayButtonProps): ReactNode {
 *   return <CalendarDayButton {...props} className='font-bold' />;
 * }
 * <Calendar mode='single' components={{ DayButton: BoldDayButton }} />
 */
export function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: DayButtonProps): ReactElement {
  const { locale } = useDayPicker().dayPickerProps;
  const defaultClassNames = getDefaultClassNames();

  const ref = useRef<HTMLButtonElement>(null);
  const focused = modifiers.focused === true;
  useEffect(() => {
    if (focused) {
      ref.current?.focus();
    }
  }, [focused]);

  return (
    <Button
      ref={ref}
      variant='ghost'
      size='icon'
      data-day={day.date.toLocaleDateString(locale?.code)}
      data-selected-single={
        modifiers.selected === true &&
        modifiers.range_start !== true &&
        modifiers.range_end !== true &&
        modifiers.range_middle !== true
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        'relative isolate z-10 flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 border-0 leading-none font-normal group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-[3px] group-data-[focused=true]/day:ring-ring/50 data-[range-end=true]:rounded-(--cell-radius) data-[range-end=true]:rounded-r-(--cell-radius) data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-muted data-[range-middle=true]:text-foreground data-[range-start=true]:rounded-(--cell-radius) data-[range-start=true]:rounded-l-(--cell-radius) data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground dark:hover:text-foreground [&>span]:text-xs [&>span]:opacity-70',
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  );
}

function CalendarRoot({ className, rootRef, ...props }: RootProps): ReactElement {
  return <div data-slot='calendar' ref={rootRef} className={className} {...props} />;
}

function CalendarChevron({ className, orientation, ...props }: ChevronProps): ReactElement {
  const iconClassName = cn('size-4', className);
  if (orientation === 'left') {
    return <ChevronLeft className={iconClassName} {...props} />;
  }
  if (orientation === 'right') {
    return <ChevronRight className={iconClassName} {...props} />;
  }
  return <ChevronDown className={iconClassName} {...props} />;
}

function CalendarWeekNumber({ week: _week, children, ...props }: WeekNumberProps): ReactElement {
  return (
    <td {...props}>
      <div className='flex size-(--cell-size) items-center justify-center text-center'>
        {children}
      </div>
    </td>
  );
}
