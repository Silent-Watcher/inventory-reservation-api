import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { PostgreSqlDriver } from '@mikro-orm/postgresql';
import { DATABASE_CONFIG, DatabaseConfig } from '../config/database.config.js';
import { buildRuntimeMikroOrmOptions } from './mikro-orm.options.js';


@Global()
@Module({
    imports: [
        MikroOrmModule.forRootAsync({
            driver: PostgreSqlDriver,
            inject: [ConfigService],
            useFactory: (configService: ConfigService) => {
                const { url } = configService.getOrThrow<DatabaseConfig>(DATABASE_CONFIG);

                return buildRuntimeMikroOrmOptions(url);
            },
        }),
    ]
})
export class DatabaseModule { }
