import { defineConfig } from 'vitest/config';

// Unit tests: fast, no database. They live next to the code in __tests__ folders.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['src/**/__tests__/**/*.test.ts'],
    // Unit tests never touch a database; these only satisfy env validation.
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgres://unit:unit@localhost:1/unit',
      JWT_SECRET: 'unit-test-secret-unit-test-secret-123',
    },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/main.ts', 'src/lambda.ts', 'src/**/*.module.ts', 'src/**/__mocks__/**', 'src/aop/db/migrations/**'],
    },
  },
});
