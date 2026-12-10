import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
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

const meta = preview.meta({
  title: 'Data display/Card',
  component: Card,
  render: (args) => (
    <Card {...args} className='w-72'>
      <CardHeader>
        <CardTitle>Favorites</CardTitle>
        <CardDescription>The fruits you like.</CardDescription>
        <CardAction>
          <Button size='xs'>Add</Button>
        </CardAction>
      </CardHeader>
      <CardContent>Apple, Cherry</CardContent>
      <CardFooter>12 fruits</CardFooter>
    </Card>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('Favorites')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Add' })).toBeVisible();
  },
});

export const Small = meta.story({ args: { size: 'sm' } });
