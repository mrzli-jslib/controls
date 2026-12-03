import type { Meta, StoryObj } from '@storybook/react-vite';
import { TriangleAlert } from 'lucide-react';
import { expect } from 'storybook/test';

import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from '../../src';

const meta: Meta<typeof Alert> = {
  title: 'Feedback/Alert',
  component: Alert,
  render: (args) => (
    <Alert {...args} className='w-96'>
      <TriangleAlert />
      <AlertTitle>The save failed</AlertTitle>
      <AlertDescription>Check the connection and try again.</AlertDescription>
      <AlertAction>
        <Button size='xs'>Retry</Button>
      </AlertAction>
    </Alert>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent(/The save failed/);
  },
};

export const Destructive: Story = { args: { variant: 'destructive' } };
