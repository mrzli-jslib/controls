import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps } from 'react';
import { expect } from 'storybook/test';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../src';
import type { TabsListVariant } from '../../src';

// The list's look and the disabled tab are props of the parts, not of the
// tabs, so the stories give them as args of their own beside the tabs' props.
interface ViewsArgs extends ComponentProps<typeof Tabs> {
  readonly variant?: TabsListVariant;
  readonly disabledTable?: boolean;
}

const meta: Meta<ViewsArgs> = {
  title: 'Menus and navigation/Tabs',
  component: Tabs,
  render: ({ variant, disabledTable, ...args }) => (
    <Tabs defaultValue='chart' className='w-72' {...args}>
      <TabsList variant={variant} aria-label='Views'>
        <TabsTrigger value='chart'>Chart</TabsTrigger>
        <TabsTrigger value='table' disabled={disabledTable}>
          Table
        </TabsTrigger>
        <TabsTrigger value='notes'>Notes</TabsTrigger>
      </TabsList>
      <TabsContent value='chart'>The chart.</TabsContent>
      <TabsContent value='table'>The table.</TabsContent>
      <TabsContent value='notes'>The notes.</TabsContent>
    </Tabs>
  ),
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Line: Story = { args: { variant: 'line' } };

export const Vertical: Story = { args: { orientation: 'vertical' } };

export const VerticalLine: Story = { args: { orientation: 'vertical', variant: 'line' } };

export const DisabledTab: Story = { args: { disabledTable: true } };

export const ShowsTheTableWhenItsTabIsClicked: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Table' }));
    await expect(canvas.getByText('The table.')).toBeVisible();
  },
};
