import {
  Controller,
  Get,
  Req,
  UseGuards,
} from "@nestjs/common";
import {
  AdminGuard,
  SessionAuthGuard,
} from "../auth/auth.guard.js";
import type { AuthenticatedRequest } from "../auth/auth.types.js";

@Controller("admin")
@UseGuards(SessionAuthGuard, AdminGuard)
export class AdminController {
  @Get("dashboard")
  getDashboard(@Req() request: AuthenticatedRequest) {
    return {
      message: "Acesso administrativo autorizado.",
      user: request.user,
    };
  }
}