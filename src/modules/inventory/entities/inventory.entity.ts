import { AbstractBaseEntity } from '../../../shared/database/base.entity.js';
import { Check, Entity, ManyToOne, Property, Unique } from '@mikro-orm/decorators/legacy';
import { Warehouse } from '../../warehouse/entities/warehouse.entity.js';

@Entity({ tableName: 'inventory' })
@Unique({
    properties: ['warehouse', 'productId']
})
@Check({
    expression: 'physical_quantity >= 0'
})
@Check({
    expression: 'sellable_quantity >= 0'
})
export class Inventory extends AbstractBaseEntity {
    @Property({ columnType: 'uuid', type: 'string', defaultRaw: 'uuidv7()' })
    publicId!: string;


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