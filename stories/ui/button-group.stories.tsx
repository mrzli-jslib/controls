import { Minus, Plus } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText, Input } from '../../src';

const meta = preview.meta({
  title: 'Actions/Button group',
  component: ButtonGroup,
  args: { 'aria-label': 'Zoom' },
});

export const Default = meta.story({
  render: (args) => {
    const onClick = fn();
    return (
      <ButtonGroup {...args}>
        <Button variant='outline' size='icon' aria-label='Zoom out' onClick={onClick}>
          <Minus />
        </Button>
        <Button variant='outline' size='icon' aria-label='Zoom in' onClick={onClick}>
          <Plus />
        </Button>
      </ButtonGroup>
    );
  },
  play: async ({ canvas, userEvent }) => {
    const zoomIn = canvas.getByRole('button', { name: 'Zoom in' });
    await userEvent.click(zoomIn);
    await expect(zoomIn).toBeVisible();
  },
});

export const Vertical = meta.story({
  args: { orientation: 'vertical' },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant='outline'>Top</Button>
      <Button variant='outline'>Bottom</Button>
    </ButtonGroup>
  ),
});

export const WithSeparator = meta.story({
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant='secondary'>Save</Button>
      <ButtonGroupSeparator />
      <Button variant='secondary'>Discard</Button>
    </ButtonGroup>
  ),
});

export const WithTextAndInput = meta.story({
  render: (args) => (
    <ButtonGroup {...args} className='w-72'>
      <ButtonGroupText>https://</ButtonGroupText>
      <Input aria-label='Address' defaultValue='example.com' />
      <Button variant='outline'>Go</Button>
    </ButtonGroup>
  ),
});
