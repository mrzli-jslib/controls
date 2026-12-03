import type { Meta, StoryObj } from '@storybook/react-vite';

// Placeholder that lets an empty library pass `bun run verify`, and shows that
// the stories run as checks. Delete it with the first real story.
const meta: Meta = {
  title: 'Placeholder',
  render: () => <p>No components yet.</p>,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
