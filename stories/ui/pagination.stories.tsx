import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '../../src';

const meta: Meta<typeof Pagination> = {
  title: 'Menus and navigation/Pagination',
  component: Pagination,
  render: (args) => (
    <Pagination {...args}>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious href='#1' />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#1'>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#2' isActive>
            2
          </PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink href='#3'>3</PaginationLink>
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

export const SecondPageIsCurrent: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');
  },
};
