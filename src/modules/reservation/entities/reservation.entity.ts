import { Check, Entity, Index, ManyToOne, Property } from "@mikro-orm/decorators/legacy";
import { Inventory } from "../../inventory/entities/inventory.entity.js";
import { User } from "../../user/entities/user.entity.js";
import { AbstractBaseEntity } from "../../../shared/database/base.entity.js";

@Entity({ tableName: 'reservations' })
@Check({
    expression: 'quantity > 0'
})
@Index({
    properties: ['inventory', 'createdAt']
})
export class Reservation extends AbstractBaseEntity {
    @ManyToOne(() => Inventory, {
        fieldName: 'inventory_id'
    })
    inventory!: Inventory;

    @ManyToOne(() => User, {
        fieldName: 'user_id'
    })
    user!: User;

    @Property({ type: 'integer' })
    quantity!: number;
}