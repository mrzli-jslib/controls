import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, screen, waitFor } from 'storybook/test';

import { HoverCard, HoverCardContent, HoverCardTrigger } from '../../src';

const meta: Meta<typeof HoverCard> = {
  title: 'Overlays/Hover card',
  component: HoverCard,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

// Shown while the pointer rests on the link, or it has the focus.
export const OnHover: Story = {
  render: () => (
    <p className='m-4 text-xs'>
      The list holds{' '}
      <HoverCard>
        <HoverCardTrigger href='#apple' delay={300} className='underline'>
          Apple
        </HoverCardTrigger>
        <HoverCardContent>
          <div className='flex flex-col gap-1'>
            <span className='font-medium'>A round fruit</span>
            <span className='text-muted-foreground'>It grows on trees.</span>
          </div>
        </HoverCardContent>
      </HoverCard>{' '}
      and two more.
    </p>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('link', { name: 'Apple' }));
    const content = await screen.findByText('A round fruit');
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(content).toBeVisible();
    });
  },
};

// Open from the start, at the right of its link, aligned to its start.
export const OpenAtRight: Story = {
  render: () => (
    <div className='m-4 text-xs'>
      <HoverCard defaultOpen>
        <HoverCardTrigger href='#cherry' className='underline'>
          Cherry
        </HoverCardTrigger>
        <HoverCardContent side='right' align='start' className='w-56'>
          A sweet fruit with a dark red skin.
        </HoverCardContent>
      </HoverCard>
    </div>
  ),
};
