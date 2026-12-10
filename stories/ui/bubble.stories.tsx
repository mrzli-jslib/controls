import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import {
  BUBBLE_VARIANTS,
  Bubble,
  BubbleContent,
  BubbleGroup,
  BubbleReactions,
  Message,
  MessageContent,
} from '../../src';

const meta = preview.meta({
  title: 'Chat/Bubble',
  component: Bubble,
  render: (args) => (
    <Bubble {...args}>
      <BubbleContent>The plums are ripe.</BubbleContent>
    </Bubble>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('The plums are ripe.')).toBeVisible();
  },
});

export const Looks = meta.story({
  render: () => (
    <BubbleGroup>
      {BUBBLE_VARIANTS.map((variant) => (
        <Bubble key={variant} variant={variant}>
          <BubbleContent>{variant}</BubbleContent>
        </Bubble>
      ))}
    </BubbleGroup>
  ),
});

export const AtTheEnd = meta.story({ args: { align: 'end', variant: 'muted' } });

export const WithReactions = meta.story({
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
});

export const AsALink = meta.story({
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
});

export const InAMessageAtTheEnd = meta.story({
  render: () => (
    <Message align='end'>
      <MessageContent>
        <Bubble>
          <BubbleContent>Pears next week.</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  ),
});
