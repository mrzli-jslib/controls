import type { ReactNode } from 'react';

import preview from '../.storybook/preview';
import { FadingScroll } from '../src';

function rows(count: number): ReactNode {
  return Array.from({ length: count }, (_item, row) => (
    <div key={row} className='border-b border-border py-1 text-xs'>
      {`Row ${row + 1}`}
    </div>
  ));
}

const meta = preview.meta({
  title: 'Layout/Fading scroll',
  component: FadingScroll,
  decorators: [
    (Story) => (
      <div className='flex h-[240px] w-[220px] flex-col border border-border p-2'>
        <Story />
      </div>
    ),
  ],
  args: { className: 'min-h-0 flex-1', children: rows(40) },
});

// A list longer than its box: its bottom edge fades until it is scrolled to its
// end, its top once it is scrolled.
export const Long = meta.story();

// A list that fits: no fade.
export const Short = meta.story({ args: { children: rows(4) } });
