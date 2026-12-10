import { Inbox } from 'lucide-react';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import {
  Button,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '../../src';

const meta = preview.meta({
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
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('No messages')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Refresh' })).toBeVisible();
  },
});

export const WithoutBorder = meta.story({ args: { className: 'w-96' } });

export const PlainMedia = meta.story({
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
});
