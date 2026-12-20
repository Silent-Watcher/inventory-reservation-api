import type { IDatabaseDriver, Options } from '@mikro-orm/core';
import { ReflectMetadataProvider } from '@mikro-orm/decorators/legacy';
import { Migrator } from '@mikro-orm/migrations';
import { SeedManager } from '@mikro-orm/seeder';
import { Reservation } from '../../modules/reservation/entities/reservation.entity.js';
import { Inventory } from '../../modules/inventory/entities/inventory.entity.js';
import { Warehouse } from '../../modules/warehouse/entities/warehouse.entity.js';
import { User } from '../../modules/user/entities/user.entity.js';

const DATABASE_POOL_CONNECT_TIMEOUT_MS = 5000;
const DATABASE_STATEMENT_TIMEOUT_MS = 30_000;
const DATABASE_POOL_IDLE_TIMEOUT_MS = 10_000;
const DATABASE_POOL_KEEP_ALIVE_INITIAL_DELAY_MS = 10_000;
export const DATABASE_POOL_MAX_DEFAULT = 10;

export interface MikroOrmSharedOptions {
    clientUrl: string;
    poolMax: number;
    statementTimeoutMs: number;
}

export function buildMikroOrmOptions<D extends IDatabaseDriver = IDatabaseDriver>({
    clientUrl,
    poolMax,
    statementTimeoutMs,
}: MikroOrmSharedOptions): Omit<Partial<Options<D>>, 'driver'> {
    return {
        driverOptions: {
            connectionTimeoutMillis: DATABASE_POOL_CONNECT_TIMEOUT_MS,
            max: poolMax,
            idleTimeoutMillis: DATABASE_POOL_IDLE_TIMEOUT_MS,
            statement_timeout: statementTimeoutMs,
            keepAlive: true,

            keepAliveInitialDelayMillis: DATABASE_POOL_KEEP_ALIVE_INITIAL_DELAY_MS,
        },
        metadataProvider: ReflectMetadataProvider,
        forceUtcTimezone: true,

        clientUrl,
        migrations: {
            path: 'dist/shared/database/migrations',
            pathTs: 'src/shared/database/migrations',
        },
        extensions: [Migrator, SeedManager],
        seeder: {
            path: './dist/shared/database',
            pathTs: './src/shared/database',
            defaultSeeder: 'DatabaseSeeder',
            emit: 'ts'
        },
        entities: [User, Warehouse, Inventory, Reservation],
        entitiesTs: [User, Warehouse, Inventory, Reservation],
        discovery: {
            warnWhenNoEntities: false,
        }
    };
}

export const CLI_ENTITY_PATHS: { entities: string[]; entitiesTs: string[] } = {
    entities: ['dist/modules/*/entities/*.entity.js'],
    entitiesTs: ['src/modules/*/entities/*.entity.ts'],
};

export function buildRuntimeMikroOrmOptions(
    clientUrl: string,
    poolMax: number = DATABASE_POOL_MAX_DEFAULT,
): Omit<Partial<Options>, 'driver'> & { autoLoadEntities: true } {
    return {
        ...buildMikroOrmOptions({
            clientUrl,
            poolMax,
            statementTimeoutMs: DATABASE_STATEMENT_TIMEOUT_MS,
        }),
        autoLoadEntities: true,
    };
}
