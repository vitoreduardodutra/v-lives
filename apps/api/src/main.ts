import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import cookieParser from "cookie-parser";
import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { AppModule } from "./app.module.js";
import { loadApiEnv } from "./config/env.js";

const rootEnvPath = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../../../.env",
);

config({ path: rootEnvPath });

async function bootstrap(): Promise<void> {
  const env = loadApiEnv();
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());

  app.enableCors({
    origin: env.API_CORS_ORIGIN.split(",").map((origin) => origin.trim()),
    credentials: true,
  });

  app.enableShutdownHooks();

  await app.listen(env.API_PORT);
}

void bootstrap();