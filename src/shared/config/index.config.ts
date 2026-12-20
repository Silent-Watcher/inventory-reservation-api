import { ConfigModule, ConfigModuleOptions } from "@nestjs/config";

export const configModuleOptions: ConfigModuleOptions = {
    isGlobal: true,
    ignoreEnvFile: true,
    skipProcessEnv: true,
    load: [],
} as const
