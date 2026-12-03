import type { Meta, StoryObj } from '@storybook/react-vite';
import { ChevronsUpDown } from 'lucide-react';
import { expect } from 'storybook/test';

import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../src';

const meta: Meta<typeof Collapsible> = {
  title: 'Layout/Collapsible',
  component: Collapsible,
  render: (args) => (
    <Collapsible {...args} className='flex w-64 flex-col gap-1.5 text-xs'>
      <div className='flex items-center justify-between gap-2'>
        <span className='font-medium'>Three orders</span>
        <CollapsibleTrigger render={<Button variant='ghost' size='icon-sm' />}>
          <ChevronsUpDown />
          <span className='sr-only'>Show the orders</span>
        </CollapsibleTrigger>
      </div>
      <div className='border border-border px-2 py-1'>AAPL, 10 at 182.40</div>
      <CollapsibleContent className='flex flex-col gap-1.5'>
        <div className='border border-border px-2 py-1'>MSFT, 5 at 404.10</div>
        <div className='border border-border px-2 py-1'>NVDA, 2 at 721.30</div>
      </CollapsibleContent>
    </Collapsible>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = { args: { defaultOpen: true } };

export const OpensWhenClicked: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Show the orders' }));
    await expect(canvas.getByText('MSFT, 5 at 404.10')).toBeVisible();
  },
};
