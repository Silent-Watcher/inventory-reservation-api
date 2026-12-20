import { Check, Entity, PrimaryKey, Property } from '@mikro-orm/decorators/legacy';
import { BigIntType } from '@mikro-orm/core';
import type { Opt } from '@mikro-orm/core';

@Entity({ abstract: true })
@Check({ name: 'base_entity_id_positive', expression: 'id > 0' })
export abstract class AbstractBaseEntity {

    @PrimaryKey({ type: new BigIntType('string'), autoincrement: true })
    id!: string;

    @Property({
        type: 'string',
        columnType: 'uuid',
        defaultRaw: 'uuidv7()',
        unique: true
    })
    publicId!: Opt<string>;

    @Property({ onCreate: () => new Date(), type: Date, columnType: 'timestamptz(3)' })
    createdAt: Opt<Date> = new Date();

    @Property({ onUpdate: () => new Date(), nullable: true, type: Date, columnType: 'timestamptz(3)' })
    updatedAt: Opt<Date> | null = null;

    @Property({ version: true })
    version: Opt<number> = 1;

    @Property({ nullable: true, type: Date, columnType: 'timestamptz(3)' })
    deletedAt: Opt<Date> | null = null;
}
