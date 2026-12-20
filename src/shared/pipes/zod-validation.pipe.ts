import { BadRequestException, type PipeTransform } from '@nestjs/common';
import type { z } from 'zod';

function formatIssue(issue: {
    readonly path: readonly PropertyKey[];
    readonly message: string;
}): string {
    const path = issue.path.join('.');
    return path ? `${path}: ${issue.message}` : issue.message;
}

export class ZodValidationPipe<T> implements PipeTransform<unknown, T> {
    constructor(private readonly schema: z.ZodType<T>) { }

    transform(value: unknown): T {
        const result = this.schema.safeParse(value);

        if (!result.success) {
            throw new BadRequestException(result.error.issues.map(formatIssue));
        }

        return result.data;
    }
}