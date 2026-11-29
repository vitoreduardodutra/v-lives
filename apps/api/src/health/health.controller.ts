import { Controller, Get } from "@nestjs/common";
import { APP_NAME, type HealthReport } from "@vlives/shared";
import { loadApiEnv } from "../config/env.js";

export interface ApiHealthResponse extends HealthReport {
  app: string;
  databaseConfigured: boolean;
  websocketNamespace: string;
}

@Controller("health")
export class HealthController {
  @Get()
  getHealth(): ApiHealthResponse {
    const env = loadApiEnv();

    return {
      status: "ok",
      app: APP_NAME,
      service: "v-lives-api",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      environment: env.NODE_ENV,
      databaseConfigured: Boolean(env.DATABASE_URL),
      websocketNamespace: "/overlay",
    };
  }
}
