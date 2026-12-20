import { z } from 'zod';

import { serverEnvSchema } from './schema/server.env.js';
import { EnvValidationError } from '../../errors/env-validation.error.js';
import { dbEnvSchema } from './schema/db.env.js';

export const envSchema = z
    .object({
        ...serverEnvSchema.shape,
        ...dbEnvSchema.shape
    })

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
    const result = envSchema.safeParse(process.env);

    if (!result.success) {
        throw new EnvValidationError(z.prettifyError(result.error));
    }

    return result.data;
}

export const _env = validateEnv();
