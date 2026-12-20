import { Entity, Property } from '@mikro-orm/decorators/legacy';
import { AbstractBaseEntity } from '../../../shared/database/base.entity.js';
import type { Opt } from '@mikro-orm/core';

@Entity({ tableName: 'users' })
export class User extends AbstractBaseEntity {
    @Property({ columnType: 'uuid', type: 'string', defaultRaw: 'uuidv7()' })
    publicId!: Opt<string>;

    @Property({
        type: 'bigint',
        columnType: 'bigint'
    })
    organizationId!: string;

    @Property({
        type: 'string',
        length: 64,
        unique: true,
        hidden: true
    })
    apiTokenHash!: string;
}