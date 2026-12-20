import { Module } from '@nestjs/common';
import { ConfigModule } from "@nestjs/config"
import { configModuleOptions } from '../../shared/config/index.config.js';


@Module({
    imports: [ConfigModule.forRoot(configModuleOptions)],
    controllers: [],
    providers: [],
})
export class AppModule { }
