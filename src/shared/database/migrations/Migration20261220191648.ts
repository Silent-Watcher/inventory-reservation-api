import { Migration } from '@mikro-orm/migrations';

export class Migration20261220191648 extends Migration {

  override name = 'Migration20261220191648';

  override up(): void | Promise<void> {
    this.addSql(`create table "users" ("id" bigserial primary key, "created_at" timestamptz(3) not null, "updated_at" timestamptz(3) null, "version" int not null default 1, "deleted_at" timestamptz(3) null, "public_id" uuid not null default uuidv7(), "organization_id" bigint not null, "api_token_hash" varchar(64) not null);`);
    this.addSql(`alter table "users" add constraint "users_api_token_hash_unique" unique ("api_token_hash");`);

    this.addSql(`create table "warehouses" ("id" bigserial primary key, "created_at" timestamptz(3) not null, "updated_at" timestamptz(3) null, "version" int not null default 1, "deleted_at" timestamptz(3) null, "public_id" uuid not null default uuidv7(), "organization_id" bigint not null, "name" varchar(120) null);`);
    this.addSql(`create index "warehouses_organization_id_index" on "warehouses" ("organization_id");`);

    this.addSql(`create table "inventory" ("id" bigserial primary key, "created_at" timestamptz(3) not null, "updated_at" timestamptz(3) null, "version" int not null default 1, "deleted_at" timestamptz(3) null, "public_id" uuid not null default uuidv7(), "warehouse_id" bigint not null, "product_id" varchar(120) not null, "physical_quantity" int not null, "sellable_quantity" int not null);`);
    this.addSql(`alter table "inventory" add constraint "uq_inventory_warehouse_product" unique ("warehouse_id", "product_id");`);

    this.addSql(`create table "reservations" ("id" bigserial primary key, "created_at" timestamptz(3) not null, "updated_at" timestamptz(3) null, "version" int not null default 1, "deleted_at" timestamptz(3) null, "inventory_id" bigint not null, "user_id" bigint not null, "quantity" int not null);`);
    this.addSql(`create index "reservations_inventory_id_created_at_index" on "reservations" ("inventory_id", "created_at");`);

    this.addSql(`alter table "users" add constraint "base_entity_id_positive" check (id > 0);`);

    this.addSql(`alter table "warehouses" add constraint "base_entity_id_positive" check (id > 0);`);

    this.addSql(`alter table "inventory" add constraint "inventory_warehouse_id_foreign" foreign key ("warehouse_id") references "warehouses" ("id");`);
    this.addSql(`alter table "inventory" add constraint "base_entity_id_positive" check (id > 0);`);
    this.addSql(`alter table "inventory" add constraint "chk_inventory_sellable_quantity_non_negative" check (sellable_quantity >= 0);`);
    this.addSql(`alter table "inventory" add constraint "chk_inventory_physical_quantity_non_negative" check (physical_quantity >= 0);`);

    this.addSql(`alter table "reservations" add constraint "reservations_inventory_id_foreign" foreign key ("inventory_id") references "inventory" ("id");`);
    this.addSql(`alter table "reservations" add constraint "reservations_user_id_foreign" foreign key ("user_id") references "users" ("id");`);
    this.addSql(`alter table "reservations" add constraint "base_entity_id_positive" check (id > 0);`);
    this.addSql(`alter table "reservations" add constraint "reservations_check" check (quantity > 0);`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "reservations" drop constraint "reservations_user_id_foreign";`);
    this.addSql(`alter table "inventory" drop constraint "inventory_warehouse_id_foreign";`);
    this.addSql(`alter table "reservations" drop constraint "reservations_inventory_id_foreign";`);

    this.addSql(`drop table if exists "users" cascade;`);
    this.addSql(`drop table if exists "warehouses" cascade;`);
    this.addSql(`drop table if exists "inventory" cascade;`);
    this.addSql(`drop table if exists "reservations" cascade;`);
  }

}
