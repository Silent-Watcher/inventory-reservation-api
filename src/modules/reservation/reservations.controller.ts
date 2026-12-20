import { Controller, Post } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';

@Controller('reservations')
export class ReservationsController {
    constructor(
        private readonly reservationsService: ReservationsService

    ) { }

    @Post()
    create(
    ) {
        return this.reservationsService.create()
    }
}