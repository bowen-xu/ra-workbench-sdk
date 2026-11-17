import {defineConfig} from 'vitest/config';

export default defineConfig({test: {
  include: ['packages/{core,data,writing,workbench-sdk}/src/**/*.test.ts',
    'tests/{agent,contracts}/**/*.test.ts', 'tests/e2e/ai/**/*.test.ts'],
  execArgv: process.allowedNodeEnvironmentFlags.has('--no-experimental-webstorage')
    ? ['--no-experimental-webstorage'] : [],
}});
