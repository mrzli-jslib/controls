import { TriangleAlert } from 'lucide-react';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from '../../src';

const meta = preview.meta({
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
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('alert')).toHaveTextContent(/The save failed/);
  },
});

export const Destructive = meta.story({ args: { variant: 'destructive' } });
