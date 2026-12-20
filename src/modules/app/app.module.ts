import { Module } from '@nestjs/common';
import { ConfigModule } from "@nestjs/config"
import { configModuleOptions } from '../../shared/config/index.config.js';
import { DatabaseModule } from '../../shared/database/database.module.js';
import { ReservationModule } from '../reservation/reservation.module.js';
import { AuthenticationGuard } from '../../shared/guards/authentication.guard.js';
import { APP_GUARD } from '@nestjs/core';


@Module({
    imports: [
        ConfigModule.forRoot(configModuleOptions),
        DatabaseModule,
        ReservationModule
    ],
    controllers: [],
    providers: [
        {
            provide: APP_GUARD,
            useClass: AuthenticationGuard
        }
    ],
})
export class AppModule { }
