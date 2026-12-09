import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';

import { RadioGroup, RadioGroupItem } from '../../src';

const meta: Meta<typeof RadioGroup<string>> = {
  title: 'Inputs/Radio group',
  component: RadioGroup,
  args: { 'aria-label': 'Size', onValueChange: fn() },
  argTypes: { value: { control: 'inline-radio', options: ['small', 'large'] } },
  // Named by the label around each, as Base UI documents. The rule does not
  // know that a RadioGroupItem is a control.
  render: (args) => (
    <RadioGroup {...args}>
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className='flex items-center gap-1.5 text-xs'>
        <RadioGroupItem value='small' />
        Small
      </label>
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className='flex items-center gap-1.5 text-xs'>
        <RadioGroupItem value='large' />
        Large
      </label>
    </RadioGroup>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { value: 'small' },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <RadioGroup
        {...args}
        onValueChange={(value, eventDetails) => {
          args.onValueChange?.(value, eventDetails);
          updateArgs({ value });
        }}
      >
        {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
        <label className='flex items-center gap-1.5 text-xs'>
          <RadioGroupItem value='small' />
          Small
        </label>
        {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
        <label className='flex items-center gap-1.5 text-xs'>
          <RadioGroupItem value='large' />
          Large
        </label>
      </RadioGroup>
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
  render: (args) => (
    <RadioGroup {...args}>
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className='flex items-center gap-1.5 text-xs'>
        <RadioGroupItem value='small' aria-invalid />
        Small
      </label>
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className='flex items-center gap-1.5 text-xs'>
        <RadioGroupItem value='large' aria-invalid />
        Large
      </label>
    </RadioGroup>
  ),
};
