import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { TextButton } from '../src';

const meta: Meta<typeof TextButton> = {
  title: 'Actions/Text button',
  component: TextButton,
  args: { children: 'Apple', title: 'Show its details', onClick: fn() },
  argTypes: {
    children: { control: 'text' },
    title: { control: 'text' },
    disabled: { control: 'boolean' },
  },
};

export default meta;

type Story = StoryObj<typeof meta>;

// The button as on a page: its text, title and state are the args.
export const Playground: Story = {};

export const CallsOnClickWhenClicked: Story = {
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Apple' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
};

export const Disabled: Story = { args: { disabled: true } };

// In the text of a sentence, as a name is in a table cell.
export const InText: Story = {
  render: (args) => (
    <p className='m-0'>
      Packed 14 crates of <TextButton {...args} /> on Monday.
    </p>
  ),
};
