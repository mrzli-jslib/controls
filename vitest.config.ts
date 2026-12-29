import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import tailwindcss from '@tailwindcss/vite';
import { playwright } from '@vitest/browser-playwright';
import { defaultClientConditions } from 'vite';
import { defineConfig, type ViteUserConfig } from 'vitest/config';

// Linked @mrzli-jslib/* libraries are read from their source.
const sourceCondition = '@mrzli-jslib/source';

// The browser of a browser-mode project. Each project needs its own object,
// because Vitest names the instances in place, and two projects that share
// them fail as projects with the same name.
function chromium() {
  return {
    enabled: true,
    headless: true,
    provider: playwright(),
    instances: [{ browser: 'chromium' as const }],
    // Screenshots that a test takes go with the other transient files.
    screenshotDirectory: '.scratch/temp/vitest/screenshots',
  };
}

const config: ViteUserConfig = defineConfig({
  resolve: {
    // For the browser projects. This list replaces Vite's defaults, so it
    // repeats them.
    conditions: [sourceCondition, ...defaultClientConditions],
    // A linked react library has its own react and react-dom in its folder,
    // and Vite would resolve its imports of them there. Two copies of React
    // break hooks, so they resolve from this library's folder.
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    // Each run bundles the browser projects' dependencies anew, from what the
    // tests and stories import, instead of reusing Vite's cache. Vite trusts
    // its cache while the lockfile and its configuration stay the same. With
    // a cache, it would find an import that the cache lacks, such as another
    // @base-ui/react part, only while the tests run. It would then bundle it
    // and reload the running tests, which can then fail. Listing the
    // dependencies in include instead would need a list of its own in each
    // library.
    force: true,
  },
  ssr: {
    resolve: {
      // For the Node project. Vitest adds this condition to its default ones.
      conditions: [sourceCondition],
    },
  },
  test: {
    // Attachments, such as the screenshots of failed browser tests, go with
    // the other transient files.
    attachmentsDir: '.scratch/temp/vitest/attachments',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/index.ts'],
      reporter: [['text', { skipFull: false }]],
    },
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          // Tests are in test/. Vitest follows symbolic links, so a scan from
          // the library's folder would also find, through .links/mrzli-jslib,
          // the tests of the libraries that it depends on.
          dir: 'test/unit',
          environment: 'node',
          // In milliseconds. While other checks keep every processor busy, a
          // correct test or hook can take longer than Vitest's defaults of 5
          // and 10 seconds.
          testTimeout: 30_000,
          hookTimeout: 30_000,
          typecheck: {
            enabled: true,
            // The unit tests' configuration, which references the source's,
            // so that TypeScript's build mode checks both, as the typecheck
            // script does.
            tsconfig: 'tsconfig.node.json',
            build: true,
          },
        },
      },
      {
        extends: true,
        plugins: [tailwindcss()],
        test: {
          name: 'component',
          dir: 'test/component',
          include: ['**/*.test.tsx'],
          setupFiles: ['test/component/setup.ts'],
          browser: chromium(),
        },
      },
      {
        extends: true,
        // Runs every story in stories/ as a test: it must render without an
        // error, and its play function, when it has one, must pass.
        plugins: [storybookTest({ configDir: '.storybook' })],
        test: {
          name: 'stories',
          browser: chromium(),
        },
      },
    ],
  },
});

export default config;
