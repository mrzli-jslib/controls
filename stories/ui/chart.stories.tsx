import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';
import { expect } from 'storybook/test';

import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '../../src';

const DAYS = [
  { day: 'Monday', apples: 12, pears: 8 },
  { day: 'Tuesday', apples: 18, pears: 11 },
  { day: 'Wednesday', apples: 9, pears: 14 },
  { day: 'Thursday', apples: 15, pears: 10 },
  { day: 'Friday', apples: 21, pears: 16 },
] as const;

const FRUITS: ChartConfig = {
  apples: { label: 'Apples', color: 'var(--chart-2)' },
  pears: { label: 'Pears', color: 'var(--chart-4)' },
};

const meta: Meta<typeof ChartContainer> = {
  title: 'Data display/Chart',
  component: ChartContainer,
  args: { config: FRUITS, className: 'w-96' },
  render: (args) => (
    <ChartContainer {...args}>
      <BarChart data={DAYS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey='day' tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey='apples' fill='var(--color-apples)' />
        <Bar dataKey='pears' fill='var(--color-pears)' />
      </BarChart>
    </ChartContainer>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Bars: Story = {
  play: async ({ canvas }) => {
    await expect(await canvas.findByText('Apples')).toBeVisible();
  },
};

export const Lines: Story = {
  render: (args) => (
    <ChartContainer {...args}>
      <LineChart data={DAYS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey='day' tickLine={false} axisLine={false} tickMargin={8} />
        <YAxis tickLine={false} axisLine={false} width={24} />
        <ChartTooltip content={<ChartTooltipContent indicator='line' />} />
        <Line dataKey='apples' stroke='var(--color-apples)' dot={false} type='monotone' />
        <Line dataKey='pears' stroke='var(--color-pears)' dot={false} type='monotone' />
      </LineChart>
    </ChartContainer>
  ),
};

export const StackedAreas: Story = {
  render: (args) => (
    <ChartContainer {...args}>
      <AreaChart data={DAYS}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey='day' tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent indicator='dashed' />} />
        <Area
          dataKey='apples'
          stackId='fruits'
          fill='var(--color-apples)'
          stroke='var(--color-apples)'
          fillOpacity={0.4}
        />
        <Area
          dataKey='pears'
          stackId='fruits'
          fill='var(--color-pears)'
          stroke='var(--color-pears)'
          fillOpacity={0.4}
        />
      </AreaChart>
    </ChartContainer>
  ),
};

const COLORS = [
  { color: 'red', votes: 12, fill: 'var(--color-red)' },
  { color: 'green', votes: 8, fill: 'var(--color-green)' },
  { color: 'blue', votes: 15, fill: 'var(--color-blue)' },
] as const;

const COLOR_CONFIG: ChartConfig = {
  votes: { label: 'Votes' },
  red: { label: 'Red', color: 'var(--chart-1)' },
  green: { label: 'Green', color: 'var(--chart-3)' },
  blue: { label: 'Blue', color: 'var(--chart-5)' },
};

export const PieOfCategories: Story = {
  args: { config: COLOR_CONFIG, className: 'aspect-square w-64' },
  render: (args) => (
    <ChartContainer {...args}>
      <PieChart>
        <ChartTooltip content={<ChartTooltipContent nameKey='color' hideLabel />} />
        <Pie data={COLORS} dataKey='votes' nameKey='color' />
        <ChartLegend content={<ChartLegendContent nameKey='color' />} />
      </PieChart>
    </ChartContainer>
  ),
};

export const SeriesWithoutColors: Story = {
  args: { config: { apples: { label: 'Apples' }, pears: { label: 'Pears' } } },
  render: (args) => (
    <ChartContainer {...args}>
      <BarChart data={DAYS}>
        <XAxis dataKey='day' tickLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Bar dataKey='apples' />
        <Bar dataKey='pears' />
      </BarChart>
    </ChartContainer>
  ),
};
