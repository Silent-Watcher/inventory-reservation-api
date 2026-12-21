import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException
} from '@nestjs/common';

import { EntityManager } from '@mikro-orm/postgresql';
import { createHash } from 'node:crypto';
import { Request } from 'express';
import { User } from '../../modules/user/entities/user.entity.js';


export interface AuthenticatedRequest extends Request {
    user: Pick<User, 'id' | 'organizationId'>;
}

@Injectable()
export class AuthenticationGuard implements CanActivate {
    constructor(
        private readonly em: EntityManager
    ) { }

    async canActivate(
        context: ExecutionContext
    ): Promise<boolean> {
        const request =
            context.switchToHttp().getRequest<AuthenticatedRequest>();

        const authorization = request.headers.authorization;

        const match = authorization?.match(
            /^Bearer ([A-Za-z0-9._~-]+)$/
        );

        if (!match) {
            throw new UnauthorizedException({
                statusCode: 401,
                code: 'UNAUTHENTICATED',
                message: 'Invalid API token'
            });
        }

        const apiTokenHash = createHash('sha256')
            .update(match[1])
            .digest('hex');

        const user = await this.em.findOne(User, {
            apiTokenHash
        });

        if (!user) {
            throw new UnauthorizedException({
                statusCode: 401,
                code: 'UNAUTHENTICATED',
                message: 'Invalid API token'
            });
        }

        request.user = {
            id: user.id,
            organizationId: user.organizationId
        };

        return true;
    }
}