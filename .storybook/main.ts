import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';
import { defaultClientConditions, mergeConfig } from 'vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.tsx'],
  framework: '@storybook/react-vite',
  addons: ['@storybook/addon-docs', '@storybook/addon-themes', '@storybook/addon-vitest'],
  core: {
    disableTelemetry: true,
  },
  typescript: {
    // Storybook reads component props through the TypeScript compiler API,
    // which TypeScript 7.0 lacks. TypeScript 6 supplies it for Storybook
    // alone. Remove this and @typescript/typescript6 once TypeScript 7.1 is
    // stable and pinned.
    docgenSpecifier: '@typescript/typescript6',
  },
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      plugins: [tailwindcss()],
      resolve: {
        // Linked @mrzli-jslib/* libraries are read from their source. The
        // list replaces Vite's defaults, so it repeats them.
        conditions: ['@mrzli-jslib/source', ...defaultClientConditions],
        // A linked react library has its own react and react-dom in its
        // folder, and Vite would resolve its imports of them there. Two
        // copies of React break hooks, so they resolve from this library's
        // folder.
        dedupe: ['react', 'react-dom'],
      },
    }),
};

export default config;
