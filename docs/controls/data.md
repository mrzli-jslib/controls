# Data and tables

Tables, charts, and the long list. Back to the [README](../../README.md).

## Chart: `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `CHART_TOOLTIP_INDICATORS`

![Chart](images/chart.png)

A box for a chart of `recharts`, which fills it, 16 by 9 unless a class gives
it another aspect ratio, or `aspect-auto` and a size, as in the example. Its
`config` names each series or category by its key, with
a `label`, an `icon` and a `color` (a `ChartConfig` of `ChartConfigEntry`s),
and the container sets each color as the CSS variable `--color-<key>`, for
the chart's series, such as `fill='var(--color-apples)'`. A color that
follows the theme, such as `var(--chart-1)`, follows the dark theme too. The
container gives the chart's grid, axes, cursor and reference lines the
theme's colors, through `recharts`' theme, and a series that sets no color
the theme's chart color at the place of its `dataKey` among all the chart's
`dataKey`s in sorted order, the colors repeating after the fifth. The theme
has five of them, `--chart-1` to `--chart-5`, which are also Tailwind colors,
such as `bg-chart-1`.
`ChartTooltip` and `ChartLegend` are `recharts`' `Tooltip` and `Legend`, and
`ChartTooltipContent` and `ChartLegendContent` their content, which shows the
labels of `config`. The tooltip marks each value with an `indicator`, one of
`CHART_TOOLTIP_INDICATORS`. Their props are `ChartContainerProps`,
`ChartTooltipContentProps` and `ChartLegendContentProps`.

The chart itself, such as a `BarChart` with its `Bar`s, comes from `recharts`,
which every app installs (`^3.11.0`), as a peer dependency of the library,
so that both share one copy: the container's theme and size reach only a
chart of the same copy. A Vite app that links the library adds
`'recharts'` to `resolve.dedupe`, as it does React.

```tsx
const config: ChartConfig = {
  apples: { label: 'Apples', color: 'var(--chart-1)' },
  pears: { label: 'Pears', color: 'var(--chart-2)' },
};

<ChartContainer config={config} className='aspect-auto h-48 w-full'>
  <BarChart data={days}>
    <CartesianGrid vertical={false} />
    <XAxis dataKey='day' />
    <ChartTooltip content={<ChartTooltipContent />} />
    <ChartLegend content={<ChartLegendContent />} />
    <Bar dataKey='apples' fill='var(--color-apples)' />
    <Bar dataKey='pears' fill='var(--color-pears)' />
  </BarChart>
</ChartContainer>;
```

## Table: `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableRow`, `TableHead`, `TableCell`, `TableCaption`

![Table](images/table.png)

A table of compact rows, in a box that scrolls it when it is wider. A row with
`data-state='selected'` has the muted background. `containerClassName` styles
the box, such as with a height, so that it also scrolls the rows. With
`sticky`, a `TableHeader` stays on top while the rows scroll, with all its
rows, muted, and with its lines drawn as inset shadows so that they stay with
it. A `TableHead`'s own classes win over the header's. Its props are
`TableProps` and `TableHeaderProps`.

```tsx
<Table containerClassName='max-h-64'>
  <TableHeader sticky>
    <TableRow>
      <TableHead>Fruit</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow data-state='selected'>
      <TableCell>Apple</TableCell>
    </TableRow>
  </TableBody>
  <TableCaption>The fruit list.</TableCaption>
</Table>
```

## Sortable head: `SortableHead`, `SORT_DIRECTIONS`

![Sortable head](images/sortable-head.png)

A heading cell of a `Table` that sorts its column: a ghost button, reachable
with Tab and pressed with Enter or Space, whose text is the head's, followed by
an arrow that points up for an ascending column and down for a descending one.
A column that is not sorted keeps the room of the arrow, so that the head does
not grow when it is sorted, and the cell says its `direction` with
`aria-sort`. The direction is one of `SORT_DIRECTIONS` (`'none'`,
`'ascending'` and `'descending'`, typed `SortDirection`). The page holds the
sort and decides what `onSort` does with it. It works in a `TableHeader` with
`sticky` too. It throws when `direction` is not one of `SORT_DIRECTIONS`. Its
props are `SortableHeadProps`, a `TableHead`'s without `onClick` and
`aria-sort`.

```tsx
<SortableHead
  className='text-right'
  direction={sort.column === 'weight' ? sort.direction : 'none'}
  onSort={() => {
    setSort(nextSort(sort, 'weight'));
  }}
>
  Weight
</SortableHead>
```

## `VirtualList`

![VirtualList](images/virtual-list.png)

A list of rows that are all one height, which draws only those on screen and a
few beyond them. The selected row has `data-state='selected'` and the muted
background, and comes into view when it or the rows change. `rowClassName`
styles each row's box, such as its look while selected. It throws when `count`
is not a non-negative integer, `rowHeight` not a positive finite number, or
`selected` neither `undefined` nor a non-negative integer. Its props are
`VirtualListProps`.

```tsx
<VirtualList
  className='min-h-0 flex-1'
  count={items.length}
  rowHeight={24}
  selected={selected}
  renderRow={(index) => <div className='px-2'>{items[index]?.name}</div>}
/>
```

`header` is drawn inside the scrolling box above the rows. It stays at the
box's top while the rows scroll up and down, and moves sideways with them. It
needs a background of its own, such as `bg-background`, because the rows scroll
under it. The list measures its height, so that the drawn rows and the
scrolling of the selected row into view leave out the part it covers.
`contentClassName` gives the classes of the box that holds the header and the
rows, which share its width, such as `w-[50rem]`. Set the width explicitly: the
rows are absolutely placed, so they give the box no width of their own. When
that box is wider than the list, the list scrolls sideways too, and its
vertical scrollbar stays at its own right edge. The scrolling box has
`data-slot='virtual-list'`, which is the way to find it, such as in a test.

A wide, table-like list with a header, in a narrow box:

```tsx
<VirtualList
  className='min-h-0 flex-1'
  contentClassName='w-[50rem]'
  header={<div className='bg-background px-2'>Name</div>}
  count={items.length}
  rowHeight={24}
  selected={selected}
  renderRow={(index) => <div className='px-2'>{items[index]?.name}</div>}
/>
```
