
import { createHash } from 'node:crypto';

import type { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';

import { Inventory } from '../../modules/inventory/entities/inventory.entity.js';
import { Reservation } from '../../modules/reservation/entities/reservation.entity.js';
import { User } from '../../modules/user/entities/user.entity.js';
import { Warehouse } from '../../modules/warehouse/entities/warehouse.entity.js';

function hashApiToken(token: string): string {
    return createHash('sha256')
        .update(token)
        .digest('hex');
}

export class DatabaseSeeder extends Seeder {
    async run(em: EntityManager): Promise<void> {
        const organizationId = '1001';

        // -----------------------------------
        // Users
        // -----------------------------------

        const getOrCreateUser = async (token: string): Promise<User> => {
            const apiTokenHash = hashApiToken(token);

            const existing = await em.findOne(User, {
                apiTokenHash
            });

            if (existing) {
                return existing;
            }

            return em.create(User, {
                organizationId,
                apiTokenHash
            });
        };

        const user1 = await getOrCreateUser('dev-user-001-token');
        const user2 = await getOrCreateUser('dev-user-002-token');

        // -----------------------------------
        // Warehouses
        // -----------------------------------

        const getOrCreateWarehouse = async (
            name: string
        ): Promise<Warehouse> => {
            const existing = await em.findOne(Warehouse, {
                organizationId,
                name
            });

            if (existing) {
                return existing;
            }

            return em.create(Warehouse, {
                organizationId,
                name
            });
        };

        const centralWarehouse = await getOrCreateWarehouse('Central Warehouse');
        const westWarehouse = await getOrCreateWarehouse('West Warehouse');

        // -----------------------------------
        // Inventory
        // -----------------------------------

        const getOrCreateInventory = async (
            warehouse: Warehouse,
            productId: string,
            physicalQuantity: number,
            sellableQuantity: number
        ): Promise<Inventory> => {
            const existing = await em.findOne(Inventory, {
                warehouse,
                productId
            });

            if (existing) {
                return existing;
            }

            return em.create(Inventory, {
                warehouse,
                productId,
                physicalQuantity,
                sellableQuantity
            });
        };

        const centralKeyboard = await getOrCreateInventory(
            centralWarehouse,
            'SKU-KEYBOARD',
            100,
            90
        );

        const centralMouse = await getOrCreateInventory(
            centralWarehouse,
            'SKU-MOUSE',
            50,
            45
        );

        const westKeyboard = await getOrCreateInventory(
            westWarehouse,
            'SKU-KEYBOARD',
            40,
            37
        );

        // -----------------------------------
        // Reservations
        // -----------------------------------

        const getOrCreateReservation = async (
            inventory: Inventory,
            user: User,
            quantity: number
        ): Promise<void> => {
            const existing = await em.findOne(Reservation, {
                inventory,
                user,
                quantity
            });

            if (existing) {
                return;
            }

            em.create(Reservation, {
                inventory,
                user,
                quantity
            });
        };

        await getOrCreateReservation(centralKeyboard, user1, 4);
        await getOrCreateReservation(centralKeyboard, user2, 6);

        await getOrCreateReservation(centralMouse, user1, 5);

        await getOrCreateReservation(westKeyboard, user2, 3);
    }
}
