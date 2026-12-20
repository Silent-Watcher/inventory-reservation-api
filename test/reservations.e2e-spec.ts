
import 'reflect-metadata';

import {
    INestApplication,
    ValidationPipe
} from '@nestjs/common';

import { Test } from '@nestjs/testing';
import { EntityManager } from '@mikro-orm/postgresql';
import { createHash } from 'node:crypto';
import request from 'supertest';

import { AppModule } from '../src/modules/app/app.module.js';

import { Reservation } from '../src/modules/reservation/entities/reservation.entity.js';
import { Inventory } from '../src/modules/inventory/entities/inventory.entity.js';
import { Warehouse } from '../src/modules/warehouse/entities/warehouse.entity.js';
import { User } from '../src/modules/user/entities/user.entity.js';

import { describe, beforeAll, afterAll, beforeEach, it, expect } from 'vitest';

// Organization IDs (BIGINT)
const ORG_A = '1001';
const ORG_B = '2002';

// Warehouse public IDs
const WH_A = '11111111-1111-7111-8111-111111111111';
const WH_A2 = '22222222-2222-7222-8222-222222222222';
const WH_B = '33333333-3333-7333-8333-333333333333';

// User public IDs
const USER_A1 = '44444444-4444-7444-8444-444444444444';
const USER_A2 = '55555555-5555-7555-8555-555555555555';
const USER_B = '66666666-6666-7666-8666-666666666666';

// Inventory public IDs
const INVENTORY_A = '77777777-7777-7777-8777-777777777777';
const INVENTORY_A2 = '88888888-8888-7888-8888-888888888888';
const INVENTORY_B = '99999999-9999-7999-8999-999999999999';

// API Tokens
const TOKEN_A1 = 'integration-org-a-user-1';
const TOKEN_A2 = 'integration-org-a-user-2';
const TOKEN_B = 'integration-org-b-user';

const hash = (token: string) =>
    createHash('sha256')
        .update(token)
        .digest('hex');

