import type { Meta, StoryObj } from '@storybook/react-vite';
import { Inbox } from 'lucide-react';
import { expect } from 'storybook/test';

import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../../src';

const meta: Meta<typeof Empty> = {
  title: 'Data display/Empty',
  component: Empty,
  args: { className: 'w-96 border' },
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia variant='icon'>
          <Inbox />
        </EmptyMedia>
        <EmptyTitle>No messages</EmptyTitle>
        <EmptyDescription>New messages show up here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size='sm'>Refresh</Button>
      </EmptyContent>
    </Empty>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No messages')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Refresh' })).toBeVisible();
  },
};

export const WithoutBorder: Story = { args: { className: 'w-96' } };

export const PlainMedia: Story = {
  render: (args) => (
    <Empty {...args}>
      <EmptyHeader>
        <EmptyMedia>
          <Inbox className='size-8' />
        </EmptyMedia>
        <EmptyTitle>No messages</EmptyTitle>
      </EmptyHeader>
    </Empty>
  ),
};
