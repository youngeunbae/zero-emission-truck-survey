import { defineConfig } from 'vitest/config';

// Unit tests (like testthat in R): pure functions and config checks.
// Browser tests live in tests/e2e and run with Playwright instead.
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
  },
});
