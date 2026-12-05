import { Apple } from 'lucide-react';
import type { ReactNode } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '../../../src/ui/chart';
import type { ChartConfig } from '../../../src/ui/chart-config';
import type { ChartTooltipIndicator } from '../../../src/ui/chart-indicators';
import { themeColor } from '../theme-color';

const DATA = [
  { day: 'monday', apples: 4, pears: 2 },
  { day: 'tuesday', apples: 3, pears: 5 },
] as const;

const CONFIG: ChartConfig = {
  apples: { label: 'Apples', color: 'rgb(255, 0, 0)' },
  pears: { label: 'Pears', color: 'rgb(0, 0, 255)' },
  monday: { label: 'Monday' },
};

interface FruitsProps {
  readonly config?: ChartConfig;
  readonly className?: string;
  readonly tooltip?: ReactNode;
  readonly legend?: ReactNode;
  readonly colored?: boolean;
}

// A bar chart of apples and pears by day, 320 px wide.
function Fruits({
  config = CONFIG,
  className,
  tooltip,
  legend,
  colored = true,
}: FruitsProps): ReactNode {
  return (
    <div style={{ width: 320 }}>
      <ChartContainer config={config} className={className} data-testid='chart'>
        <BarChart data={DATA} accessibilityLayer={false}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey='day' />
          {tooltip}
          {legend}
          <Bar
            dataKey='apples'
            fill={colored ? 'var(--color-apples)' : undefined}
            isAnimationActive={false}
          />
          <Bar
            dataKey='pears'
            fill={colored ? 'var(--color-pears)' : undefined}
            isAnimationActive={false}
          />
        </BarChart>
      </ChartContainer>
    </div>
  );
}

