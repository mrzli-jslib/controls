import preview from '../../.storybook/preview';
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

const meta = preview.meta({
  title: 'Data display/Table',
  component: Table,
});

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

export const Default = meta.story({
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
});

export const SelectedRow = meta.story({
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
});

// The head stays on top while the rows scroll in the table's box.
export const StickyHead = meta.story({
  render: () => (
    <div className='w-fit border border-border'>
      <Table className='w-auto' containerClassName='max-h-40'>
        <TableHeader sticky>
          <TableRow>
            <TableHead>Day</TableHead>
            <TableHead className='text-right'>Visitors</TableHead>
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
});