describe('Reservations API (PostgreSQL integration)', () => {
    let app: INestApplication;
    let em: EntityManager;

    beforeAll(async () => {
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule]
        }).compile();

        app = moduleRef.createNestApplication();

        app.useGlobalPipes(
            new ValidationPipe({
                whitelist: true,
                forbidNonWhitelisted: true,
                transform: true
            })
        );

        await app.init();

        em = app.get(EntityManager).fork();

        await em.transactional(async (tx) => {
            // Clean existing test data in FK dependency order.
            await tx.nativeDelete(Reservation, {});
            await tx.nativeDelete(Inventory, {});
            await tx.nativeDelete(Warehouse, {});
            await tx.nativeDelete(User, {});

            // -----------------------------------
            // Users
            // -----------------------------------

            const userA1 = tx.create(User, {
                publicId: USER_A1,
                organizationId: ORG_A,
                apiTokenHash: hash(TOKEN_A1)
            });

            const userA2 = tx.create(User, {
                publicId: USER_A2,
                organizationId: ORG_A,
                apiTokenHash: hash(TOKEN_A2)
            });

            tx.create(User, {
                publicId: USER_B,
                organizationId: ORG_B,
                apiTokenHash: hash(TOKEN_B)
            });

            // -----------------------------------
            // Warehouses
            // -----------------------------------

            const warehouseA = tx.create(Warehouse, {
                publicId: WH_A,
                organizationId: ORG_A,
                name: 'A central'
            });

            const warehouseA2 = tx.create(Warehouse, {
                publicId: WH_A2,
                organizationId: ORG_A,
                name: 'A north'
            });

            const warehouseB = tx.create(Warehouse, {
                publicId: WH_B,
                organizationId: ORG_B,
                name: 'B central'
            });

            // -----------------------------------
            // Inventory
            // -----------------------------------

            tx.create(Inventory, {
                publicId: INVENTORY_A,
                warehouse: warehouseA,
                productId: 'product-123',
                physicalQuantity: 100,
                sellableQuantity: 5
            });

            tx.create(Inventory, {
                publicId: INVENTORY_A2,
                warehouse: warehouseA2,
                productId: 'product-123',
                physicalQuantity: 50,
                sellableQuantity: 10
            });

            tx.create(Inventory, {
                publicId: INVENTORY_B,
                warehouse: warehouseB,
                productId: 'product-123',
                physicalQuantity: 80,
                sellableQuantity: 20
            });

            await tx.flush();
        });
    });


    afterAll(async () => {
        await app?.close();
    });

    beforeEach(async () => {
        await em.nativeDelete(Reservation, {});

        // Reset all inventory quantities before each test.
        await em.nativeUpdate(
            Inventory,
            { publicId: INVENTORY_A },
            {
                physicalQuantity: 100,
                sellableQuantity: 5
            }
        );

        await em.nativeUpdate(
            Inventory,
            { publicId: INVENTORY_A2 },
            {
                physicalQuantity: 50,
                sellableQuantity: 10
            }
        );

        await em.nativeUpdate(
            Inventory,
            { publicId: INVENTORY_B },
            {
                physicalQuantity: 80,
                sellableQuantity: 20
            }
        );
    });

    it('creates a reservation and only decreases sellable quantity', async () => {
        const response = await request(app.getHttpServer())
            .post('/reservations')
            .set('Authorization', `Bearer ${TOKEN_A1}`)
            .send({
                productId: 'product-123',
                warehouseId: WH_A,
                quantity: 2
            })
            .expect(201);

        const reservation = await em.findOneOrFail(Reservation, {
            inventory: {
                publicId: INVENTORY_A
            },
            user: {
                publicId: USER_A1
            }
        });

        expect(response.body).toEqual({
            reservationId: reservation.publicId,
            quantity: 2
        });

        const inventory = await em.findOneOrFail(Inventory, {
            publicId: INVENTORY_A
        });

        expect(inventory.sellableQuantity).toBe(3);
        expect(inventory.physicalQuantity).toBe(100);

        expect(await em.count(Reservation, {})).toBe(1);
    });

    it('returns conflict when stock is insufficient', async () => {
        const response = await request(app.getHttpServer())
            .post('/reservations')
            .set('Authorization', `Bearer ${TOKEN_A1}`)
            .send({
                productId: 'product-123',
                warehouseId: WH_A,
                quantity: 6
            })
            .expect(409);

        expect(response.body.code).toBe('INSUFFICIENT_STOCK');

        expect(await em.count(Reservation, {})).toBe(0);

        const inventory = await em.findOneOrFail(Inventory, {
            publicId: INVENTORY_A
        });

        expect(inventory.sellableQuantity).toBe(5);
        expect(inventory.physicalQuantity).toBe(100);
    });

    it('allows another user in the same organization', async () => {
        await request(app.getHttpServer())
            .post('/reservations')
            .set('Authorization', `Bearer ${TOKEN_A2}`)
            .send({
                productId: 'product-123',
                warehouseId: WH_A2,
                quantity: 1
            })
            .expect(201);

        const reservation = await em.findOneOrFail(Reservation, {
            inventory: {
                publicId: INVENTORY_A2
            },
            user: {
                publicId: USER_A2
            }
        });

        expect(reservation.quantity).toBe(1);
    });

    it('rejects access to another organization warehouse', async () => {
        const response = await request(app.getHttpServer())
            .post('/reservations')
            .set('Authorization', `Bearer ${TOKEN_A1}`)
            .send({
                productId: 'product-123',
                warehouseId: WH_B,
                quantity: 1
            })
            .expect(403);

        expect(response.body.code).toBe('WAREHOUSE_ACCESS_DENIED');
    });

    it('rejects missing and invalid tokens', async () => {
        await request(app.getHttpServer())
            .post('/reservations')
            .send({
                productId: 'product-123',
                warehouseId: WH_A,
                quantity: 1
            })
            .expect(401);

        await request(app.getHttpServer())
            .post('/reservations')
            .set('Authorization', 'Bearer invalid-token')
            .send({
                productId: 'product-123',
                warehouseId: WH_A,
                quantity: 1
            })
            .expect(401);
    });

    it.each([0, -1, 1.5])(
        'rejects invalid quantity %s',
        async (quantity) => {
            await request(app.getHttpServer())
                .post('/reservations')
                .set('Authorization', `Bearer ${TOKEN_A1}`)
                .send({
                    productId: 'product-123',
                    warehouseId: WH_A,
                    quantity
                })
                .expect(400);
        }
    );

    it('allows exactly one of two concurrent requests', async () => {
        const server = app.getHttpServer();

        const [first, second] = await Promise.all([
            request(server)
                .post('/reservations')
                .set('Authorization', `Bearer ${TOKEN_A1}`)
                .send({
                    productId: 'product-123',
                    warehouseId: WH_A,
                    quantity: 4
                }),

            request(server)
                .post('/reservations')
                .set('Authorization', `Bearer ${TOKEN_A2}`)
                .send({
                    productId: 'product-123',
                    warehouseId: WH_A,
                    quantity: 4
                })
        ]);

        expect(
            [first.status, second.status].sort()
        ).toEqual([201, 409]);

        const inventory = await em.findOneOrFail(Inventory, {
            publicId: INVENTORY_A
        });

        expect(inventory.sellableQuantity).toBe(1);
        expect(inventory.physicalQuantity).toBe(100);

        expect(await em.count(Reservation, {})).toBe(1);
    });
});
