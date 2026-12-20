import { z } from 'zod';

function positiveSafeInteger(field: string) {
    return z.coerce
        .number({ error: `${field} must be a valid number.` })
        .int(`${field} must be an integer.`)
        .positive(`${field} must be positive.`)
        .refine((value) => Number.isSafeInteger(value), {
            message: `${field} must be within the safe integer range.`,
        });
}

function positiveIntegerEnv(field: string, defaultValue: number) {
    return z.preprocess(
        (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
        positiveSafeInteger(field).default(defaultValue),
    );
}

export const dbEnvSchema = z.object({
    DATABASE_URL: z
        .string()
        .transform((value: string) => value.trim())
        .pipe(
            z.url({
                protocol: /^postgres(ql)?$/,
                error: 'DATABASE_URL must be a valid PostgreSQL URL (postgres:// or postgresql://).',
            }),
        ),
    DATABASE_POOL_MAX: positiveIntegerEnv('DATABASE_POOL_MAX', 10),
});

export type DbEnv = z.infer<typeof dbEnvSchema>;
