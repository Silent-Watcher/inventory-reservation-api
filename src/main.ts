import { NestFactory } from '@nestjs/core';
import { AppModule } from './modules/app/app.module.js';
import serverConfig from './shared/config/server.config.js';

async function bootstrap() {
    const {
        host,
        port,
    } = serverConfig();

    const app = await NestFactory.create(AppModule);
    await app.listen(port, host);
}
await bootstrap();
