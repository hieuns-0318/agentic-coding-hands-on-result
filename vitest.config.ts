import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      // Mirror tsconfig.json paths: "@/*" → project root
      '@': path.resolve(__dirname, '.'),
    },
  },
  test: {
    // Scope to application source tests only; avoids picking up the
    // pre-existing .claude/ hook test suites unrelated to the app.
    include: [
      '*.test.ts',
      'lib/**/*.test.{ts,tsx}',
      'app/**/*.test.{ts,tsx}',
      'components/**/*.test.{ts,tsx}',
    ],
    // Load .env.local so integration suites can reach the real Supabase project.
    setupFiles: ['./vitest.setup.ts'],
    // Default environment for lib (node-only) tests.
    // Component test files opt in to jsdom via the @vitest-environment docblock.
    environment: 'node',
    globals: true,
    environmentOptions: {
      jsdom: {
        url: 'http://localhost:3000',
      },
    },
    // Default pool isolates each test file in its own worker, so jsdom DOM
    // memory is released per file. (Forcing a single worker accumulates jsdom
    // memory across files and OOMs — keep the per-file isolation.)
  },
});