describe('chart', () => {
  describe('ChartContainer()', () => {
    describe('valid', () => {
      it('is 16 by 9, and sets a variable for each series’ color', async () => {
        const screen = await render(<Fruits />);
        const chart = screen.getByTestId('chart').element();
        expect(chart.getBoundingClientRect().height).toBe(180);
        const style = getComputedStyle(chart);
        expect(style.getPropertyValue('--color-apples')).toBe('rgb(255, 0, 0)');
        expect(style.getPropertyValue('--color-pears')).toBe('rgb(0, 0, 255)');
      });

      it('takes a height of its caller over its own', async () => {
        const screen = await render(<Fruits className='aspect-auto h-40' />);
        expect(screen.getByTestId('chart').element().getBoundingClientRect().height).toBe(160);
      });

      it('paints a series in the color of its variable', async () => {
        const screen = await render(<Fruits />);
        await expect
          .poll(() => screen.getByTestId('chart').element().querySelector('path[fill]'))
          .not.toBeNull();
        const bar = screen.getByTestId('chart').element().querySelector('path[fill]');
        expect(bar === null ? '' : getComputedStyle(bar).fill).toBe('rgb(255, 0, 0)');
      });

      it('paints a series without a color in the theme’s first chart color', async () => {
        const screen = await render(<Fruits colored={false} />);
        await expect
          .poll(() => screen.getByTestId('chart').element().querySelector('path[fill]'))
          .not.toBeNull();
        const bar = screen.getByTestId('chart').element().querySelector('path[fill]');
        const expected = themeColor('--chart-1');
        expect(bar === null ? '' : getComputedStyle(bar).fill).toBe(expected);
      });

      it('draws the grid in the theme’s border color at half its opacity', async () => {
        const screen = await render(<Fruits />);
        await expect
          .poll(() => screen.getByTestId('chart').element().querySelector('line'))
          .not.toBeNull();
        const lines = [...screen.getByTestId('chart').element().querySelectorAll('line')];
        const strokes = lines.map((line) => getComputedStyle(line).stroke);
        const probe = document.createElement('span');
        probe.style.color = 'color-mix(in oklch, var(--border) 50%, transparent)';
        document.body.append(probe);
        const expected = getComputedStyle(probe).color;
        probe.remove();
        expect(strokes).toContain(expected);
      });
    });

    describe('throws', () => {
      it('rejects a key with a space and a color', async () => {
        const call = async () => {
          await render(<Fruits config={{ 'red apples': { color: 'red' } }} />);
        };
        await expect(call()).rejects.toThrow(
          new Error(
            `'config' must have keys of letters, digits, '_' and '-' where it has a color, got "red apples"`,
          ),
        );
      });
    });
  });

  describe('ChartTooltipContent()', () => {
    it('shows the label and each value with its series’ label from the config', async () => {
      const screen = await render(
        <Fruits
          tooltip={
            <ChartTooltip
              defaultIndex={0}
              active
              isAnimationActive={false}
              content={<ChartTooltipContent className='tooltip-box' />}
            />
          }
        />,
      );
      await expect.element(screen.getByText('Monday')).toBeVisible();
      await expect.element(screen.getByText('Apples')).toBeVisible();
      await expect.element(screen.getByText('Pears')).toBeVisible();
      await expect.element(screen.getByText('4')).toBeVisible();
      await expect.element(screen.getByText('2')).toBeVisible();
    });

    it('hides its label with hideLabel', async () => {
      const screen = await render(
        <Fruits
          tooltip={
            <ChartTooltip
              defaultIndex={0}
              active
              isAnimationActive={false}
              content={<ChartTooltipContent hideLabel />}
            />
          }
        />,
      );
      await expect.element(screen.getByText('Apples')).toBeVisible();
      expect(screen.getByText('Monday').elements()).toHaveLength(0);
    });

    it('formats its label with labelFormatter', async () => {
      const screen = await render(
        <Fruits
          tooltip={
            <ChartTooltip
              defaultIndex={0}
              active
              isAnimationActive={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(label) => `Day: ${typeof label === 'string' ? label : ''}`}
                />
              }
            />
          }
        />,
      );
      await expect.element(screen.getByText('Day: Monday')).toBeVisible();
    });

    interface Example {
      readonly description: string;
      readonly indicator: ChartTooltipIndicator;
      readonly expected: {
        readonly width: number | undefined;
        readonly background: string;
        readonly borderStyle: string;
      };
    }
    const EXAMPLES: readonly Example[] = [
      {
        description: 'marks a value with a filled square as a dot',
        indicator: 'dot',
        expected: { width: 10, background: 'rgb(255, 0, 0)', borderStyle: 'solid' },
      },
      {
        description: 'marks a value with a bar 4 px wide as a line',
        indicator: 'line',
        expected: { width: 4, background: 'rgb(255, 0, 0)', borderStyle: 'solid' },
      },
      {
        description: 'marks a value with an unfilled dashed line as dashed',
        indicator: 'dashed',
        expected: { width: undefined, background: 'rgba(0, 0, 0, 0)', borderStyle: 'dashed' },
      },
    ];
    for (const { description, indicator, expected } of EXAMPLES) {
      it(description, async () => {
        const screen = await render(
          <Fruits
            tooltip={
              <ChartTooltip
                defaultIndex={0}
                active
                isAnimationActive={false}
                content={<ChartTooltipContent indicator={indicator} />}
              />
            }
          />,
        );
        const name = screen.getByText('Apples').element();
        const mark = name.parentElement?.parentElement?.previousElementSibling ?? name;
        const style = getComputedStyle(mark);
        const actual = {
          width: expected.width === undefined ? undefined : mark.getBoundingClientRect().width,
          background: style.backgroundColor,
          borderStyle: style.borderLeftStyle,
        };
        expect(actual).toEqual(expected);
      });
    }

    it('takes a padding of its caller over its own', async () => {
      const screen = await render(
        <Fruits
          tooltip={
            <ChartTooltip
              defaultIndex={0}
              active
              isAnimationActive={false}
              content={<ChartTooltipContent className='p-4' />}
            />
          }
        />,
      );
      const box = screen.getByText('Monday').element().parentElement;
      expect(box === null ? '' : getComputedStyle(box).paddingLeft).toBe('16px');
    });

    it('throws outside a ChartContainer', async () => {
      const call = async () => {
        await render(<ChartTooltipContent active />);
      };
      await expect(call()).rejects.toThrow(
        new Error('useChart must be used within a ChartContainer'),
      );
    });
  });

  describe('ChartLegendContent()', () => {
    it('shows each series’ label from the config', async () => {
      const screen = await render(
        <Fruits legend={<ChartLegend content={<ChartLegendContent />} />} />,
      );
      await expect.element(screen.getByText('Apples')).toBeVisible();
      await expect.element(screen.getByText('Pears')).toBeVisible();
    });

    it('shows a series’ icon from the config in place of its color', async () => {
      const screen = await render(
        <Fruits
          config={{ ...CONFIG, apples: { label: 'Apples', color: 'red', icon: Apple } }}
          legend={<ChartLegend content={<ChartLegendContent />} />}
        />,
      );
      const item = screen.getByText('Apples').element();
      expect(item.querySelector('svg')).not.toBeNull();
    });

    it('takes a class of its caller beside its own', async () => {
      const screen = await render(
        <Fruits legend={<ChartLegend content={<ChartLegendContent className='gap-8' />} />} />,
      );
      const row = screen.getByText('Apples').element().parentElement;
      expect(row === null ? '' : getComputedStyle(row).columnGap).toBe('32px');
    });
  });
});
