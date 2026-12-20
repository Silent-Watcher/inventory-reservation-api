import { Body, Controller, Post, Req } from '@nestjs/common';
import { ReservationsService } from './reservations.service.js';
import { createReservationSchema, type CreateReservationDto } from './dto/create-reservation.dto.js';
import type { AuthenticatedRequest } from '../../shared/guards/authentication.guard.js';
import { ZodValidationPipe } from '../../shared/pipes/zod-validation.pipe.js';

@Controller('reservations')
export class ReservationsController {
    constructor(
        private readonly reservationsService: ReservationsService
    ) { }

    @Post()
    create(
        @Req() request: AuthenticatedRequest,
        @Body(new ZodValidationPipe(createReservationSchema)) createDto: CreateReservationDto
    ) {
        return this.reservationsService.create(request.user, createDto);
    }
}