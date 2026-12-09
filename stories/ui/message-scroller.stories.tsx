import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { expect, userEvent, waitFor } from 'storybook/test';

import {
  Bubble,
  BubbleContent,
  Button,
  Message,
  MessageContent,
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from '../../src';

interface Turn {
  readonly id: string;
  readonly fromUser: boolean;
  readonly text: string;
}

const FRUITS = ['apples', 'pears', 'plums', 'cherries', 'grapes', 'figs', 'lemons', 'mangoes'];

const TURNS: readonly Turn[] = FRUITS.flatMap((fruit, index) => [
  { id: `q${index}`, fromUser: true, text: `Are ${fruit} in season?` },
  { id: `a${index}`, fromUser: false, text: `Yes, ${fruit} are in season in the autumn.` },
]);

// The provider's settings, and the turns and the content below the scroller,
// which are the story's own.
interface TranscriptProps extends Omit<ComponentProps<typeof MessageScrollerProvider>, 'children'> {
  readonly turns: readonly Turn[];
  readonly children?: ReactNode;
}

function Transcript({ turns, children, ...settings }: TranscriptProps): ReactNode {
  return (
    <div className='flex h-72 w-80 flex-col gap-2'>
      <div className='min-h-0 flex-1 border border-border'>
        <MessageScrollerProvider {...settings}>
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className='p-2'>
                {turns.map((turn) => (
                  <MessageScrollerItem
                    key={turn.id}
                    messageId={turn.id}
                    scrollAnchor={turn.fromUser}
                  >
                    <Message align={turn.fromUser ? 'end' : 'start'}>
                      <MessageContent>
                        <Bubble variant={turn.fromUser ? 'default' : 'muted'}>
                          <BubbleContent>{turn.text}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton direction='start' />
            <MessageScrollerButton />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
      {children}
    </div>
  );
}

// The provider applies `defaultScrollPosition` when its messages first
// render, so the tree is keyed on it, and a change in the panel mounts it
// again from the new position.
const meta: Meta<typeof MessageScrollerProvider> = {
  title: 'Chat/Message scroller',
  component: MessageScrollerProvider,
  args: { defaultScrollPosition: 'end', autoScroll: false },
  argTypes: {
    children: { control: false },
    defaultScrollPosition: { control: 'inline-radio', options: ['start', 'end', 'last-anchor'] },
    autoScroll: { control: 'boolean' },
  },
  render: ({ children: _children, ...settings }) => (
    <Transcript key={settings.defaultScrollPosition} turns={TURNS} {...settings} />
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const ScrolledToTheEndByItsButton: Story = {
  args: { defaultScrollPosition: 'start' },
  play: async ({ canvas }) => {
    const button = canvas.getByRole('button', { name: 'Scroll to end' });
    await waitFor(async () => {
      await expect(button).toHaveAttribute('data-active', 'true');
    });
    await userEvent.click(button);
    await waitFor(async () => {
      await expect(
        canvas.getByRole('button', { name: 'Scroll to start', hidden: true }),
      ).toHaveAttribute('data-active', 'true');
    });
  },
};

function Growing(): ReactNode {
  const [turns, setTurns] = useState<readonly Turn[]>(TURNS.slice(0, 4));
  return (
    <Transcript turns={turns} autoScroll>
      <Button
        variant='outline'
        onClick={() => {
          setTurns((current) => [
            ...current,
            { id: `n${current.length}`, fromUser: false, text: `Note ${current.length + 1}.` },
          ]);
        }}
      >
        Add a message
      </Button>
    </Transcript>
  );
}

export const FollowingNewMessages: Story = {
  parameters: { controls: { disable: true } },
  render: () => <Growing />,
};
