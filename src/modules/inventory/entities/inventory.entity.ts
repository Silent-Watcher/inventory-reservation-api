import { AbstractBaseEntity } from '../../../shared/database/base.entity.js';
import { Check, Entity, ManyToOne, Property, Unique } from '@mikro-orm/decorators/legacy';
import { Warehouse } from '../../warehouse/entities/warehouse.entity.js';
import type { Opt } from '@mikro-orm/core';

@Entity({ tableName: 'inventory' })
@Unique({
    properties: ['warehouse', 'productId'],
    name: 'uq_inventory_warehouse_product'
})
@Check({
    name: 'chk_inventory_physical_quantity_non_negative',
    expression: 'physical_quantity >= 0'
})

@Check({
    name: 'chk_inventory_sellable_quantity_non_negative',
    expression: 'sellable_quantity >= 0'
})
export class Inventory extends AbstractBaseEntity {
    @Property({ columnType: 'uuid', type: 'string', defaultRaw: 'uuidv7()' })
    publicId!: Opt<string>;

    @ManyToOne(() => Warehouse, {
        fieldName: 'warehouse_id'
    })
    warehouse!: Warehouse;

    @Property({ length: 120, type: 'string', columnType: 'varchar(120)' })
    productId!: string;

    @Property({ type: 'integer' })
    physicalQuantity!: number;

    @Property({ type: 'integer' })
    sellableQuantity!: number;
}