import { defineConfig } from 'vitest/config';

// End-to-end tests: boot the whole app against a real Postgres (DATABASE_URL in .env.test or the environment).
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['test/**/*.e2e.test.ts'],
    setupFiles: ['./test/setup-env.ts'],
    fileParallelism: false,
    hookTimeout: 30_000,
    testTimeout: 30_000,
  },
});
