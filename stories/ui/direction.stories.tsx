import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { DirectionProvider, Slider } from '../../src';

const meta = preview.meta({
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
});

// A slider that fills from the right, whose value the left arrow raises.
export const LeftArrowRaisesARightToLeftSlider = meta.story({
  play: async ({ canvas, userEvent }) => {
    const thumb = canvas.getByRole('slider', { name: 'Volume' });
    thumb.focus();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(thumb).toHaveValue('31');
  },
});

// The same slider, left to right, which fills from the left.
export const LeftToRight = meta.story({ args: { direction: 'ltr' } });
