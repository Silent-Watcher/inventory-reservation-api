import { BaseEntity } from '@mikro-orm/core';
import { Entity, Property } from '@mikro-orm/decorators/legacy';

@Entity({ tableName: 'users' })
export class User extends BaseEntity {
    @Property({ columnType: 'uuid', defaultRaw: 'uuidv7()' })
    publicId!: string;

    @Property({ columnType: 'uuid' })
    organizationId!: string;

    @Property({
        length: 64,
        unique: true,
        hidden: true
    })
    apiTokenHash!: string;
}