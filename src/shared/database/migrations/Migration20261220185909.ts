import { Migration } from '@mikro-orm/migrations';

export class Migration20261220185909 extends Migration {

    override name = 'Migration20261220185909';

    override up(): void | Promise<void> {
        this.addSql(`create table "users" ("id" bigserial primary key, "created_at" timestamptz(3) not null, "updated_at" timestamptz(3) null, "version" int not null default 1, "deleted_at" timestamptz(3) null, "public_id" uuid not null default uuidv7(), "organization_id" bigint not null, "api_token_hash" varchar(64) not null);`);
        this.addSql(`alter table "users" add constraint "users_api_token_hash_unique" unique ("api_token_hash");`);

        this.addSql(`alter table "users" add constraint "base_entity_id_positive" check (id > 0);`);
    }

    override down(): void | Promise<void> {
        this.addSql(`drop table if exists "users" cascade;`);
    }

}
