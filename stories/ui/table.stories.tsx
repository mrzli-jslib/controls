import type { Meta, StoryObj } from '@storybook/react-vite';

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../src';

const meta: Meta<typeof Table> = {
  title: 'Data display/Table',
  component: Table,
};

export default meta;

type Story = StoryObj<typeof meta>;

interface Row {
  readonly fruit: string;
  readonly weight: string;
  readonly crates: string;
}

const ROWS: readonly Row[] = [
  { fruit: 'Apple', weight: '120.5', crates: '14' },
  { fruit: 'Cherry', weight: '42.3', crates: '6' },
  { fruit: 'Banana', weight: '310.8', crates: '31' },
  { fruit: 'Plum', weight: '64.2', crates: '8' },
];

export const Default: Story = {
  render: () => (
    <Table className='w-auto'>
      <TableCaption>The fruit of the last harvest.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Fruit</TableHead>
          <TableHead className='text-right'>Weight (kg)</TableHead>
          <TableHead className='text-right'>Crates</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.fruit}>
            <TableCell>{row.fruit}</TableCell>
            <TableCell className='text-right'>{row.weight}</TableCell>
            <TableCell className='text-right'>{row.crates}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell className='text-right'>537.8</TableCell>
          <TableCell className='text-right'>59</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

export const SelectedRow: Story = {
  render: () => (
    <Table className='w-auto'>
      <TableBody>
        {ROWS.map((row, index) => (
          <TableRow
            key={row.fruit}
            data-state={index === 1 ? 'selected' : undefined}
            className='cursor-pointer'
          >
            <TableCell>{row.fruit}</TableCell>
            <TableCell>{row.weight}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  ),
};

// The head stays on top while the rows scroll in the table's box.
export const StickyHead: Story = {
  render: () => (
    <div className='w-fit border border-border'>
      <Table className='w-auto' containerClassName='max-h-40'>
        <TableHeader>
          <TableRow>
            <TableHead className='sticky top-0 bg-background'>Day</TableHead>
            <TableHead className='sticky top-0 bg-background text-right'>Visitors</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 30 }, (_item, index) => (
            <TableRow key={index}>
              <TableCell>2024-01-{String(index + 1).padStart(2, '0')}</TableCell>
              <TableCell className='text-right'>{100 + index * 7}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};
