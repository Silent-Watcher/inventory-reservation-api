import { registerAs } from "@nestjs/config";
import { _env } from "./env/env.config.js";

export const SERVER_CONFIG_TOKEN = Symbol("SERVER_CONFIG_TOKEN");

export default registerAs(SERVER_CONFIG_TOKEN, () => ({
    env: _env.APP_ENV,
    host: _env.HOST,
    port: _env.PORT,
}))