import type { TestProject } from 'vitest/node';
import { startTestPostgres } from './testcontainers.js';


declare module 'vitest' {
    interface ProvidedContext {
        e2ePostgresUrl: string;
    }
}

export default async function setup(project: TestProject): Promise<() => Promise<void>> {
    const { postgres, url } = await startTestPostgres();
    project.provide('e2ePostgresUrl', url);

    return async () => {
        await postgres.stop();
    };
}
