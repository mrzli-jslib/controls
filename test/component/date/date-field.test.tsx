import { Temporal } from '@js-temporal/polyfill';
import { type ReactNode, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { DateField } from '../../../src/date/date-field';

interface Events {
  readonly committed: string[];
  readonly cancelled: string[];
  readonly picked: string[];
}

interface HarnessProps {
  readonly start: string;
  readonly events: Events;
}

// The field with its text kept as a page keeps it.
function Harness({ start, events }: HarnessProps): ReactNode {
  const [text, setText] = useState(start);
  return (
    <DateField
      text={text}
      onTextChange={setText}
      onCommit={() => {
        events.committed.push(text);
      }}
      onCancel={() => {
        events.cancelled.push(text);
        setText(start);
      }}
      min={Temporal.PlainDate.from('2017-05-01')}
      max={Temporal.PlainDate.from('2017-06-20')}
      onPick={(day) => {
        events.picked.push(day.toString());
        setText(day.toString());
      }}
      title='Go to a date'
    />
  );
}

function noEvents(): Events {
  return { committed: [], cancelled: [], picked: [] };
}

describe('date-field', () => {
  describe('DateField()', () => {
    it('commits a typed date on Enter', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='2017-06-09' events={events} />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-05-15');
      await userEvent.keyboard('{Enter}');
      expect(events.committed).toEqual(['2017-05-15']);
      await expect.element(input).not.toHaveFocus();
    });

    it('commits a typed date when it loses the focus', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='2017-06-09' events={events} />);
      await userEvent.fill(screen.getByTitle('Go to a date'), '2017-05-15');
      await userEvent.tab();
      expect(events.committed).toEqual(['2017-05-15']);
    });

    it('drops a typed date on Esc, without a commit', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='2017-06-09' events={events} />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      await userEvent.keyboard('{Escape}');
      expect(events.cancelled).toEqual(['2017-0']);
      expect(events.committed).toEqual([]);
      await expect.element(input).toHaveValue('2017-06-09');
      await expect.element(input).not.toHaveFocus();
    });

    it('commits again after an Esc', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='2017-06-09' events={events} />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      await userEvent.keyboard('{Escape}');
      await userEvent.fill(input, '2017-05-15');
      await userEvent.keyboard('{Enter}');
      expect(events.committed).toEqual(['2017-05-15']);
    });

    it("picks a day in the calendar, on the field's month, within the range", async () => {
      const events = noEvents();
      const screen = await render(<Harness start='2017-06-09' events={events} />);
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await expect.element(screen.getByRole('grid', { name: /June 2017/ })).toBeVisible();
      // The 21st is after the last day.
      await expect.element(screen.getByRole('button', { name: /June 21st, 2017/ })).toBeDisabled();
      await screen.getByRole('button', { name: /June 12th, 2017/ }).click();
      expect(events.picked).toEqual(['2017-06-12']);
      await expect.element(screen.getByTitle('Go to a date')).toHaveValue('2017-06-12');
      await expect.element(screen.getByRole('grid')).not.toBeInTheDocument();
    });

    it("picks the field's own day again, which stays selected", async () => {
      const events = noEvents();
      const screen = await render(<Harness start='2017-06-09' events={events} />);
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await screen.getByRole('button', { name: /June 9th, 2017/ }).click();
      expect(events.picked).toEqual(['2017-06-09']);
      await expect.element(screen.getByTitle('Go to a date')).toHaveValue('2017-06-09');
      await expect.element(screen.getByRole('grid')).not.toBeInTheDocument();
    });

    it('opens the calendar on the last day while the field holds no day', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='' events={events} />);
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await expect.element(screen.getByRole('grid', { name: /June 2017/ })).toBeVisible();
    });

    it('opens the calendar on the first day for a day before the range', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='2016-01-01' events={events} />);
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await expect.element(screen.getByRole('grid', { name: /May 2017/ })).toBeVisible();
    });

    it('shows its placeholder while empty', async () => {
      const screen = await render(<Harness start='' events={noEvents()} />);
      await expect.element(screen.getByPlaceholder('YYYY-MM-DD')).toBeVisible();
    });

    it('throws for a text that is not a string', async () => {
      const call = async () => {
        await render(
          <DateField
            // oxlint-disable-next-line typescript/no-unsafe-type-assertion
            text={20_170_609 as unknown as string}
            onTextChange={() => {}}
            onCommit={() => {}}
            onCancel={() => {}}
            min={Temporal.PlainDate.from('2017-05-01')}
            max={Temporal.PlainDate.from('2017-06-20')}
            onPick={() => {}}
            title='Go to a date'
          />,
        );
      };
      await expect(call()).rejects.toThrow(new Error(`'text' must be a string, got 20170609`));
    });

    it('throws for a range whose last day is before its first', async () => {
      const call = async () => {
        await render(
          <DateField
            text=''
            onTextChange={() => {}}
            onCommit={() => {}}
            onCancel={() => {}}
            min={Temporal.PlainDate.from('2017-06-20')}
            max={Temporal.PlainDate.from('2017-05-01')}
            onPick={() => {}}
            title='Go to a date'
          />,
        );
      };
      await expect(call()).rejects.toThrow(
        new Error(`'max' must be 'min' (2017-06-20) or later, got 2017-05-01`),
      );
    });
  });
});
