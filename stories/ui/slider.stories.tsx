import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { Slider } from '../../src';
import { useWriteBack } from '../playground';

const meta: Meta<typeof Slider<number>> = {
  title: 'Inputs/Slider',
  component: Slider,
  args: { defaultValue: 30, onValueChange: fn(), getThumbAriaLabel: () => 'Volume' },
  render: (args) => <Slider {...args} className='w-48' />,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    defaultValue: undefined,
    value: 30,
    min: 0,
    max: 100,
    step: 1,
    getThumbAriaValueText: (value) => `${value} percent`,
    getThumbLabel: (value) => `${value}%`,
  },
  render: function Render(args) {
    const writeBack = useWriteBack<typeof args>();
    return (
      <Slider
        {...args}
        className='mt-10 w-48'
        onValueChange={writeBack('value', { action: args.onValueChange })}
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

export const ShowsThumbLabelOnFocus: Story = {
  args: {
    getThumbAriaValueText: (value) => `${value} percent`,
    getThumbLabel: (value) => `${value}%`,
  },
  render: (args) => <Slider {...args} className='mt-10 w-48' />,
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole('slider', { name: 'Volume' });
    await expect(thumb).toHaveAttribute('aria-valuetext', '30 percent');
    await expect(canvas.getByText('30%')).not.toBeVisible();
    await userEvent.tab();
    await expect(thumb).toHaveFocus();
    await expect(canvas.getByText('30%')).toBeVisible();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByText('31%')).toBeVisible();
  },
};
