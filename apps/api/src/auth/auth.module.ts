import { Module } from "@nestjs/common";
import { PrismaModule } from "../database/prisma.module.js";
import { AuthController } from "./auth.controller.js";
import {
  AdminGuard,
  SessionAuthGuard,
  TrustedOriginGuard,
} from "./auth.guard.js";
import { AuthService } from "./auth.service.js";

@Module({
  imports: [PrismaModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionAuthGuard,
    AdminGuard,
    TrustedOriginGuard,
  ],
  exports: [AuthService, SessionAuthGuard, AdminGuard],
})
export class AuthModule {}