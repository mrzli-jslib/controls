import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

// Placeholder that lets an empty library pass `bun run verify`, and shows that
// component tests run in the browser. Delete it with the first real component
// test.
describe('placeholder', () => {
  it('renders in the browser', async () => {
    const screen = await render(<p>No components yet.</p>);
    await expect.element(screen.getByText('No components yet.')).toBeVisible();
  });
});
