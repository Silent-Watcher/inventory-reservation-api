import type { ConfigType } from '@nestjs/config';
import { registerAs } from '@nestjs/config';

import { _env } from './env/env.config.js';

export const DATABASE_CONFIG = Symbol('DATABASE_CONFIG');

const databaseConfig = registerAs(DATABASE_CONFIG, () => ({
    url: _env.DATABASE_URL,
    poolMax: _env.DATABASE_POOL_MAX,
}));

export default databaseConfig;

export type DatabaseConfig = ConfigType<typeof databaseConfig>;
