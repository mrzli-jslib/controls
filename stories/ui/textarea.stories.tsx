import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';

import { Textarea } from '../../src';
import { useWriteBack } from '../playground';

const meta: Meta<typeof Textarea> = {
  title: 'Inputs/Textarea',
  component: Textarea,
  args: { placeholder: 'What the menu holds', className: 'w-96', onChange: fn() },
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: { value: '' },
  render: function Render(args) {
    const writeBack = useWriteBack<typeof args>();
    return (
      <Textarea
        {...args}
        onChange={writeBack('value', {
          action: args.onChange,
          toArg: (event) => event.target.value,
        })}
      />
    );
  },
};

// Its height grows with its text.
export const Filled: Story = {
  args: {
    defaultValue:
      'A summer menu composed from courses: the starters, the lightest first, then the mains and a dessert.\n\nThe last course is served cold.',
  },
};

export const Disabled: Story = { args: { disabled: true, defaultValue: 'Read-only text' } };

export const Invalid: Story = { args: { defaultValue: 'A wrong value', 'aria-invalid': true } };
