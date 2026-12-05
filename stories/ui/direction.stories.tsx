import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import { DirectionProvider, Slider } from '../../src';

const meta: Meta<typeof DirectionProvider> = {
  title: 'Layout/Direction',
  component: DirectionProvider,
  args: { direction: 'rtl' },
  render: (args) => (
    <div dir={args.direction}>
      <DirectionProvider {...args}>
        <Slider defaultValue={30} getThumbAriaLabel={() => 'Volume'} className='w-48' />
      </DirectionProvider>
    </div>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

// A slider that fills from the right, whose value the left arrow raises.
export const LeftArrowRaisesARightToLeftSlider: Story = {
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole('slider', { name: 'Volume' });
    thumb.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(thumb).toHaveValue('31');
  },
};

// The same slider, left to right, which fills from the left.
export const LeftToRight: Story = { args: { direction: 'ltr' } };
