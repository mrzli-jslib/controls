import type { Meta, StoryObj } from '@storybook/react-vite';
import { type ReactNode, useState } from 'react';
import { expect, fn } from 'storybook/test';

import {
  SORT_DIRECTIONS,
  SortableHead,
  type SortDirection,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '../src';
import { useWriteBack } from './playground';

// A table with only a head row, of the given heads.
function HeadRow({ children }: { readonly children: ReactNode }) {
  return (
    <Table className='w-auto'>
      <TableHeader>
        <TableRow>{children}</TableRow>
      </TableHeader>
    </Table>
  );
}

const meta: Meta<typeof SortableHead> = {
  title: 'Data display/Sortable head',
  component: SortableHead,
  args: { direction: 'none', onSort: fn(), children: 'Weight' },
  argTypes: {
    direction: { control: 'inline-radio', options: SORT_DIRECTIONS },
    children: { control: 'text' },
  },
  render: (args) => (
    <HeadRow>
      <SortableHead {...args} />
    </HeadRow>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

// The direction a press sorts in: the first press sorts rising, and a press of the rising head,
// falling.
function nextDirection(direction: SortDirection): SortDirection {
  return direction === 'ascending' ? 'descending' : 'ascending';
}

// A head to press: the sort direction is the `direction` arg, which a press changes and the
// Controls panel sets too.
export const Playground: Story = {
  render: function Render(args) {
    const writeBack = useWriteBack<typeof args>();
    return (
      <HeadRow>
        <SortableHead
          {...args}
          onSort={writeBack('direction', {
            action: args.onSort,
            toArg: () => nextDirection(args.direction),
          })}
        />
      </HeadRow>
    );
  },
};

// Each direction a head can show.
export const Directions: Story = {
  render: (args) => (
    <HeadRow>
      {SORT_DIRECTIONS.map((direction) => (
        <SortableHead key={direction} {...args} direction={direction}>
          {direction}
        </SortableHead>
      ))}
    </HeadRow>
  ),
};

interface Row {
  readonly fruit: string;
  readonly weight: number;
}

// The fruits' order and the weights' differ, so a sort by weight shows.
const ROWS: readonly Row[] = [
  { fruit: 'Plum', weight: 64.2 },
  { fruit: 'Apple', weight: 120.5 },
  { fruit: 'Cherry', weight: 42.3 },
  { fruit: 'Banana', weight: 310.8 },
];

type Column = 'fruit' | 'weight';

interface Sort {
  readonly column: Column;
  readonly direction: SortDirection;
}

function sortedRows(sort: Sort): readonly Row[] {
  const sign = sort.direction === 'descending' ? -1 : 1;
  return ROWS.toSorted((first, second) =>
    sort.column === 'fruit'
      ? sign * first.fruit.localeCompare(second.fruit)
      : sign * (first.weight - second.weight),
  );
}

interface SortedTableProps {
  // Whether the head stays on top while the rows scroll in the table's box.
  readonly sticky?: boolean;
}

// A table the page sorts, its sort kept in state, since Vitest does not write args back to the
// story that has a `play`.
function SortedTable({ sticky = false }: SortedTableProps) {
  const [sort, setSort] = useState<Sort>({ column: 'fruit', direction: 'ascending' });
  const directionOf = (column: Column): SortDirection =>
    sort.column === column ? sort.direction : 'none';
  const press = (column: Column): void => {
    setSort({ column, direction: nextDirection(directionOf(column)) });
  };
  return (
    <div className='w-fit border border-border'>
      <Table className='w-auto' containerClassName={sticky ? 'max-h-24' : undefined}>
        <TableHeader sticky={sticky}>
          <TableRow>
            <SortableHead
              direction={directionOf('fruit')}
              onSort={() => {
                press('fruit');
              }}
            >
              Fruit
            </SortableHead>
            <SortableHead
              className='text-right'
              direction={directionOf('weight')}
              onSort={() => {
                press('weight');
              }}
            >
              Weight (kg)
            </SortableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sortedRows(sort).map((row) => (
            <TableRow key={row.fruit}>
              <TableCell>{row.fruit}</TableCell>
              <TableCell className='text-right'>{row.weight}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// A press sorts by the column, and again the other way.
export const SortsByPressedColumn: Story = {
  render: () => <SortedTable />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Weight (kg)' }));
    await expect(canvas.getByRole('columnheader', { name: 'Weight (kg)' })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    // The lowest weight, the cherry's, comes first, where the fruits' order put the apple.
    await expect(canvas.getAllByRole('cell')[0]).toHaveTextContent('Cherry');
  },
};

// In a table whose head stays on top while the rows scroll in the table's box.
export const InStickyHeader: Story = {
  render: () => <SortedTable sticky />,
};
