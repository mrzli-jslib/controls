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
  readonly symbol: string;
  readonly close: string;
  readonly change: string;
}

const ROWS: readonly Row[] = [
  { symbol: 'AAPL', close: '189.84', change: '+1.2%' },
  { symbol: 'MSFT', close: '411.22', change: '−0.4%' },
  { symbol: 'NVDA', close: '1,204.10', change: '+3.8%' },
  { symbol: 'SPY', close: '512.30', change: '+0.1%' },
];

export const Default: Story = {
  render: () => (
    <Table className='w-auto'>
      <TableCaption>The closes of the last trading day.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>Symbol</TableHead>
          <TableHead className='text-right'>Close</TableHead>
          <TableHead className='text-right'>Change</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.symbol}>
            <TableCell>{row.symbol}</TableCell>
            <TableCell className='text-right'>{row.close}</TableCell>
            <TableCell className='text-right'>{row.change}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Total</TableCell>
          <TableCell className='text-right'>2,317.46</TableCell>
          <TableCell />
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
            key={row.symbol}
            data-state={index === 1 ? 'selected' : undefined}
            className='cursor-pointer'
          >
            <TableCell>{row.symbol}</TableCell>
            <TableCell>{row.close}</TableCell>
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
            <TableHead className='sticky top-0 bg-background text-right'>Close</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 30 }, (_item, index) => (
            <TableRow key={index}>
              <TableCell>2024-01-{String(index + 1).padStart(2, '0')}</TableCell>
              <TableCell className='text-right'>{(100 + index * 1.37).toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};
