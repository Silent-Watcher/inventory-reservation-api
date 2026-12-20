import { Migration } from '@mikro-orm/migrations';

export class Migration20261220190342 extends Migration {

  override name = 'Migration20261220190342';

  override up(): void | Promise<void> {
    this.addSql(`create table "warehouses" ("id" bigserial primary key, "created_at" timestamptz(3) not null, "updated_at" timestamptz(3) null, "version" int not null default 1, "deleted_at" timestamptz(3) null, "public_id" uuid not null default uuidv7(), "organization_id" bigint not null, "name" varchar(120) null);`);
    this.addSql(`create index "warehouses_organization_id_index" on "warehouses" ("organization_id");`);

    this.addSql(`alter table "warehouses" add constraint "base_entity_id_positive" check (id > 0);`);
  }

  override down(): void | Promise<void> {
    this.addSql(`drop table if exists "warehouses" cascade;`);
  }

}
