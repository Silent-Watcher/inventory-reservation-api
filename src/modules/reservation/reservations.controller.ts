import { Body, Controller, Post } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import type { CreateReservationDto } from './dto/create-reservation.dto.js';

@Controller('reservations')
export class ReservationsController {
    constructor(
        private readonly reservationsService: ReservationsService

    ) { }

    @Post()
    create(
        @Body() createDto: CreateReservationDto
    ) {
        return this.reservationsService.create()
    }
}