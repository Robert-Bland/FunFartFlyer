import { defineConfig } from 'vitest/config';

export default defineConfig({
  // GitHub Pages serves this repo at https://robert-bland.github.io/FunFartFlyer/,
  // so every asset URL must start with /FunFartFlyer/. The path is case sensitive.
  base: '/FunFartFlyer/',
  test: {
    include: ['src/**/*.test.ts'],
  },
});
