/// <reference types="vite/client" />
// Vite's client types declare the CSS import.
import addonDocs from '@storybook/addon-docs';
import addonThemes, { withThemeByClassName } from '@storybook/addon-themes';
import { definePreview } from '@storybook/react-vite';

import './preview.css';

export default definePreview({
  tags: ['autodocs'],
  decorators: [
    // The toolbar switches between the light and the dark theme, which
    // theme.css keys on the dark class.
    withThemeByClassName({
      themes: { light: '', dark: 'dark' },
      defaultTheme: 'light',
    }),
  ],
  // The themes addon defines the theme global that the decorator and the
  // toolbar read.
  addons: [addonDocs(), addonThemes()],
});
