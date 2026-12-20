import 'reflect-metadata';
import { createHash } from 'node:crypto';
import { MikroORM } from '@mikro-orm/postgresql';
import databaseConfig from '../config/database.config.js';
import { Reservation } from '../../modules/reservation/entities/reservation.entity.js';
import { Inventory } from '../../modules/inventory/entities/inventory.entity.js';
import { Warehouse } from '../../modules/warehouse/entities/warehouse.entity.js';
import { User } from '../../modules/user/entities/user.entity.js';

const ORGANIZATION_A =
    'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

const ORGANIZATION_B =
    'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

const WAREHOUSE_A1 =
    '11111111-1111-4111-8111-111111111111';

const WAREHOUSE_A2 =
    '22222222-2222-4222-8222-222222222222';

const WAREHOUSE_B1 =
    '33333333-3333-4333-8333-333333333333';

function tokenHash(token: string): string {
    return createHash('sha256')
        .update(token)
        .digest('hex');
}

async function seed(): Promise<void> {
    const { url } = databaseConfig();
    const orm = await MikroORM.init({ clientUrl: url });

    try {
        await orm.em.transactional(async (em) => {

            // Clean existing exercise data
            await em.nativeDelete(Reservation, {});
            await em.nativeDelete(Inventory, {});
            await em.nativeDelete(Warehouse, {});
            await em.nativeDelete(User, {});

            // Users
            const users = [
                {
                    organizationId: ORGANIZATION_A,
                    publicId: '01a29547-21ad-758f-9e9d-b75e7307eb5f',
                    token:
                        process.env.DEV_TOKEN_ORG_A_USER_1 ??
                        'local-org-a-user-1'
                },
                {
                    organizationId: ORGANIZATION_A,
                    publicId: '01a29547-bde7-75cb-b175-5f8ed10d8c3a',
                    token:
                        process.env.DEV_TOKEN_ORG_A_USER_2 ??
                        'local-org-a-user-2'
                },
                {
                    organizationId: ORGANIZATION_B,
                    publicId: '01a29547-f3a0-7019-8166-5d5ec156d1d2',
                    token:
                        process.env.DEV_TOKEN_ORG_B_USER_1 ??
                        'local-org-b-user-1'
                }
            ];

            for (const user of users) {
                em.create(User, {
                    organizationId: user.organizationId,
                    publicId: user.publicId,
                    apiTokenHash: tokenHash(user.token)
                });
            }

            // Warehouses
            const warehouseA1 = em.create(Warehouse, {
                publicId: WAREHOUSE_A1,
                organizationId: ORGANIZATION_A,
                name: 'Organization A - Central'
            });

            const warehouseA2 = em.create(Warehouse, {
                publicId: WAREHOUSE_A2,
                organizationId: ORGANIZATION_A,
                name: 'Organization A - North'
            });

            const warehouseB1 = em.create(Warehouse, {
                publicId: WAREHOUSE_B1,
                organizationId: ORGANIZATION_B,
                name: 'Organization B - Central'
            });

            // Inventory
            em.create(Inventory, {
                warehouse: warehouseA1,
                publicId: '01a29548-823b-7684-b0ca-ee13829fa0f4',
                productId: '1',
                physicalQuantity: 100,
                sellableQuantity: 5
            });

            em.create(Inventory, {
                warehouse: warehouseA2,
                publicId: '01a29549-5ac5-7653-8532-b613b3b6e7e9',
                productId: '2',
                physicalQuantity: 50,
                sellableQuantity: 12
            });

            em.create(Inventory, {
                warehouse: warehouseB1,
                productId: '3',
                publicId: '01a29549-8e13-772b-adc5-699c7d5a88b7',
                physicalQuantity: 80,
                sellableQuantity: 20
            });

            em.create(Inventory, {
                warehouse: warehouseA1,
                productId: '4',
                publicId: '01a29549-df05-74db-83ec-a1fa0eda75e8',
                physicalQuantity: 30,
                sellableQuantity: 30
            });
        });

        process.stdout.write(
            'Seed completed successfully.\n'
        );
    } finally {
        await orm.close(true);
    }
}

void seed().catch((error: unknown) => {
    process.stderr.write(
        `${error instanceof Error ? error.stack : String(error)}\n`
    );

    process.exitCode = 1;
});