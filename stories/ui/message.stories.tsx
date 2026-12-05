import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import {
  Avatar,
  AvatarFallback,
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageGroup,
  MessageHeader,
} from '../../src';

const meta: Meta<typeof Message> = {
  title: 'Chat/Message',
  component: Message,
  render: (args) => (
    <Message {...args}>
      <MessageAvatar>
        <Avatar>
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
      </MessageAvatar>
      <MessageContent>
        <MessageHeader>Ada, 10:41</MessageHeader>
        <div className='w-fit bg-muted px-2 py-1'>Which fruit is in season?</div>
        <MessageFooter>Delivered</MessageFooter>
      </MessageContent>
    </Message>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const AtTheStart: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Which fruit is in season?')).toBeVisible();
  },
};

export const AtTheEnd: Story = { args: { align: 'end' } };

export const Conversation: Story = {
  render: () => (
    <MessageGroup>
      <Message>
        <MessageContent>
          <div className='w-fit bg-muted px-2 py-1'>Which fruit is in season?</div>
        </MessageContent>
      </Message>
      <Message align='end'>
        <MessageContent>
          <div className='w-fit bg-primary px-2 py-1 text-primary-foreground'>Plums.</div>
          <MessageFooter>Read, 10:43</MessageFooter>
        </MessageContent>
      </Message>
    </MessageGroup>
  ),
};
