import { type ReactNode, useState } from 'react';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { DraftField } from '../../src/draft-field';

interface Events {
  readonly applied: Array<string>;
  readonly done: Array<string>;
}

interface HarnessProps {
  readonly start: string;
  readonly events: Events;
  // Whether the page takes the text applied, else it keeps its value.
  readonly accepts?: boolean;
}

// The field with its value kept as a page keeps it.
function Harness({ start, events, accepts = true }: HarnessProps): ReactNode {
  const [value, setValue] = useState(start);
  return (
    <>
      <DraftField
        aria-label='Crates'
        value={value}
        onApply={(text) => {
          events.applied.push(text);
          if (accepts) {
            setValue(text);
          }
        }}
        onDone={() => {
          events.done.push(value);
        }}
      />
      <button
        type='button'
        onClick={() => {
          setValue('99');
        }}
      >
        Set 99
      </button>
    </>
  );
}

function noEvents(): Events {
  return { applied: [], done: [] };
}

describe('draft-field', () => {
  describe('DraftField()', () => {
    it('shows its value, and applies the text typed on Enter, taking the focus away', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='20' events={events} />);
      const input = screen.getByRole('textbox', { name: 'Crates' });
      await expect.element(input).toHaveValue('20');
      await userEvent.fill(input, '50');
      expect(events.applied).toEqual([]);
      await userEvent.keyboard('{Enter}');
      expect(events.applied).toEqual(['50']);
      await expect.element(input).toHaveValue('50');
      await expect.element(input).not.toHaveFocus();
    });

    it('applies the text typed when it loses the focus', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='20' events={events} />);
      await userEvent.fill(screen.getByRole('textbox', { name: 'Crates' }), '50');
      await userEvent.tab();
      expect(events.applied).toEqual(['50']);
    });

    it('puts back the applied text on Esc, applying nothing, and takes the focus away', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='20' events={events} />);
      const input = screen.getByRole('textbox', { name: 'Crates' });
      await userEvent.fill(input, '50');
      await userEvent.keyboard('{Escape}');
      expect(events.applied).toEqual([]);
      await expect.element(input).toHaveValue('20');
      await expect.element(input).not.toHaveFocus();
    });

    it('applies nothing when the text is as it was', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='20' events={events} />);
      const input = screen.getByRole('textbox', { name: 'Crates' });
      await userEvent.fill(input, '50');
      await userEvent.fill(input, '20');
      await userEvent.tab();
      expect(events.applied).toEqual([]);
    });

    it('shows its value again when the page does not accept the text applied', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='20' events={events} accepts={false} />);
      const input = screen.getByRole('textbox', { name: 'Crates' });
      await userEvent.fill(input, 'x');
      await userEvent.keyboard('{Enter}');
      expect(events.applied).toEqual(['x']);
      await expect.element(input).toHaveValue('20');
    });

    it('follows its value while it is not being edited', async () => {
      const screen = await render(<Harness start='20' events={noEvents()} />);
      await screen.getByRole('button', { name: 'Set 99' }).click();
      await expect.element(screen.getByRole('textbox', { name: 'Crates' })).toHaveValue('99');
    });

    it('is done after the text applies on Enter, and after Esc and the focus leaving without one', async () => {
      const events = noEvents();
      const screen = await render(<Harness start='20' events={events} />);
      const input = screen.getByRole('textbox', { name: 'Crates' });
      await userEvent.fill(input, '50');
      await userEvent.keyboard('{Enter}');
      expect(events.done).toEqual(['20']);
      await userEvent.fill(input, '60');
      await userEvent.keyboard('{Escape}');
      expect(events.done).toEqual(['20', '50']);
      await input.click();
      await userEvent.tab();
      expect(events.done).toEqual(['20', '50', '50']);
    });

    it("takes an input's props, such as its type", async () => {
      const screen = await render(
        <DraftField aria-label='Crates' type='number' value='20' onApply={() => undefined} />,
      );
      await expect.element(screen.getByRole('spinbutton', { name: 'Crates' })).toHaveValue(20);
    });

    it("runs a caller's onBlur and onKeyDown, and a key it prevents is not the field's", async () => {
      const seen = new Array<string>();
      const applied = new Array<string>();
      const screen = await render(
        <DraftField
          aria-label='Crates'
          value='20'
          onApply={(text) => {
            applied.push(text);
          }}
          onKeyDown={(event) => {
            seen.push(event.key);
            if (event.key === 'Enter') {
              event.preventDefault();
            }
          }}
          onBlur={() => {
            seen.push('blur');
          }}
        />,
      );
      const input = screen.getByRole('textbox', { name: 'Crates' });
      await userEvent.fill(input, '50');
      await userEvent.keyboard('{Enter}');
      await expect.element(input).toHaveFocus();
      expect(applied).toEqual([]);
      await userEvent.tab();
      expect(seen).toEqual(['Enter', 'Tab', 'blur']);
      expect(applied).toEqual(['50']);
    });

    it('throws for a value that is not a string', async () => {
      const call = async () => {
        // The value is not a string, to check the field's guard.
        // oxlint-disable-next-line typescript/no-unsafe-type-assertion
        await render(<DraftField value={20 as unknown as string} onApply={() => undefined} />);
      };
      await expect(call()).rejects.toThrow(new Error("'value' must be a string, got 20"));
    });
  });
});
