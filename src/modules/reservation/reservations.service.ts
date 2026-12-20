import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager, raw } from '@mikro-orm/postgresql';
import { User } from '../user/entities/user.entity.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { Warehouse } from '../warehouse/entities/warehouse.entity.js';
import { Inventory } from '../inventory/entities/inventory.entity.js';
import { Reservation } from './entities/reservation.entity.js';

@Injectable()
export class ReservationsService {
    constructor(
        private readonly em: EntityManager
    ) { }

    async create(
        userContext: Pick<User, 'id' | 'organizationId'>,
        input: CreateReservationDto
    ): Promise<{
        reservationId: string;
        quantity: number;
    }> {
        return this.em.transactional(
            async (transactionalEm) => {

                // Find warehouse
                const warehouse = await transactionalEm.findOne(
                    Warehouse,
                    {
                        publicId: input.warehouseId
                    }
                );

                if (!warehouse) {
                    throw new NotFoundException({
                        statusCode: 404,
                        code: 'WAREHOUSE_NOT_FOUND',
                        message: 'Warehouse not found'
                    });
                }

                //Verify organization ownership
                if (
                    warehouse.organizationId !==
                    userContext.organizationId
                ) {
                    throw new ForbiddenException({
                        statusCode: 403,
                        code: 'WAREHOUSE_ACCESS_DENIED',
                        message: 'You do not have access to this warehouse'
                    });
                }

                // Find inventory
                const inventory = await transactionalEm.findOne(
                    Inventory,
                    {
                        warehouse: warehouse.id,
                        productId: input.productId
                    }
                );

                if (!inventory) {
                    throw new NotFoundException({
                        statusCode: 404,
                        code: 'INVENTORY_NOT_FOUND',
                        message: 'Inventory record not found'
                    });
                }

                // Atomic conditional update
                const affectedRows = await transactionalEm.nativeUpdate(
                    Inventory,
                    {
                        id: inventory.id,
                        sellableQuantity: {
                            $gte: input.quantity
                        }
                    },
                    {
                        sellableQuantity: raw(
                            'sellable_quantity - ?',
                            [input.quantity]
                        )
                    }
                );

                if (affectedRows !== 1) {
                    throw new ConflictException({
                        statusCode: 409,
                        code: 'INSUFFICIENT_STOCK',
                        message: 'Insufficient sellable inventory'
                    });
                }

                // Create reservation
                const reservation = transactionalEm.create(
                    Reservation,
                    {
                        inventory,
                        user: userContext.id,
                        quantity: input.quantity
                    }
                );

                // Flush inside transaction
                await transactionalEm.flush();

                return {
                    reservationId: reservation.publicId,
                    quantity: reservation.quantity
                };
            }
        );

    }
}