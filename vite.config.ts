import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages serves the site from https://<user>.github.io/CodeBreaker/
  base: '/CodeBreaker/',
  test: {
    include: ['src/**/*.test.ts'],
    passWithNoTests: true,
  },
});
