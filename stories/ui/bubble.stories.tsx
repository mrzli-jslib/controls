import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import {
  BUBBLE_VARIANTS,
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
  Message,
  MessageContent,
} from '../../src';

const meta: Meta<typeof Bubble> = {
  title: 'Chat/Bubble',
  component: Bubble,
  render: (args) => (
    <Bubble {...args}>
      <BubbleContent>The plums are ripe.</BubbleContent>
    </Bubble>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('The plums are ripe.')).toBeVisible();
  },
};

export const Looks: Story = {
  render: () => (
    <BubbleGroup>
      {BUBBLE_VARIANTS.map((variant) => (
        <Bubble key={variant} variant={variant}>
          <BubbleContent>{variant}</BubbleContent>
        </Bubble>
      ))}
    </BubbleGroup>
  ),
};

export const AtTheEnd: Story = { args: { align: 'end', variant: 'muted' } };

export const WithReactions: Story = {
  render: () => (
    <div className='pb-3'>
      <Bubble variant='muted'>
        <BubbleContent>Who wants the last peach?</BubbleContent>
        <BubbleReactions>
          <span>+3</span>
        </BubbleReactions>
      </Bubble>
    </div>
  ),
};

export const AsALink: Story = {
  render: () => (
    <Bubble variant='outline'>
      {/* The link's text is the content's children, which the rule cannot see. */}
      {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
      <BubbleContent render={<a href='#plum-cake' />}>Plum cake</BubbleContent>
    </Bubble>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: 'Plum cake' })).toBeVisible();
  },
};

export const InAMessageAtTheEnd: Story = {
  render: () => (
    <Message align='end'>
      <MessageContent>
        <Bubble>
          <BubbleContent>Pears next week.</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  ),
};
