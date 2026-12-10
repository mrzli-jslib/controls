import type { ReactNode } from 'react';
import { expect, userEvent } from 'storybook/test';

import preview from '../../.storybook/preview';
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
  REGEXP_ONLY_DIGITS,
  REGEXP_ONLY_DIGITS_AND_CHARS,
} from '../../src';
import type { InputOTPProps } from '../../src';
import { useWriteBack } from '../playground';

// The props of a field that takes its slots as children, the form that the
// stories use, rather than input-otp's render function.
type CodeArgs = Extract<InputOTPProps, { readonly children: ReactNode }>;

// A field of six slots in two groups of three.
function SixSlots(args: CodeArgs) {
  return (
    <InputOTP {...args}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
      </InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup>
        <InputOTPSlot index={3} />
        <InputOTPSlot index={4} />
        <InputOTPSlot index={5} />
      </InputOTPGroup>
    </InputOTP>
  );
}

const meta = preview.type<{ args: CodeArgs }>().meta({
  title: 'Inputs/Input OTP',
  component: InputOTP,
  args: { maxLength: 6, pattern: REGEXP_ONLY_DIGITS, 'aria-label': 'Code', children: undefined },
  render: (args) => <SixSlots {...args} />,
});

// A code field as on a page: the typed code is the `value` arg, which the
// Controls panel edits and typing writes back.
export const Playground = meta.story({
  args: { value: '' },
  render: function Render(args) {
    const writeBack = useWriteBack<typeof args>();
    return <SixSlots {...args} onChange={writeBack('value')} />;
  },
});

export const FilledWhenTyped = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('textbox', { name: 'Code' }));
    await userEvent.keyboard('123456');
    await expect(canvas.getByRole('textbox')).toHaveValue('123456');
  },
});

export const LettersAndDigits = meta.story({
  args: { maxLength: 4, pattern: REGEXP_ONLY_DIGITS_AND_CHARS, inputMode: 'text' },
  render: (args) => (
    <InputOTP {...args}>
      <InputOTPGroup>
        <InputOTPSlot index={0} />
        <InputOTPSlot index={1} />
        <InputOTPSlot index={2} />
        <InputOTPSlot index={3} />
      </InputOTPGroup>
    </InputOTP>
  ),
});

export const Invalid = meta.story({
  args: { maxLength: 4 },
  render: (args) => (
    <InputOTP {...args}>
      <InputOTPGroup>
        <InputOTPSlot index={0} aria-invalid />
        <InputOTPSlot index={1} aria-invalid />
        <InputOTPSlot index={2} aria-invalid />
        <InputOTPSlot index={3} aria-invalid />
      </InputOTPGroup>
    </InputOTP>
  ),
});

export const Disabled = meta.story({ args: { disabled: true } });
