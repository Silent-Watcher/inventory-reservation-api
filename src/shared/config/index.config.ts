import { ConfigModule, ConfigModuleOptions } from "@nestjs/config";
import serverConfig from "./server.config.js";
import databaseConfig from "./database.config.js";

export const configModuleOptions: ConfigModuleOptions = {
    isGlobal: true,
    ignoreEnvFile: true,
    skipProcessEnv: true,
    load: [databaseConfig, serverConfig],
} as const
