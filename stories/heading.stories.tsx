import preview from '../.storybook/preview';
import { Heading } from '../src';

const meta = preview.meta({
  title: 'Data display/Heading',
  component: Heading,
  args: { children: 'Tag sets' },
});

export const Default = meta.story();

// A short heading with the rest under the pointer, such as a list's count.
export const WithTitle = meta.story({
  args: { children: '12/40', title: '12 of 40 fruits not picked yet' },
});
