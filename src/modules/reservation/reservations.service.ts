import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';

@Injectable()
export class ReservationsService {
    constructor(
        private readonly em: EntityManager
    ) { }

    async create() {
        return 'create reservation';
    }
}