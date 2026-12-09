import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';
import { expect } from 'storybook/test';

import {
  BUTTON_SIZES,
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../../src';
import type { ButtonSize } from '../../src';

// The size is a prop of each link, not of the pagination, so the stories give
// it as an arg of its own beside the pagination's props.
interface PagesArgs extends ComponentProps<typeof Pagination> {
  readonly size?: ButtonSize;
}

const meta: Meta<PagesArgs> = {
  title: 'Menus and navigation/Pagination',
  component: Pagination,
  render: ({ size, ...args }) => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href='#1' />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#1' size={size}>
            1
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#2' size={size} isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#3' size={size}>
            3
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext href='#3' />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

// The pagination as on a page, with the size of its links as an arg.
export const Playground: Story = {
  args: { size: 'icon' },
  argTypes: { size: { control: 'select', options: BUTTON_SIZES } },
};

export const SecondPageIsCurrent: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');
  },
};
