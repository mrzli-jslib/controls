import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { RadioGroup, RadioGroupItem } from '../../src';

const meta: Meta<typeof RadioGroup<string>> = {
  title: 'Inputs/Radio group',
  component: RadioGroup,
  args: { 'aria-label': 'Order type', defaultValue: 'limit', onValueChange: fn() },
  // Named by the label around each, as Base UI documents. The rule does not
  // know that a RadioGroupItem is a control.
  render: (args) => (
    <RadioGroup {...args}>
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className='flex items-center gap-1.5 text-xs'>
        <RadioGroupItem value='limit' />
        Limit
      </label>
      {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control */}
      <label className='flex items-center gap-1.5 text-xs'>
        <RadioGroupItem value='market' />
        Market
      </label>
    </RadioGroup>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const PicksAnotherWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const market = canvas.getByRole('radio', { name: 'Market' });
    await userEvent.click(market);
    await expect(market).toBeChecked();
    await expect(args.onValueChange).toHaveBeenCalled();
  },
};

export const Disabled: Story = { args: { disabled: true } };
