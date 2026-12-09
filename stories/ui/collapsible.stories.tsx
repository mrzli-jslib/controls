import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronsUpDown } from 'lucide-react';
import type { ReactNode } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect } from 'storybook/test';

import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../src';

const ITEMS: ReactNode = (
  <>
    <div className='flex items-center justify-between gap-2'>
      <span className='font-medium'>Three items</span>
      <CollapsibleTrigger render={<Button variant='ghost' size='icon-sm' />}>
        <ChevronsUpDown />
        <span className='sr-only'>Show the items</span>
      </CollapsibleTrigger>
    </div>
    <div className='border border-border px-2 py-1'>Apple, 10 kg</div>
    <CollapsibleContent className='flex flex-col gap-1.5'>
      <div className='border border-border px-2 py-1'>Cherry, 5 kg</div>
      <div className='border border-border px-2 py-1'>Banana, 2 kg</div>
    </CollapsibleContent>
  </>
);

const meta: Meta<typeof Collapsible> = {
  title: 'Layout/Collapsible',
  component: Collapsible,
  render: (args) => (
    <Collapsible {...args} className='flex w-64 flex-col gap-1.5 text-xs'>
      {ITEMS}
    </Collapsible>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

// The collapsible is controlled: `open` is an arg, and each click writes it back.
export const Playground: Story = {
  args: { open: false },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <Collapsible
        {...args}
        onOpenChange={(open) => {
          updateArgs({ open });
        }}
        className='flex w-64 flex-col gap-1.5 text-xs'
      >
        {ITEMS}
      </Collapsible>
    );
  },
};

export const OpensWhenClicked: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show the items' }));
    await expect(canvas.getByText('Cherry, 5 kg')).toBeVisible();
  },
};
