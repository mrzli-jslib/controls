import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, ReactElement, ReactNode } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect, screen, waitFor } from 'storybook/test';

import { HoverCard, HoverCardContent, HoverCardTrigger } from '../../src';
import type { HoverCardContentProps } from '../../src';

// The hover card's props, and where its content stands beside the link.
type HoverCardArgs = ComponentProps<typeof HoverCard> &
  Pick<HoverCardContentProps, 'side' | 'align'>;

const meta: Meta<HoverCardArgs> = {
  title: 'Overlays/Hover card',
  component: HoverCard,
  parameters: { layout: 'fullscreen' },
  argTypes: {
    side: { control: 'select', options: ['top', 'right', 'bottom', 'left'] },
    align: { control: 'select', options: ['start', 'center', 'end'] },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A sentence with a link that shows a card about a fruit.
function FruitHoverCard({ side, align, ...props }: HoverCardArgs): ReactNode {
  return (
    <p className='m-4 text-xs'>
      The list holds{' '}
      <HoverCard {...props}>
        <HoverCardTrigger href='#apple' delay={300} className='underline'>
          Apple
        </HoverCardTrigger>
        <HoverCardContent side={side} align={align}>
          <div className='flex flex-col gap-1'>
            <span className='font-medium'>A round fruit</span>
            <span className='text-muted-foreground'>It grows on trees.</span>
          </div>
        </HoverCardContent>
      </HoverCard>{' '}
      and two more.
    </p>
  );
}

// Writes each change of `open` back to the args, so that the panel shows it.
function HoverCardPlayground(args: HoverCardArgs): ReactElement {
  const [, updateArgs] = useArgs();
  return (
    <FruitHoverCard
      {...args}
      onOpenChange={(open) => {
        updateArgs({ open });
      }}
    />
  );
}

// Starts closed. Resting the pointer on the link and the Open control in the
// panel both open it.
export const Playground: Story = {
  args: { open: false, side: 'bottom', align: 'center' },
  render: HoverCardPlayground,
};

// Shown while the pointer rests on the link, or it has the focus.
export const OnHover: Story = {
  render: () => <FruitHoverCard />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.hover(canvas.getByRole('link', { name: 'Apple' }));
    const content = await screen.findByText('A round fruit');
    // It fades in, so it is visible once the animation has started to show it.
    await waitFor(async () => {
      await expect(content).toBeVisible();
    });
  },
};
