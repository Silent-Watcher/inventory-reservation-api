import { Module } from '@nestjs/common';
import { ConfigModule } from "@nestjs/config"
import { configModuleOptions } from '../../shared/config/index.config.js';
import { DatabaseModule } from '../../shared/database/database.module.js';


@Module({
    imports: [
        ConfigModule.forRoot(configModuleOptions),
        DatabaseModule
    ],
    controllers: [],
    providers: [],
})
export class AppModule { }
