import type { Meta, StoryObj } from '@storybook/react-vite';
import { Minus, Plus } from 'lucide-react';
import { expect, fn } from 'storybook/test';

import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText, Input } from '../../src';

const meta: Meta<typeof ButtonGroup> = {
  title: 'Actions/Button group',
  component: ButtonGroup,
  args: { 'aria-label': 'Zoom' },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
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
};

export const Vertical: Story = {
  args: { orientation: 'vertical' },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant='outline'>Top</Button>
      <Button variant='outline'>Bottom</Button>
    </ButtonGroup>
  ),
};

export const WithSeparator: Story = {
  render: (args) => (
    <ButtonGroup {...args}>
      <Button variant='secondary'>Save</Button>
      <ButtonGroupSeparator />
      <Button variant='secondary'>Discard</Button>
    </ButtonGroup>
  ),
};

export const WithTextAndInput: Story = {
  render: (args) => (
    <ButtonGroup {...args} className='w-72'>
      <ButtonGroupText>https://</ButtonGroupText>
      <Input aria-label='Address' defaultValue='example.com' />
      <Button variant='outline'>Go</Button>
    </ButtonGroup>
  ),
};
