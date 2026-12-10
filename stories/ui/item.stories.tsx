import { File } from 'lucide-react';
import { expect } from 'storybook/test';

import preview from '../../.storybook/preview';
import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
} from '../../src';

const meta = preview.meta({
  title: 'Data display/Item',
  component: Item,
  args: { className: 'w-96', variant: 'outline' },
  render: (args) => (
    <Item {...args}>
      <ItemMedia variant='icon'>
        <File />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>report.pdf</ItemTitle>
        <ItemDescription>Uploaded today.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button size='sm' variant='outline'>
          Open
        </Button>
      </ItemActions>
    </Item>
  ),
});

export const Default = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByText('report.pdf')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Open' })).toBeVisible();
  },
});

export const Muted = meta.story({ args: { variant: 'muted' } });

export const Small = meta.story({ args: { size: 'xs' } });

export const AsALink = meta.story({
  args: {
    // The link's text is the item's children, which the rule cannot see.
    // oxlint-disable-next-line jsx-a11y/anchor-has-content, jsx-a11y/control-has-associated-label
    render: <a href='#report' />,
  },
  render: (args) => (
    <Item {...args}>
      <ItemContent>
        <ItemTitle>report.pdf</ItemTitle>
        <ItemDescription>Opens the report.</ItemDescription>
      </ItemContent>
    </Item>
  ),
});

export const InAGroup = meta.story({
  render: () => (
    <ItemGroup className='w-96'>
      <Item>
        <ItemContent>
          <ItemTitle>First</ItemTitle>
        </ItemContent>
      </Item>
      <ItemSeparator />
      <Item>
        <ItemContent>
          <ItemTitle>Second</ItemTitle>
        </ItemContent>
      </Item>
    </ItemGroup>
  ),
});
