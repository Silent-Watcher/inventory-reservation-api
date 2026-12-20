import 'reflect-metadata';

import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { EntityManager, MikroORM } from '@mikro-orm/core';
import { createHash } from 'node:crypto';
import request from 'supertest';

import {
    afterAll,
    beforeAll,
    beforeEach,
    describe,
    expect,
    inject,
    it,
} from 'vitest';

import { Inventory } from '../src/modules/inventory/entities/inventory.entity.js';
import { Reservation } from '../src/modules/reservation/entities/reservation.entity.js';

import { MIKRO_ORM_MODULE_OPTIONS } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';

import {
    buildRuntimeMikroOrmOptions,
    DATABASE_POOL_MAX_DEFAULT,
} from '../src/shared/database/mikro-orm.options.js';
import { Warehouse } from '../src/modules/warehouse/entities/warehouse.entity.js';
import { User } from '../src/modules/user/entities/user.entity.js';

const ORGANIZATION_ID = '1001';

const USER_PUBLIC_ID = '44444444-4444-7444-8444-444444444444';
const WAREHOUSE_PUBLIC_ID = '11111111-1111-7111-8111-111111111111';
const INVENTORY_PUBLIC_ID = '77777777-7777-7777-8777-777777777777';

const PRODUCT_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

const API_TOKEN = 'e2e-user-token';

const hash = (value: string): string =>
    createHash('sha256')
        .update(value)
        .digest('hex');

describe('Reservations API (E2E)', () => {
    let app: INestApplication | undefined;
    let em: EntityManager;

    beforeAll(async () => {
        // Get the PostgreSQL URL provided by Testcontainers.
        const databaseUrl = inject('e2ePostgresUrl');

        // Set DATABASE_URL before importing AppModule.
        process.env.DATABASE_URL = databaseUrl;

        // Dynamically import AppModule after setting the database URL.
        const { AppModule } = await import(
            '../src/modules/app/app.module.js'
        );

        // Create Nest testing module with explicit MikroORM configuration.
        const moduleRef = await Test.createTestingModule({
            imports: [AppModule],
        })
            .overrideProvider(MIKRO_ORM_MODULE_OPTIONS)
            .useValue({
                driver: PostgreSqlDriver,
                ...buildRuntimeMikroOrmOptions(
                    databaseUrl,
                    DATABASE_POOL_MAX_DEFAULT,
                ),
            })
            .compile();

        // Initialize Nest application.
        app = moduleRef.createNestApplication();

        await app.init();

        // Create database schema from Entity metadata.
        const orm = app.get(MikroORM);

        await orm.schema.create();

        // Get a forked EntityManager for test operations.
        em = app.get(EntityManager).fork();

        // Seed initial test data.
        await em.transactional(async (tx) => {
            const user = tx.create(User, {
                publicId: USER_PUBLIC_ID,
                organizationId: ORGANIZATION_ID,
                apiTokenHash: hash(API_TOKEN),
            });

            const warehouse = tx.create(Warehouse, {
                publicId: WAREHOUSE_PUBLIC_ID,
                organizationId: ORGANIZATION_ID,
                name: 'E2E Warehouse',
            });

            tx.create(Inventory, {
                publicId: INVENTORY_PUBLIC_ID,
                warehouse,
                productId: PRODUCT_ID,
                physicalQuantity: 100,
                sellableQuantity: 5,
            });

            await tx.flush();
        });
    }, 120_000);



    afterAll(async () => {
        await app?.close();
    });

    beforeEach(async () => {
        em.clear();

        await em.nativeDelete(Reservation, {});

        await em.nativeUpdate(
            Inventory,
            {
                publicId: INVENTORY_PUBLIC_ID,
            },
            {
                physicalQuantity: 100,
                sellableQuantity: 5,
            },
        );

        em.clear();
    });

    it('creates a reservation and decreases sellable quantity', async () => {
        const response = await request(app!.getHttpServer())
            .post('/reservations')
            .set('Authorization', `Bearer ${API_TOKEN}`)
            .send({
                productId: PRODUCT_ID,
                warehouseId: WAREHOUSE_PUBLIC_ID,
                quantity: 2,
            })
            .expect(201);

        em.clear();

        const reservation = await em.findOneOrFail(Reservation, {
            inventory: {
                publicId: INVENTORY_PUBLIC_ID,
            },
            user: {
                publicId: USER_PUBLIC_ID,
            },
        });

        expect(response.body).toEqual({
            reservationId: reservation.publicId,
            quantity: 2,
        });

        const inventory = await em.findOneOrFail(Inventory, {
            publicId: INVENTORY_PUBLIC_ID,
        });

        expect(inventory.sellableQuantity).toBe(3);
        expect(inventory.physicalQuantity).toBe(100);

        expect(await em.count(Reservation, {})).toBe(1);
    });

    it('returns conflict when stock is insufficient', async () => {
        const response = await request(app!.getHttpServer())
            .post('/reservations')
            .set('Authorization', `Bearer ${API_TOKEN}`)
            .send({
                productId: PRODUCT_ID,
                warehouseId: WAREHOUSE_PUBLIC_ID,
                quantity: 6,
            })
            .expect(409);

        expect(response.body.code).toBe('INSUFFICIENT_STOCK');

        em.clear();

        const inventory = await em.findOneOrFail(Inventory, {
            publicId: INVENTORY_PUBLIC_ID,
        });

        expect(inventory.sellableQuantity).toBe(5);
        expect(inventory.physicalQuantity).toBe(100);

        expect(await em.count(Reservation, {})).toBe(0);
    });
});