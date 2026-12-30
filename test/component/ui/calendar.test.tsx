// The calendar is react-day-picker's, which takes and gives its days only as
// Dates, so its tests use Date.
/* oxlint-disable no-restricted-globals, typescript/no-restricted-types */

import { type ReactElement, useState } from 'react';
import type { DayButtonProps } from 'react-day-picker';
import { de } from 'react-day-picker/locale';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Calendar, CalendarDayButton } from '../../../src/ui/calendar';

// June 2017, a month that starts on a Thursday.
const JUNE_2017 = new Date(2017, 5, 1);

function Picking({ onSelect }: { readonly onSelect: (day: Date | undefined) => void }) {
  const [day, setDay] = useState<Date | undefined>(new Date(2017, 5, 9));
  return (
    <Calendar
      mode='single'
      defaultMonth={JUNE_2017}
      selected={day}
      onSelect={(next) => {
        setDay(next);
        onSelect(next);
      }}
    />
  );
}

// A calendar's own day button needs a ReactElement, as react-day-picker's
// components do.
function BoldDayButton(props: DayButtonProps): ReactElement {
  return <CalendarDayButton {...props} data-testid='bold' className='font-bold' />;
}

describe('calendar', () => {
  describe('Calendar()', () => {
    it('shows the month of defaultMonth, named in its caption', async () => {
      const screen = await render(<Calendar mode='single' defaultMonth={JUNE_2017} />);
      await expect.element(screen.getByRole('grid', { name: 'June 2017' })).toBeVisible();
    });

    it('selects a day on a click', async () => {
      const onSelect = vi.fn<(day: Date | undefined) => void>();
      const screen = await render(<Picking onSelect={onSelect} />);
      await screen.getByRole('button', { name: /June 12th, 2017/ }).click();
      expect(onSelect).toHaveBeenCalledWith(new Date(2017, 5, 12));
      await expect
        .element(screen.getByRole('button', { name: /June 12th, 2017/ }))
        .toHaveAttribute('data-selected-single', 'true');
    });

    it('moves to the next month', async () => {
      const screen = await render(<Calendar mode='single' defaultMonth={JUNE_2017} />);
      await screen.getByRole('button', { name: /next month/i }).click();
      await expect.element(screen.getByRole('grid', { name: 'July 2017' })).toBeVisible();
    });

    it('disables the days that disabled names', async () => {
      const screen = await render(
        <Calendar
          mode='single'
          defaultMonth={JUNE_2017}
          disabled={{ after: new Date(2017, 5, 20) }}
        />,
      );
      await expect.element(screen.getByRole('button', { name: /June 21st, 2017/ })).toBeDisabled();
      await expect.element(screen.getByRole('button', { name: /June 20th, 2017/ })).toBeEnabled();
    });

    it('shows dropdowns of the months and years with captionLayout dropdown', async () => {
      const screen = await render(
        <Calendar
          mode='single'
          captionLayout='dropdown'
          defaultMonth={JUNE_2017}
          startMonth={new Date(2016, 0, 1)}
          endMonth={new Date(2018, 11, 1)}
        />,
      );
      await expect.element(screen.getByRole('combobox', { name: /month/i })).toHaveValue('5');
      await expect.element(screen.getByRole('combobox', { name: /year/i })).toHaveValue('2017');
    });
  });

  describe('CalendarDayButton()', () => {
    it("labels its day in the calendar's locale", async () => {
      const screen = await render(<Calendar mode='single' locale={de} defaultMonth={JUNE_2017} />);
      await expect.element(screen.getByRole('grid', { name: 'Juni 2017' })).toBeVisible();
      const label = new Date(2017, 5, 9).toLocaleDateString('de');
      expect(label).not.toBe(new Date(2017, 5, 9).toLocaleDateString('en-US'));
      expect(screen.container.querySelector(`[data-day="${label}"]`)).not.toBeNull();
    });

    it('takes the focus when the arrow keys move it to its day', async () => {
      const screen = await render(<Calendar mode='single' defaultMonth={JUNE_2017} />);
      await screen.getByRole('button', { name: /June 9th, 2017/ }).click();
      await userEvent.keyboard('{ArrowRight}');
      await expect.element(screen.getByRole('button', { name: /June 10th, 2017/ })).toHaveFocus();
      await userEvent.keyboard('{ArrowDown}');
      await expect.element(screen.getByRole('button', { name: /June 17th, 2017/ })).toHaveFocus();
    });

    it("is the base of a calendar's own day button", async () => {
      const screen = await render(
        <Calendar
          mode='single'
          defaultMonth={JUNE_2017}
          components={{ DayButton: BoldDayButton }}
        />,
      );
      const button = screen.getByRole('button', { name: /June 9th, 2017/ });
      await expect.element(button).toHaveAttribute('data-testid', 'bold');
      await expect.element(button).toHaveStyle({ fontWeight: '700' });
    });
  });
});
