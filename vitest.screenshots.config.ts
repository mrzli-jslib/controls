import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig, type ViteUserConfig } from 'vitest/config';

import testConfig from './vitest.config';

// Makes the screenshots on the group pages in `docs/controls/`, which
// `bun run screenshots` runs with this file as Vitest's configuration. It runs
// only the screenshot tests in `test/component/screenshots/`, which the test
// projects of `vitest.config.ts` leave out, as they write into `docs/`.
const config: ViteUserConfig = defineConfig({
  // Resolves the imports as the browser tests do.
  resolve: testConfig.resolve,
  optimizeDeps: testConfig.optimizeDeps,
  plugins: [tailwindcss()],
  test: {
    name: 'screenshots',
    dir: 'test/component/screenshots',
    include: ['**/*.screenshots.tsx'],
    // The screenshots of failed tests go with the other transient files.
    attachmentsDir: testConfig.test?.attachmentsDir,
    browser: {
      enabled: true,
      headless: true,
      // Each image has two pixels for each CSS pixel, so it stays sharp on a
      // high-density screen.
      provider: playwright({ contextOptions: { deviceScaleFactor: 2 } }),
      instances: [{ browser: 'chromium' }],
    },
  },
});

export default config;
