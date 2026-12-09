import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, ReactElement } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';

import { RadioGroup, RadioGroupItem } from '../../src';

const OPTIONS = [
  { value: 'small', label: 'Small' },
  { value: 'large', label: 'Large' },
] as const;

// A group of the options, each item named by the label around it, as Base UI
// documents, and given the item props.
function renderRadioGroup(
  args: ComponentProps<typeof RadioGroup<string>>,
  itemProps: Omit<ComponentProps<typeof RadioGroupItem<string>>, 'value'>,
): ReactElement {
  return (
    <RadioGroup {...args}>
      {OPTIONS.map((option) => (
        <label key={option.value} className='flex items-center gap-1.5 text-xs'>
          <RadioGroupItem {...itemProps} value={option.value} />
          {option.label}
        </label>
      ))}
    </RadioGroup>
  );
}

const meta: Meta<typeof RadioGroup<string>> = {
  title: 'Inputs/Radio group',
  component: RadioGroup,
  args: { 'aria-label': 'Size', onValueChange: fn() },
  argTypes: {
    value: { control: 'inline-radio', options: OPTIONS.map((option) => option.value) },
  },
  render: (args) => renderRadioGroup(args, {}),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { value: 'small' },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return renderRadioGroup(
      {
        ...args,
        onValueChange: (value, eventDetails) => {
          args.onValueChange?.(value, eventDetails);
          updateArgs({ value });
        },
      },
      {},
    );
  },
};

export const PicksAnotherWhenClicked: Story = {
  args: { defaultValue: 'small' },
  play: async ({ args, canvas, userEvent }) => {
    const large = canvas.getByRole('radio', { name: 'Large' });
    await userEvent.click(large);
    await expect(large).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalled();
  },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'small' } };

// No option is picked, and the invalid items show their ring.
export const Invalid: Story = {
  render: (args) => renderRadioGroup(args, { 'aria-invalid': true }),
};
