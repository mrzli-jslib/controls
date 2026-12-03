/// <reference types="vite/client" />
// Vite's client types declare the CSS import.
import { describe, expect, it } from 'vitest';
import { render } from 'vitest-browser-react';

import './missing-source.css';

// An app's stylesheet names a linked library's dist/ in an @source line, also
// before the library is built. Tailwind's documentation doesn't say that it
// accepts a folder that doesn't exist, so this checks it: the stylesheet still
// compiles, with the classes that Tailwind finds in the library's files.
describe('missing-source', () => {
  it('compiles a stylesheet whose @source folder does not exist', async () => {
    const screen = await render(<p className='missing-source-marker'>Marker</p>);
    await expect.element(screen.getByText('Marker')).toHaveStyle({ color: 'rgb(1, 2, 3)' });
  });
});
