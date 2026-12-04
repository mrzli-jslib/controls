import { describe, expect, it, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { userEvent } from 'vitest/browser';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../../src/ui/tabs';
import type { TabsListVariant, TabsOrientation } from '../../../src/ui/tabs-list-variants';
import { themeColor } from '../theme-color';

interface ViewsProps {
  readonly defaultValue?: string;
  readonly orientation?: TabsOrientation;
  readonly variant?: TabsListVariant;
  readonly onValueChange?: (value: unknown) => void;
  readonly disabledTable?: boolean;
  readonly tabsClassName?: string;
  readonly listClassName?: string;
  readonly triggerClassName?: string;
}

function Views({
  defaultValue,
  orientation,
  variant,
  onValueChange,
  disabledTable,
  tabsClassName,
  listClassName,
  triggerClassName,
}: ViewsProps) {
  return (
    <Tabs
      defaultValue={defaultValue}
      orientation={orientation}
      onValueChange={onValueChange}
      className={tabsClassName}
      data-testid='tabs'
    >
      <TabsList variant={variant} className={listClassName} aria-label='Views' data-testid='list'>
        <TabsTrigger value='chart' className={triggerClassName}>
          Chart
        </TabsTrigger>
        <TabsTrigger value='table' disabled={disabledTable}>
          Table
        </TabsTrigger>
        <TabsTrigger value='notes'>Notes</TabsTrigger>
      </TabsList>
      <TabsContent value='chart' className='italic'>
        The chart.
      </TabsContent>
      <TabsContent value='table'>The table.</TabsContent>
      <TabsContent value='notes'>The notes.</TabsContent>
    </Tabs>
  );
}

describe('tabs', () => {
  describe('Tabs()', () => {
    describe('valid', () => {
      it('shows the content of the first tab, and the next one after a click on its trigger', async () => {
        const screen = await render(<Views />);
        await expect.element(screen.getByText('The chart.')).toBeVisible();
        await expect.element(screen.getByText('The table.')).not.toBeInTheDocument();
        await screen.getByRole('tab', { name: 'Table' }).click();
        await expect.element(screen.getByText('The table.')).toBeVisible();
        await expect.element(screen.getByText('The chart.')).not.toBeInTheDocument();
      });

      it('shows the tab of defaultValue from the start', async () => {
        const screen = await render(<Views defaultValue='notes' />);
        await expect.element(screen.getByText('The notes.')).toBeVisible();
        await expect
          .element(screen.getByRole('tab', { name: 'Notes' }))
          .toHaveAttribute('aria-selected', 'true');
      });

      it('calls onValueChange with the value of the tab that was picked', async () => {
        const onValueChange = vi.fn<(value: unknown) => void>();
        const screen = await render(<Views onValueChange={onValueChange} />);
        await screen.getByRole('tab', { name: 'Notes' }).click();
        expect(onValueChange).toHaveBeenLastCalledWith('notes', expect.anything());
      });

      it('moves between the tabs with the arrow keys, down and up in vertical tabs', async () => {
        const horizontal = await render(<Views />);
        await userEvent.tab();
        await userEvent.keyboard('{ArrowRight}');
        await expect.element(horizontal.getByRole('tab', { name: 'Table' })).toHaveFocus();
        await horizontal.unmount();

        const vertical = await render(<Views orientation='vertical' />);
        await userEvent.tab();
        await userEvent.keyboard('{ArrowDown}');
        await expect.element(vertical.getByRole('tab', { name: 'Table' })).toHaveFocus();
      });

      it('puts the list above its content, and beside it in vertical tabs, with a gap of 8 px', async () => {
        const horizontal = await render(<Views />);
        const horizontalStyle = getComputedStyle(horizontal.getByTestId('tabs').element());
        expect(horizontalStyle.flexDirection).toBe('column');
        expect(horizontalStyle.rowGap).toBe('8px');
        await horizontal.unmount();

        const vertical = await render(<Views orientation='vertical' />);
        const verticalStyle = getComputedStyle(vertical.getByTestId('tabs').element());
        expect(verticalStyle.flexDirection).toBe('row');
        expect(verticalStyle.columnGap).toBe('8px');
      });

      it('has the direction on its parts, as Base UI sets it', async () => {
        const screen = await render(<Views orientation='vertical' />);
        await expect
          .element(screen.getByRole('tablist'))
          .toHaveAttribute('aria-orientation', 'vertical');
        await expect
          .element(screen.getByTestId('tabs'))
          .toHaveAttribute('data-orientation', 'vertical');
      });

      it("lets a caller's class win over its own", async () => {
        const horizontal = await render(<Views tabsClassName='gap-4' />);
        expect(getComputedStyle(horizontal.getByTestId('tabs').element()).rowGap).toBe('16px');
        await horizontal.unmount();

        const vertical = await render(<Views orientation='vertical' tabsClassName='flex-col' />);
        expect(getComputedStyle(vertical.getByTestId('tabs').element()).flexDirection).toBe(
          'column',
        );
      });
    });
  });

  describe('TabsList()', () => {
    describe('valid', () => {
      it('is 28 px tall with the muted background in the default look', async () => {
        const screen = await render(<Views />);
        const list = screen.getByTestId('list').element();
        expect(list.getBoundingClientRect().height).toBe(28);
        expect(getComputedStyle(list).backgroundColor).toBe(themeColor('--muted'));
      });

      it('has no background in the line look, and 4 px between its tabs', async () => {
        const screen = await render(<Views variant='line' />);
        const style = getComputedStyle(screen.getByTestId('list').element());
        expect(style.backgroundColor).toBe('rgba(0, 0, 0, 0)');
        expect(style.columnGap).toBe('4px');
      });

      it('is a column of the tabs in vertical tabs, as tall as they are', async () => {
        const screen = await render(<Views orientation='vertical' />);
        const list = screen.getByTestId('list').element();
        expect(getComputedStyle(list).flexDirection).toBe('column');
        const tabs = screen.getByRole('tab').elements();
        const heights = tabs.reduce((sum, tab) => sum + tab.getBoundingClientRect().height, 0);
        expect(list.getBoundingClientRect().height).toBeGreaterThan(heights);
      });

      it("lets a caller's height win over its own", async () => {
        const screen = await render(<Views listClassName='h-10' />);
        expect(screen.getByTestId('list').element().getBoundingClientRect().height).toBe(40);
      });

      it('has its look in data-variant', async () => {
        const screen = await render(<Views variant='line' />);
        await expect.element(screen.getByTestId('list')).toHaveAttribute('data-variant', 'line');
      });
    });

    describe('throws', () => {
      it('for a look that is not one of the looks', async () => {
        const call = async () => {
          // The look is none of the list, to check the list's guard.
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          await render(<Views variant={'pills' as 'default'} />);
        };
        await expect(call()).rejects.toThrow(
          new Error(`'options.variant' must be one of default, line, got "pills"`),
        );
      });

      it('for a direction that is not one of the directions', async () => {
        const call = async () => {
          // The direction is none of the list, to check the list's guard.
          // oxlint-disable-next-line typescript/no-unsafe-type-assertion
          await render(<Views orientation={'diagonal' as 'vertical'} />);
        };
        await expect(call()).rejects.toThrow(
          new Error(`'options.orientation' must be one of horizontal, vertical, got "diagonal"`),
        );
      });
    });
  });

  describe('TabsTrigger()', () => {
    describe('valid', () => {
      it('has the page background and the foreground color while it is the active tab', async () => {
        const screen = await render(<Views />);
        const active = screen.getByRole('tab', { name: 'Chart' }).element();
        // Its colors change in a transition.
        await expect
          .poll(() => getComputedStyle(active).backgroundColor)
          .toBe(themeColor('--background'));
        expect(getComputedStyle(active).color).toBe(themeColor('--foreground'));
        const other = screen.getByRole('tab', { name: 'Notes' }).element();
        expect(getComputedStyle(other).backgroundColor).toBe('rgba(0, 0, 0, 0)');
      });

      it('shows a line at the bottom of the active tab in the line look only', async () => {
        const line = await render(<Views variant='line' />);
        const active = line.getByRole('tab', { name: 'Chart' }).element();
        const other = line.getByRole('tab', { name: 'Notes' }).element();
        const activeLine = getComputedStyle(active, '::after');
        // Its opacity changes in a transition.
        await expect.poll(() => getComputedStyle(active, '::after').opacity).toBe('1');
        expect(activeLine.height).toBe('2px');
        expect(activeLine.bottom).toBe('-3px');
        expect(getComputedStyle(active).backgroundColor).toBe('rgba(0, 0, 0, 0)');
        expect(getComputedStyle(other, '::after').opacity).toBe('0');
        await line.unmount();

        const plain = await render(<Views />);
        const plainActive = plain.getByRole('tab', { name: 'Chart' }).element();
        expect(getComputedStyle(plainActive, '::after').opacity).toBe('0');
      });

      it('shows the line at the side of the active tab in vertical tabs', async () => {
        const screen = await render(<Views variant='line' orientation='vertical' />);
        const active = screen.getByRole('tab', { name: 'Chart' }).element();
        const line = getComputedStyle(active, '::after');
        expect(line.width).toBe('2px');
        expect(line.right).toBe('-3px');
        expect(getComputedStyle(active).width).toBe(
          getComputedStyle(screen.getByRole('tab', { name: 'Notes' }).element()).width,
        );
      });

      it('dims, and ignores a click, while it is disabled', async () => {
        const screen = await render(<Views disabledTable />);
        const table = screen.getByRole('tab', { name: 'Table' });
        expect(getComputedStyle(table.element()).opacity).toBe('0.5');
        await table.click({ force: true });
        await expect.element(screen.getByText('The chart.')).toBeVisible();
      });

      it('shows a ring in the theme color while it has the keyboard focus', async () => {
        const screen = await render(<Views />);
        await userEvent.tab();
        const chart = screen.getByRole('tab', { name: 'Chart' });
        await expect.element(chart).toHaveFocus();
        // Its colors change in a transition.
        await expect
          .poll(() => getComputedStyle(chart.element()).borderTopColor)
          .toBe(themeColor('--ring'));
        expect(getComputedStyle(chart.element()).boxShadow).not.toBe('none');
      });

      it("lets a caller's padding win over its own", async () => {
        const screen = await render(<Views triggerClassName='px-6' />);
        expect(
          getComputedStyle(screen.getByRole('tab', { name: 'Chart' }).element()).paddingLeft,
        ).toBe('24px');
      });
    });
  });

  describe('TabsContent()', () => {
    describe('valid', () => {
      it("gives a caller's classes to the panel", async () => {
        const screen = await render(<Views />);
        const panel = screen.getByRole('tabpanel');
        await expect.element(panel).toHaveClass('italic');
        await expect.element(panel).toHaveAttribute('data-slot', 'tabs-content');
      });

      it('is named by its tab', async () => {
        const screen = await render(<Views />);
        await expect.element(screen.getByRole('tabpanel', { name: 'Chart' })).toBeVisible();
      });
    });
  });
});
