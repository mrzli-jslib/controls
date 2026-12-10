import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Checkbox, Input, Label } from '../../src';

const meta = preview.meta({
  title: 'Forms/Label',
  component: Label,
});

export const WithInput = meta.story({
  render: () => (
    <div className='flex w-48 flex-col gap-1.5'>
      <Label htmlFor='fruit'>Fruit</Label>
      <Input id='fruit' />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('textbox', { name: 'Fruit' })).toBeVisible();
  },
});

// Dimmed, since the checkbox before it, which has the peer class, is disabled.
export const WithDisabledCheckbox = meta.story({
  render: () => (
    <div className='flex items-center gap-2'>
      <Checkbox id='grid' disabled />
      <Label htmlFor='grid'>Show the grid</Label>
    </div>
  ),
});
