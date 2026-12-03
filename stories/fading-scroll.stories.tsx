import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ReactNode } from 'react';

import { FadingScroll } from '../src';

function rows(count: number): ReactNode {
  return Array.from({ length: count }, (_item, row) => (
    <div key={row} className='border-b border-border py-1 text-xs'>
      {`Stock ${row + 1}`}
    </div>
  ));
}

const meta: Meta<typeof FadingScroll> = {
  title: 'Controls/Fading scroll',
  component: FadingScroll,
  decorators: [
    (Story) => (
      <div className='flex h-[240px] w-[220px] flex-col border border-border p-2'>
        <Story />
      </div>
    ),
  ],
  args: { className: 'min-h-0 flex-1', children: rows(40) },
};

export default meta;

type Story = StoryObj<typeof meta>;

// A list longer than its box: its bottom edge fades until it is scrolled to its
// end, its top once it is scrolled.
export const Long: Story = {};

// A list that fits: no fade.
export const Short: Story = { args: { children: rows(4) } };
