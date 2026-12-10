import { expect, fn } from 'storybook/test';

import preview from '../.storybook/preview';
import { TextButton } from '../src';

const meta = preview.meta({
  title: 'Actions/Text button',
  component: TextButton,
  args: { children: 'Apple', title: 'Show its details', onClick: fn() },
  argTypes: {
    children: { control: 'text' },
    title: { control: 'text' },
    disabled: { control: 'boolean' },
  },
});

// The button as on a page: its text, title and state are the args.
export const Playground = meta.story();

export const CallsOnClickWhenClicked = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Apple' }));
    await expect(args.onClick).toHaveBeenCalledOnce();
  },
});

export const Disabled = meta.story({ args: { disabled: true } });

// In the text of a sentence, as a name is in a table cell.
export const InText = meta.story({
  render: (args) => (
    <p className='m-0'>
      Packed 14 crates of <TextButton {...args} /> on Monday.
    </p>
  ),
});
