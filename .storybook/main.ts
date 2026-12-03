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
  viteFinal: (viteConfig) =>
    mergeConfig(viteConfig, {
      plugins: [tailwindcss()],
      resolve: {
        // Linked @mrzli-jslib/* libraries are read from their source. The
        // list replaces Vite's defaults, so it repeats them.
        conditions: ['@mrzli-jslib/source', ...defaultClientConditions],
        // A linked react library has its own react and react-dom in its
        // folder. They resolve from this library's folder instead, because
        // two copies of React break hooks.
        dedupe: ['react', 'react-dom'],
      },
    }),
};

export default config;
