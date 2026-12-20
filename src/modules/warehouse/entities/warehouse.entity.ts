import { Entity, Index, Property } from "@mikro-orm/decorators/legacy";
import { AbstractBaseEntity } from "../../../shared/database/base.entity.js";
import type { Opt } from "@mikro-orm/core";

@Entity({ tableName: 'warehouses' })
@Index({ properties: ['organizationId'] })
export class Warehouse extends AbstractBaseEntity {
    @Property({ columnType: 'uuid', type: 'string', defaultRaw: 'uuidv7()' })
    publicId!: Opt<string>;

    @Property({
        type: 'bigint',
        columnType: 'bigint'
    })
    organizationId!: string;

    @Property({
        type: 'string',
        length: 120,
        nullable: true
    })
    name?: string;
}