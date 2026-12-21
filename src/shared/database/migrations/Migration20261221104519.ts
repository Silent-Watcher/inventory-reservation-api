import { Migration } from '@mikro-orm/migrations';

export class Migration20261221104519 extends Migration {

  override name = 'Migration20261221104519';

  override up(): void | Promise<void> {
    this.addSql(`alter table "users" add constraint "users_public_id_unique" unique ("public_id");`);

    this.addSql(`alter table "warehouses" add constraint "warehouses_public_id_unique" unique ("public_id");`);

    this.addSql(`alter table "inventory" add constraint "inventory_public_id_unique" unique ("public_id");`);

    this.addSql(`alter table "reservations" add "public_id" uuid not null default uuidv7();`);
    this.addSql(`alter table "reservations" add constraint "reservations_public_id_unique" unique ("public_id");`);
  }

  override down(): void | Promise<void> {
    this.addSql(`alter table "inventory" drop constraint "inventory_public_id_unique";`);

    this.addSql(`alter table "reservations" drop constraint "reservations_public_id_unique";`);
    this.addSql(`alter table "reservations" drop column "public_id";`);

    this.addSql(`alter table "users" drop constraint "users_public_id_unique";`);

    this.addSql(`alter table "warehouses" drop constraint "warehouses_public_id_unique";`);
  }

}
