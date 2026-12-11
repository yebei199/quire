import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    pool: 'forks',
    maxWorkers: 4,
    execArgv: ['--max-old-space-size=512'],
    include: ['test/**/*.test.ts'],
  },
});
