import type { Meta, StoryObj } from '@storybook/react-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn } from 'storybook/test';

import { Slider } from '../../src';

const meta: Meta<typeof Slider<number>> = {
  title: 'Inputs/Slider',
  component: Slider,
  args: { defaultValue: 30, onValueChange: fn(), getThumbAriaLabel: () => 'Volume' },
  render: (args) => <Slider {...args} className='w-48' />,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { defaultValue: undefined, value: 30, min: 0, max: 100, step: 1 },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Slider
        {...args}
        className='w-48'
        onValueChange={(value, eventDetails) => {
          args.onValueChange?.(value, eventDetails);
          updateArgs({ value });
        }}
      />
    );
  },
};

export const MovesWithArrowKeys: Story = {
  play: async ({ args, canvas, userEvent }) => {
    const thumb = canvas.getByRole('slider', { name: 'Volume' });
    thumb.focus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(thumb).toHaveValue('31');
    await expect(args.onValueChange).toHaveBeenCalled();
  },
};

export const Disabled: Story = { args: { disabled: true } };

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => <Slider {...args} className='h-40' />,
};

export const Range: Story = {
  render: () => (
    <Slider
      defaultValue={[20, 60]}
      className='w-48'
      getThumbAriaLabel={(index) => (index === 0 ? 'From' : 'To')}
    />
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('slider', { name: 'From' })).toHaveValue('20');
    await expect(canvas.getByRole('slider', { name: 'To' })).toHaveValue('60');
  },
};
