import { ChevronLeft, ChevronRight } from 'lucide-react';
import { fn } from 'storybook/test';

import preview from '../../.storybook/preview';
import { Button, Input, NativeSelect, NativeSelectOption } from '../../src';
import { useWriteBack } from '../playground';

const meta = preview.meta({
  title: 'Inputs/Input',
  component: Input,
  args: {
    placeholder: "A new list's name",
    className: 'w-48',
    onChange: fn(),
  },
  // The browser offers no autofill. It is not an arg, because TypeScript
  // cannot take the many values of `autoComplete` there (TS2590, a union too
  // complex).
  render: (args) => <Input autoComplete='off' {...args} />,
});

export const Playground = meta.story({
  args: { value: '' },
  render: function Render(args) {
    const writeBack = useWriteBack<typeof args>();
    return (
      <Input
        autoComplete='off'
        {...args}
        onChange={writeBack('value', {
          action: args.onChange,
          toArg: (event) => event.target.value,
        })}
      />
    );
  },
});

export const NumberField = meta.story({
  args: { type: 'number', min: 1, defaultValue: '5', className: 'w-14' },
});

export const Disabled = meta.story({ args: { disabled: true } });

export const Invalid = meta.story({ args: { defaultValue: '2024-13-45', 'aria-invalid': true } });

// In a toolbar: a field, a select and the buttons are as tall, so they line up.
export const InAToolbar = meta.story({
  render: () => (
    <div className='flex items-center gap-1'>
      <Input aria-label='Fruit' className='w-[90px]' defaultValue='Plum' />
      <Button variant='outline' size='icon' aria-label='The day before'>
        <ChevronLeft />
      </Button>
      <Input aria-label='Days' type='number' className='w-14 pr-1' defaultValue='5' />
      <Button variant='outline' size='icon' aria-label='The day after'>
        <ChevronRight />
      </Button>
      <NativeSelect aria-label='Measure' defaultValue='weight'>
        <NativeSelectOption value='height'>Height</NativeSelectOption>
        <NativeSelectOption value='weight'>Weight</NativeSelectOption>
      </NativeSelect>
      <Button variant='outline'>Add condition</Button>
      <Button>New set</Button>
    </div>
  ),
});
