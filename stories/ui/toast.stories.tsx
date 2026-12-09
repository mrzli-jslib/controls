import type { Meta, StoryObj } from '@storybook/react-vite';
import { useEffect, useState } from 'react';
import { expect, screen, waitFor } from 'storybook/test';

import { Button, createToastManager, Toaster, useToastManager } from '../../src';

const meta: Meta<typeof Toaster> = {
  title: 'Feedback/Toast',
  component: Toaster,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A button that shows a toast through the Toaster around it.
function SaveButton() {
  const { add } = useToastManager();
  return (
    <Button
      variant='outline'
      className='m-4'
      onClick={() => add({ title: 'Saved', description: 'The list is on the disk.' })}
    >
      Save
    </Button>
  );
}

// The Toaster's settings: how many toasts show at once, and how long each stays
// (0 keeps it until it is closed). Save shows one through the Toaster around it.
export const Playground: Story = {
  args: { limit: 3, timeout: 5000 },
  argTypes: { children: { control: false }, toastManager: { control: false } },
  render: (args) => (
    <Toaster {...args}>
      <SaveButton />
    </Toaster>
  ),
};

export const ShowsAToastWhenClicked: Story = {
  render: () => (
    <Toaster>
      <SaveButton />
    </Toaster>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Save' }));
    const title = await screen.findByText('Saved');
    // It slides in, so it is visible once the transition has started to show it.
    await waitFor(async () => {
      await expect(title).toBeVisible();
    });
  },
};

// Toasts that a manager outside the tree shows when the story opens, one of
// each type that has an icon, which stay until they are closed. They stack,
// and spread out while the pointer rests on them. The limit lets all five
// show, where 3 would hide the oldest.
function EveryTypeToaster() {
  const [toasts] = useState(createToastManager);
  useEffect(() => {
    for (const type of ['success', 'info', 'warning', 'error', 'loading']) {
      toasts.add({ title: `A toast of the ${type} type`, type, timeout: 0 });
    }
  }, [toasts]);
  return <Toaster toastManager={toasts} limit={5} />;
}

export const EveryType: Story = { render: () => <EveryTypeToaster /> };

// A toast with an Undo action, which stays until it is closed.
function WithActionToaster() {
  const [toasts] = useState(createToastManager);
  useEffect(() => {
    toasts.add({
      title: 'Deleted the list',
      description: 'Its fruits stay in the other lists.',
      timeout: 0,
      actionProps: { children: 'Undo' },
    });
  }, [toasts]);
  return <Toaster toastManager={toasts} />;
}

export const WithAction: Story = { render: () => <WithActionToaster /> };
