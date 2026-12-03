/// <reference types="vite/client" />
// Vite's client types declare the CSS import.
import { withThemeByClassName } from '@storybook/addon-themes';
import type { Preview, ReactRenderer } from '@storybook/react-vite';

import './preview.css';

const preview: Preview = {
  tags: ['autodocs'],
  decorators: [
    // The toolbar switches between the light and the dark theme, which
    // theme.css keys on the dark class.
    withThemeByClassName<ReactRenderer>({
      themes: { light: '', dark: 'dark' },
      defaultTheme: 'light',
    }),
  ],
};

export default preview;
