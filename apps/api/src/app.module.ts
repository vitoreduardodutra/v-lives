import { Module } from "@nestjs/common";
import { AdminModule } from "./admin/admin.module.js";
import { AuthModule } from "./auth/auth.module.js";
import { PrismaModule } from "./database/prisma.module.js";
import { OverlayGateway } from "./gateway/overlay.gateway.js";
import { HealthController } from "./health/health.controller.js";
import { SessionService } from "./sessions/session.service.js";

@Module({
  imports: [PrismaModule, AuthModule, AdminModule],
  controllers: [HealthController],
  providers: [OverlayGateway, SessionService],
})
export class AppModule {}
