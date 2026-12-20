import { GenericContainer, Wait } from 'testcontainers';
import type { StartedNetwork, StartedTestContainer } from 'testcontainers';

export class TestPostgres {
    private container: StartedTestContainer | null = null;
    private url: string | null = null;

    async start(options?: {
        image?: string;
        username?: string;
        password?: string;
        database?: string;
        network?: StartedNetwork;
        networkAlias?: string;
    }): Promise<string> {
        const image = options?.image ?? 'postgres:18.7-alpine';
        const username = options?.username ?? 'postgres';
        const password = options?.password ?? 'local-docker-postgres';
        const database = options?.database ?? 'inventory_reservations_test';

        let builder = new GenericContainer(image)
            .withEnvironment({
                POSTGRES_USER: username,
                POSTGRES_PASSWORD: password,
                POSTGRES_DB: database,
                TZ: 'UTC',
            })
            .withExposedPorts(5432)
            .withWaitStrategy(Wait.forLogMessage('database system is ready to accept connections', 2))
            .withStartupTimeout(120_000);

        if (options?.network) {
            builder = builder
                .withNetwork(options.network)
                .withNetworkAliases(options?.networkAlias ?? 'postgres');
        }

        this.container = await builder.start();

        const host = this.container.getHost();
        const port = this.container.getMappedPort(5432);

        this.url = `postgresql://${username}:${password}@${host}:${port}/${database}`;

        return this.url;
    }

    getUrl(): string {
        if (!this.url) {
            throw new Error('TestPostgres not started. Call start() first.');
        }
        return this.url;
    }

    async stop(): Promise<void> {
        if (this.container) {
            await this.container.stop();
            this.container = null;
            this.url = null;
        }
    }
}

export async function startTestPostgres(options?: {
    image?: string;
    username?: string;
    password?: string;
    database?: string;
    network?: StartedNetwork;
    networkAlias?: string;
}): Promise<{ postgres: TestPostgres; url: string }> {
    const postgres = new TestPostgres();
    const url = await postgres.start(options);
    return { postgres, url };
}
