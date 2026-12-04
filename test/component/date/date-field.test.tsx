import { Temporal } from '@js-temporal/polyfill';
import { type ReactNode, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { DateField } from '../../../src/date/date-field';
import { parseDayOrUndefined } from '../../../src/date/days';
import { Dialog, DialogContent, DialogTitle } from '../../../src/ui/dialog';

interface Events {
  readonly committed: string[];
  readonly cancelled: string[];
  readonly picked: string[];
}

interface HarnessProps {
  // The committed day at the start, whose text the field starts with.
  readonly start: Temporal.PlainDate | undefined;
  readonly events: Events;
}

// The field with its committed day and its text kept as a page keeps them. A
// commit of a day sets the day, and a commit of other text keeps the text, so
// that the user sees what was rejected. The page does nothing on a cancel but
// note it: the field puts the day's text back through `onTextChange`.
function Harness({ start, events }: HarnessProps): ReactNode {
  const [value, setValue] = useState(start);
  const [text, setText] = useState(dayText(start));
  return (
    <DateField
      value={value}
      text={text}
      onTextChange={setText}
      onCommit={() => {
        events.committed.push(text);
        const day = parseDayOrUndefined(text.trim());
        if (day !== undefined) {
          setValue(day);
        }
      }}
      onCancel={() => {
        events.cancelled.push(text);
      }}
      min={Temporal.PlainDate.from('2017-05-01')}
      max={Temporal.PlainDate.from('2017-06-20')}
      onPick={(day) => {
        events.picked.push(day.toString());
        setValue(day);
        setText(day.toString());
      }}
      title='Go to a date'
    />
  );
}

function dayText(day: Temporal.PlainDate | undefined): string {
  return day === undefined ? '' : day.toString();
}

function plainDate(text: string): Temporal.PlainDate {
  return Temporal.PlainDate.from(text);
}

interface DialogHarnessProps extends HarnessProps {
  // The dialog's changes of its open state, as `onOpenChange` gives them.
  readonly openChanges: boolean[];
}

// The field in an open dialog. The dialog's changes are recorded, since a
// closing dialog stays in the page while its animation runs.
function DialogHarness({ start, events, openChanges }: DialogHarnessProps): ReactNode {
  const [open, setOpen] = useState(true);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        openChanges.push(next);
        setOpen(next);
      }}
    >
      <DialogContent>
        <DialogTitle>Settings</DialogTitle>
        <Harness start={start} events={events} />
      </DialogContent>
    </Dialog>
  );
}

function noEvents(): Events {
  return { committed: [], cancelled: [], picked: [] };
}

