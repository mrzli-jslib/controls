import { type ReactNode, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from '../../../src/ui/input-otp';
import { REGEXP_ONLY_DIGITS } from '../../../src/ui/input-otp-patterns';
import { effectiveOpacity } from '../effective-opacity';

interface CodeProps {
  readonly onChange?: (value: string) => void;
  readonly disabled?: boolean;
  readonly firstSlotClassName?: string;
}

// A field of four slots in two groups, which keeps its value itself.
function Code({ onChange, disabled, firstSlotClassName }: CodeProps): ReactNode {
  const [value, setValue] = useState('');
  return (
    <InputOTP
      maxLength={4}
      pattern={REGEXP_ONLY_DIGITS}
      value={value}
      onChange={(next) => {
        setValue(next);
        onChange?.(next);
      }}
      disabled={disabled}
      aria-label='Code'
      containerClassName='w-fit'
      data-testid='input'
    >
      <InputOTPGroup>
        <InputOTPSlot index={0} className={firstSlotClassName} data-testid='slot-0' />
        <InputOTPSlot index={1} data-testid='slot-1' />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={2} data-testid='slot-2' />
        <InputOTPSlot index={3} data-testid='slot-3' />
      </InputOTPGroup>
    </InputOTP>
  );
}

describe('input-otp', () => {
  describe('InputOTP()', () => {
    it('shows each typed character in its slot, and tells the code', async () => {
      const onChange = vi.fn<(value: string) => void>();
      const screen = await render(<Code onChange={onChange} />);
      await userEvent.click(screen.getByRole('textbox', { name: 'Code' }));
      await userEvent.keyboard('1234');
      await expect.element(screen.getByTestId('slot-0')).toHaveTextContent('1');
      await expect.element(screen.getByTestId('slot-3')).toHaveTextContent('4');
      expect(onChange).toHaveBeenLastCalledWith('1234');
    });

    it('takes only what its pattern allows', async () => {
      const screen = await render(<Code />);
      await userEvent.click(screen.getByRole('textbox', { name: 'Code' }));
      await userEvent.keyboard('a1');
      await expect.element(screen.getByRole('textbox')).toHaveValue('1');
    });

    it('dims its box while it is disabled', async () => {
      const screen = await render(<Code disabled />);
      expect(effectiveOpacity(screen.getByTestId('slot-0').element())).toBe(0.5);
    });
  });

  describe('InputOTPSlot()', () => {
    describe('valid', () => {
      it('is as tall as an input', async () => {
        const screen = await render(<Code />);
        expect(screen.getByTestId('slot-0').element().getBoundingClientRect().height).toBe(28);
      });

      it('marks the slot that the caret is at as active', async () => {
        const screen = await render(<Code />);
        await userEvent.click(screen.getByRole('textbox', { name: 'Code' }));
        await userEvent.keyboard('1');
        await expect.element(screen.getByTestId('slot-1')).toHaveAttribute('data-active', 'true');
        await expect.element(screen.getByTestId('slot-0')).toHaveAttribute('data-active', 'false');
      });

      it('has a border at its start only as the first slot of its group', async () => {
        const screen = await render(<Code />);
        const startBorder = (testId: string): string =>
          getComputedStyle(screen.getByTestId(testId).element()).borderLeftWidth;
        expect(startBorder('slot-0')).toBe('1px');
        expect(startBorder('slot-1')).toBe('0px');
        expect(startBorder('slot-2')).toBe('1px');
      });

      it('takes a corner of its caller over its own as the first slot', async () => {
        const screen = await render(<Code firstSlotClassName='rounded-l-[6px]' />);
        const style = getComputedStyle(screen.getByTestId('slot-0').element());
        expect(style.borderTopLeftRadius).toBe('6px');
      });

      it('takes a border of its caller over its own', async () => {
        const screen = await render(<Code firstSlotClassName='border-l-2' />);
        const style = getComputedStyle(screen.getByTestId('slot-0').element());
        expect(style.borderLeftWidth).toBe('2px');
      });
    });

    describe('throws', () => {
      interface InvalidExample {
        readonly description: string;
        readonly index: number;
        readonly message: string;
      }
      const INVALID_EXAMPLES: readonly InvalidExample[] = [
        {
          description: 'an index past the last slot',
          index: 2,
          message: `'index' must be an integer from 0 to 1, got 2`,
        },
        {
          description: 'a negative index',
          index: -1,
          message: `'index' must be an integer from 0 to 1, got -1`,
        },
        {
          description: 'an index that is not an integer',
          index: 0.5,
          message: `'index' must be an integer from 0 to 1, got 0.5`,
        },
      ];
      for (const { description, index, message } of INVALID_EXAMPLES) {
        it(description, async () => {
          const call = async () => {
            await render(
              <InputOTP maxLength={2}>
                <InputOTPGroup>
                  <InputOTPSlot index={index} />
                </InputOTPGroup>
              </InputOTP>,
            );
          };
          await expect(call()).rejects.toThrow(new Error(message));
        });
      }

      it('outside an InputOTP', async () => {
        const call = async () => {
          await render(<InputOTPSlot index={0} />);
        };
        await expect(call()).rejects.toThrow(
          new Error('InputOTPSlot must be used within an InputOTP'),
        );
      });
    });
  });

  describe('InputOTPSeparator()', () => {
    it('is a separator between the groups', async () => {
      const screen = await render(<Code />);
      await expect.element(screen.getByRole('separator')).toBeVisible();
    });

    it('takes a class of its caller beside its own', async () => {
      const screen = await render(
        <InputOTP maxLength={1}>
          <InputOTPSeparator className='px-2' />
        </InputOTP>,
      );
      const separator = screen.getByRole('separator').element();
      expect(getComputedStyle(separator).paddingLeft).toBe('8px');
      expect(getComputedStyle(separator).display).toBe('flex');
    });
  });
});
