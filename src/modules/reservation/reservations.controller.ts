import { Body, Controller, Post, Req } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import type { CreateReservationDto } from './dto/create-reservation.dto.js';
import type { AuthenticatedRequest } from '../../shared/guards/authentication.guard.js';

@Controller('reservations')
export class ReservationsController {
    constructor(
        private readonly reservationsService: ReservationsService
    ) { }

    @Post()
    create(
        @Req() request: AuthenticatedRequest,
        @Body() createDto: CreateReservationDto
    ) {
        return this.reservationsService.create()
    }
}