describe('date-field', () => {
  describe('DateField()', () => {
    it('commits a typed date on Enter', async () => {
      const events = noEvents();
      const screen = await render(<Harness start={plainDate('2017-06-09')} events={events} />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-05-15');
      await userEvent.keyboard('{Enter}');
      expect(events.committed).toEqual(['2017-05-15']);
      await expect.element(input).not.toHaveFocus();
    });

    it('commits a typed date when it loses the focus', async () => {
      const events = noEvents();
      const screen = await render(<Harness start={plainDate('2017-06-09')} events={events} />);
      await userEvent.fill(screen.getByTitle('Go to a date'), '2017-05-15');
      await userEvent.tab();
      expect(events.committed).toEqual(['2017-05-15']);
    });

    it('drops a typed date on Esc, without a commit', async () => {
      const events = noEvents();
      const screen = await render(<Harness start={plainDate('2017-06-09')} events={events} />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      await userEvent.keyboard('{Escape}');
      expect(events.cancelled).toEqual(['2017-0']);
      expect(events.committed).toEqual([]);
      await expect.element(input).toHaveValue('2017-06-09');
      await expect.element(input).not.toHaveFocus();
    });

    it("puts the day's text back through onTextChange on Esc, with no reset in onCancel", async () => {
      const texts: string[] = [];
      function Page(): ReactNode {
        const [text, setText] = useState('2017-06-09');
        return (
          <DateField
            value={plainDate('2017-06-09')}
            text={text}
            onTextChange={(next) => {
              texts.push(next);
              setText(next);
            }}
            onCommit={() => {}}
            min={Temporal.PlainDate.from('2017-05-01')}
            max={Temporal.PlainDate.from('2017-06-20')}
            onPick={() => {}}
            title='Go to a date'
          />
        );
      }
      const screen = await render(<Page />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      texts.length = 0;
      await userEvent.keyboard('{Escape}');
      expect(texts).toEqual(['2017-06-09']);
      await expect.element(input).toHaveValue('2017-06-09');
    });

    it('puts back an empty text for no day on Esc', async () => {
      const events = noEvents();
      const screen = await render(<Harness start={undefined} events={events} />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      await userEvent.keyboard('{Escape}');
      await expect.element(input).toHaveValue('');
      expect(events.cancelled).toEqual(['2017-0']);
    });

    it('commits again after an Esc', async () => {
      const events = noEvents();
      const screen = await render(<Harness start={plainDate('2017-06-09')} events={events} />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      await userEvent.keyboard('{Escape}');
      await userEvent.fill(input, '2017-05-15');
      await userEvent.keyboard('{Enter}');
      expect(events.committed).toEqual(['2017-05-15']);
    });

    it("picks a day in the calendar, on the field's month, within the range", async () => {
      const events = noEvents();
      const screen = await render(<Harness start={plainDate('2017-06-09')} events={events} />);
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
      const screen = await render(<Harness start={plainDate('2017-06-09')} events={events} />);
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await screen.getByRole('button', { name: /June 9th, 2017/ }).click();
      expect(events.picked).toEqual(['2017-06-09']);
      await expect.element(screen.getByTitle('Go to a date')).toHaveValue('2017-06-09');
      await expect.element(screen.getByRole('grid')).not.toBeInTheDocument();
    });

    it('opens the calendar on the last day while the field holds no day', async () => {
      const events = noEvents();
      const screen = await render(<Harness start={undefined} events={events} />);
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await expect.element(screen.getByRole('grid', { name: /June 2017/ })).toBeVisible();
    });

    it('opens the calendar on its day while its text is no day', async () => {
      const screen = await render(<Harness start={plainDate('2017-05-15')} events={noEvents()} />);
      // The press on the calendar's button commits the text, which the page
      // rejects and keeps.
      await userEvent.fill(screen.getByTitle('Go to a date'), '2017-13');
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await expect.element(screen.getByRole('grid', { name: /May 2017/ })).toBeVisible();
      await expect
        .element(screen.getByRole('button', { name: /May 15th, 2017/ }))
        .toHaveAttribute('data-selected-single', 'true');
    });

    it('opens the calendar on the first day for a day before the range', async () => {
      const events = noEvents();
      const screen = await render(<Harness start={plainDate('2016-01-01')} events={events} />);
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await expect.element(screen.getByRole('grid', { name: /May 2017/ })).toBeVisible();
    });

    it('keeps an enclosing dialog open on an Esc that drops a typed date', async () => {
      const events = noEvents();
      const openChanges: boolean[] = [];
      const screen = await render(
        <DialogHarness start={plainDate('2017-06-09')} events={events} openChanges={openChanges} />,
      );
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      await userEvent.keyboard('{Escape}');
      expect(events.cancelled).toEqual(['2017-0']);
      expect(openChanges).toEqual([]);
      await expect.element(input).toHaveValue('2017-06-09');
      await expect.element(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible();
      expect(openChanges).toEqual([]);
      // Nothing is left to drop, so the next Esc is the dialog's.
      await userEvent.keyboard('{Escape}');
      expect(openChanges).toEqual([false]);
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
      expect(events.committed).toEqual([]);
    });

    it('lets an Esc with nothing typed close an enclosing dialog', async () => {
      const events = noEvents();
      const openChanges: boolean[] = [];
      const screen = await render(
        <DialogHarness start={plainDate('2017-06-09')} events={events} openChanges={openChanges} />,
      );
      await screen.getByTitle('Go to a date').click();
      await userEvent.keyboard('{Escape}');
      expect(openChanges).toEqual([false]);
      await expect.element(screen.getByRole('dialog')).not.toBeInTheDocument();
      expect(events.cancelled).toEqual(['2017-06-09']);
      expect(events.committed).toEqual([]);
    });

    it("lets an Esc close an enclosing dialog when the text typed is its day's", async () => {
      const openChanges: boolean[] = [];
      const screen = await render(
        <DialogHarness
          start={plainDate('2017-06-09')}
          events={noEvents()}
          openChanges={openChanges}
        />,
      );
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      await userEvent.fill(input, '2017-06-09');
      await userEvent.keyboard('{Escape}');
      expect(openChanges).toEqual([false]);
    });

    it('lets an Esc with no day and no text close an enclosing dialog', async () => {
      const openChanges: boolean[] = [];
      const screen = await render(
        <DialogHarness start={undefined} events={noEvents()} openChanges={openChanges} />,
      );
      await screen.getByTitle('Go to a date').click();
      await userEvent.keyboard('{Escape}');
      expect(openChanges).toEqual([false]);
    });

    it('keeps an enclosing dialog open on an Esc that drops rejected text it comes back to', async () => {
      const events = noEvents();
      const openChanges: boolean[] = [];
      const screen = await render(
        <DialogHarness start={plainDate('2017-06-09')} events={events} openChanges={openChanges} />,
      );
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-13');
      // The commit rejects the text, which the page keeps.
      await userEvent.tab();
      expect(events.committed).toEqual(['2017-13']);
      await expect.element(input).not.toHaveFocus();
      await input.click();
      await userEvent.keyboard('{Escape}');
      expect(events.cancelled).toEqual(['2017-13']);
      expect(openChanges).toEqual([]);
      await expect.element(input).toHaveValue('2017-06-09');
      await expect.element(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible();
      expect(openChanges).toEqual([]);
    });

    it('closes its calendar on an Esc, and keeps an enclosing dialog open', async () => {
      const events = noEvents();
      const openChanges: boolean[] = [];
      const screen = await render(
        <DialogHarness start={plainDate('2017-06-09')} events={events} openChanges={openChanges} />,
      );
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await expect.element(screen.getByRole('grid', { name: /June 2017/ })).toBeVisible();
      await userEvent.keyboard('{Escape}');
      expect(openChanges).toEqual([]);
      await expect.element(screen.getByRole('grid')).not.toBeInTheDocument();
      await expect.element(screen.getByRole('dialog', { name: 'Settings' })).toBeVisible();
      expect(openChanges).toEqual([]);
      expect(events.cancelled).toEqual([]);
    });

    it('closes its calendar first on an Esc in its input', async () => {
      const events = noEvents();
      const openChanges: boolean[] = [];
      const screen = await render(
        <DialogHarness start={plainDate('2017-06-09')} events={events} openChanges={openChanges} />,
      );
      await screen.getByRole('button', { name: 'Pick a day in the calendar' }).click();
      await expect.element(screen.getByRole('grid', { name: /June 2017/ })).toBeVisible();
      // A page may focus the input while the calendar is open, such as through `inputRef`.
      const input = screen.getByTitle('Go to a date');
      input.element().focus();
      // The dialog focuses the input when it opens, so the press on the
      // calendar's button has committed. The Esc commits nothing more.
      const committed = [...events.committed];
      await userEvent.keyboard('{Escape}');
      expect(openChanges).toEqual([]);
      await expect.element(screen.getByRole('grid')).not.toBeInTheDocument();
      await expect.element(input).toHaveFocus();
      expect(openChanges).toEqual([]);
      expect(events.cancelled).toEqual([]);
      expect(events.committed).toEqual(committed);
    });

    it('leaves an Enter or an Esc during an IME composition to the composition', async () => {
      const events = noEvents();
      const screen = await render(<Harness start={plainDate('2017-06-09')} events={events} />);
      const input = screen.getByTitle('Go to a date');
      await userEvent.fill(input, '2017-0');
      for (const key of ['Enter', 'Escape']) {
        input
          .element()
          .dispatchEvent(new KeyboardEvent('keydown', { key, isComposing: true, bubbles: true }));
      }
      expect(events.committed).toEqual([]);
      expect(events.cancelled).toEqual([]);
      await expect.element(input).toHaveFocus();
      await expect.element(input).toHaveValue('2017-0');
    });

    it('shows its placeholder while empty', async () => {
      const screen = await render(<Harness start={undefined} events={noEvents()} />);
      await expect.element(screen.getByPlaceholder('YYYY-MM-DD')).toBeVisible();
    });

    it('throws for a value that is not a day', async () => {
      const call = async () => {
        await render(
          <DateField
            // oxlint-disable-next-line typescript/no-unsafe-type-assertion
            value={'2017-06-09' as unknown as Temporal.PlainDate}
            text='2017-06-09'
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
      await expect(call()).rejects.toThrow(
        new Error(
          `'value' must be a Temporal.PlainDate of @js-temporal/polyfill or undefined, got "2017-06-09"`,
        ),
      );
    });

    it('throws for a text that is not a string', async () => {
      const call = async () => {
        await render(
          <DateField
            value={undefined}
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
            value={undefined}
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
