import { defineConfig } from '@mikro-orm/postgresql';
import type { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { _env } from '../config/env/env.config.js';
import { buildMikroOrmOptions, CLI_ENTITY_PATHS } from './mikro-orm.options.js';

export default defineConfig({
    ...buildMikroOrmOptions<PostgreSqlDriver>({
        clientUrl: _env.DATABASE_URL,
        poolMax: _env.DATABASE_POOL_MAX,
        // 0 → pg omits statement_timeout from the startup packet (server
        // default, off). See mikro-orm.options.ts.
        statementTimeoutMs: 0,
    }),
    ...CLI_ENTITY_PATHS,
});
