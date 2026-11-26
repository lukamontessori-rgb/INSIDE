// @ts-check
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';

export default defineConfig(
  {
    ignores: ['dist/', '.astro/', 'node_modules/', 'playwright-report/', 'test-results/', '.lighthouseci/'],
  },
  tseslint.configs.strict,
  astro.configs.recommended,
  {
    rules: {
      // Rule book Part 2: no `any` without a comment saying why.
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
);
