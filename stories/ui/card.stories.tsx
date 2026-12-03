import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../src';

const meta: Meta<typeof Card> = {
  title: 'Data display/Card',
  component: Card,
  render: (args) => (
    <Card {...args} className='w-72'>
      <CardHeader>
        <CardTitle>Watchlist</CardTitle>
        <CardDescription>The symbols you follow.</CardDescription>
        <CardAction>
          <Button size='xs'>Add</Button>
        </CardAction>
      </CardHeader>
      <CardContent>AAPL, MSFT</CardContent>
      <CardFooter>12 symbols</CardFooter>
    </Card>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Watchlist')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Add' })).toBeVisible();
  },
};

export const Small: Story = { args: { size: 'sm' } };
