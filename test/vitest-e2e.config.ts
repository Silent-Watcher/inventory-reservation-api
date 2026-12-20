import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        include: ['**/*.e2e-spec.ts'],
        exclude: ['dist/**', 'node_modules/**'],
        environment: 'node',
        fileParallelism: false,
        globalSetup: fileURLToPath(new URL('./e2e.global-setup.ts', import.meta.url)),
        hookTimeout: 120_000,
        testTimeout: 30_000,
    },
});
