import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentProps, ReactElement } from 'react';
import { useArgs } from 'storybook/preview-api';
import { expect } from 'storybook/test';

import {
  TABS_LIST_VARIANTS,
  TABS_ORIENTATIONS,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../../src';
import type { TabsListVariant } from '../../src';

// The list's look and the disabled tab are props of the parts, not of the
// tabs, so the stories give them as args of their own beside the tabs' props.
interface ViewsArgs extends ComponentProps<typeof Tabs> {
  readonly variant?: TabsListVariant;
  readonly disabledTable?: boolean;
}

function renderViews({ variant, disabledTable, ...args }: ViewsArgs): ReactElement {
  return (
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
  );
}

const meta: Meta<ViewsArgs> = {
  title: 'Menus and navigation/Tabs',
  component: Tabs,
  render: renderViews,
};

export default meta;

type Story = StoryObj<typeof meta>;

// The tabs as on a page. The active tab is an arg, which every click on a tab
// writes back.
export const Playground: Story = {
  args: { value: 'chart', variant: 'default', orientation: 'horizontal', disabledTable: false },
  argTypes: {
    variant: { control: 'inline-radio', options: TABS_LIST_VARIANTS },
    orientation: { control: 'inline-radio', options: TABS_ORIENTATIONS },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return renderViews({
      ...args,
      onValueChange: (value) => {
        updateArgs({ value });
      },
    });
  },
};

export const Line: Story = { args: { variant: 'line' } };

export const Vertical: Story = { args: { orientation: 'vertical' } };

export const DisabledTab: Story = { args: { disabledTable: true } };

export const ShowsTheTableWhenItsTabIsClicked: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('tab', { name: 'Table' }));
    await expect(canvas.getByText('The table.')).toBeVisible();
  },
};
