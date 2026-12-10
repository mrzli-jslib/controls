import { useState } from 'react';
import { expect, fn } from 'storybook/test';

import preview from '../.storybook/preview';
import { DraftField, type DraftFieldProps } from '../src';
import { useWriteBack } from './playground';

const meta = preview.meta({
  title: 'Inputs/Draft field',
  component: DraftField,
  args: { 'aria-label': 'Crates', value: '20', onApply: fn(), onDone: fn(), className: 'w-24' },
  argTypes: {
    type: { control: 'inline-radio', options: ['text', 'number'] },
    min: { control: 'number' },
    max: { control: 'number' },
    disabled: { control: 'boolean' },
  },
});

// The field to type in: Enter applies the text, which becomes the `value` arg, and Esc puts back
// the applied one.
export const Playground = meta.story({
  render: function Render(args) {
    const writeBack = useWriteBack<typeof args>();
    return <DraftField {...args} onApply={writeBack('value', { action: args.onApply })} />;
  },
});

// The field with its value kept as a page keeps it: the text applied becomes the value. The
// stories with a `play` keep it in state, since Vitest does not write args back.
function Kept(args: DraftFieldProps) {
  const [value, setValue] = useState(args.value);
  return (
    <DraftField
      {...args}
      value={value}
      onApply={(text) => {
        args.onApply(text);
        setValue(text);
      }}
    />
  );
}

export const AppliesTextOnEnter = meta.story({
  render: (args) => <Kept {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Crates' });
    await userEvent.clear(field);
    await userEvent.type(field, '50{Enter}');
    await expect(args.onApply).toHaveBeenCalledWith('50');
    await expect(field).toHaveValue('50');
  },
});

export const PutsBackAppliedTextOnEscape = meta.story({
  render: (args) => <Kept {...args} />,
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Crates' });
    await userEvent.clear(field);
    await userEvent.type(field, '50{Escape}');
    await expect(args.onApply).not.toHaveBeenCalled();
    await expect(field).toHaveValue('20');
  },
});

// The page does not accept the text applied, so the field shows its value again.
export const ShowsValueAgainWhenPageRejectsText = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    const field = canvas.getByRole('textbox', { name: 'Crates' });
    await userEvent.clear(field);
    await userEvent.type(field, 'x{Enter}');
    await expect(args.onApply).toHaveBeenCalledWith('x');
    await expect(field).toHaveValue('20');
  },
});

export const Disabled = meta.story({ args: { disabled: true } });

export const Numeric = meta.story({ args: { type: 'number' } });
